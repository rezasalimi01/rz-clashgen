/**
 * Universal Clash Meta (Mihomo Core) Subscription Converter — Cloudflare Worker
 *
 * Fetches any V2Ray / Xray / WireGuard / OpenVPN subscription using User-Agent: v2rayNG/1.8.29,
 * converts all nodes (VLESS XHTTP/Reality/ML-KEM/pinSHA256, VMess, Trojan, SS, Hy2, TUIC, Xray JSON)
 * into a production-ready Clash Meta YAML config, and forwards subscription-userinfo headers
 * (upload, download, total, expire, profile-title) so Clash clients display quota & expiry.
 *
 * Query Parameters:
 *   - url       : (Required unless env.SUB_URL is set) URL-encoded V2Ray subscription link
 *   - dns       : Preset (nextdns | controld | cloudflare | quad9 | google | adguard | adguard-doq) or custom DoH/DoT/IP
 *   - dnsMode   : redir-host-proxy (default) | fake-ip | redir-host-direct
 *   - iran      : 1 (default) | 0  (Chocolate4U Iran bypass + Ads/Malware blocking)
 *   - auto      : 1 (default) | 0  (Include AUTO url-test group)
 *   - bypass    : Custom DIRECT bypass IP/CIDR/Domain/URL (repeatable or comma-separated)
 *   - proxyDns  : Custom proxy-server-nameserver override
 *   - bootstrap : Custom default-nameserver override
 *   - directDns : Custom direct-nameserver override (default: system)
 *   - key       : Optional access key if env.SECRET_KEY is configured in Cloudflare
 */

const DEFAULT_USER_AGENT = 'v2rayNG/1.8.29';

const DNS_PRESETS = {
  nextdns: {
    main: 'https://my.ublockdns.com/b6xylfcw',
    proxyServer: '1.1.1.1, 8.8.8.8',
    bootstrap: '1.1.1.1, 1.0.0.1'
  },
  controld: {
    main: 'https://freedns.controld.com/x-hagezi-ultimate',
    proxyServer: '76.76.2.2, 76.76.10.2',
    bootstrap: '76.76.2.2, 76.76.10.2'
  },
  cloudflare: {
    main: 'https://1.1.1.1/dns-query',
    proxyServer: '1.1.1.1, 1.0.0.1',
    bootstrap: '1.1.1.1, 1.0.0.1'
  },
  'cloudflare-dot': {
    main: 'tls://1.1.1.1',
    proxyServer: '1.1.1.1, 1.0.0.1',
    bootstrap: '1.1.1.1, 1.0.0.1'
  },
  quad9: {
    main: 'https://dns.quad9.net/dns-query',
    proxyServer: '9.9.9.9, 149.112.112.112',
    bootstrap: '9.9.9.9, 149.112.112.112'
  },
  google: {
    main: 'https://dns.google/dns-query',
    proxyServer: '8.8.8.8, 8.8.4.4',
    bootstrap: '8.8.8.8, 8.8.4.4'
  },
  adguard: {
    main: 'https://dns.adguard-dns.com/dns-query',
    proxyServer: '94.140.14.14, 94.140.15.15',
    bootstrap: '94.140.14.14, 94.140.15.15'
  },
  'adguard-doq': {
    main: 'quic://dns.adguard.com:784',
    proxyServer: '94.140.14.14, 94.140.15.15',
    bootstrap: '94.140.14.14, 94.140.15.15'
  }
};

// --- Base64 & Encoding Helpers ---

function decodeBase64Utf8(str) {
  try {
    let clean = str.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
    const pad = clean.length % 4;
    if (pad) clean += '='.repeat(4 - pad);
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch (e) {
    return null;
  }
}

function maybeDecodeSubscriptionBody(rawBody) {
  const trimmed = (rawBody || '').trim();
  if (!trimmed) return '';
  // Already plain-text URI links, JSON, Clash YAML, WireGuard, or OpenVPN
  if (
    /^(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//im.test(trimmed) ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    trimmed.includes('proxies:') ||
    trimmed.includes('[Interface]') ||
    trimmed.includes('<ca>') ||
    trimmed.includes('dev tun') ||
    trimmed.includes('remote ')
  ) {
    return trimmed;
  }
  // Try decoding Base64 subscription payload
  const decoded = decodeBase64Utf8(trimmed);
  if (decoded && (
    /(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//i.test(decoded) ||
    decoded.includes('<ca>') ||
    decoded.includes('dev tun')
  )) {
    return decoded;
  }
  return trimmed;
}

// --- Shared XHTTP Extra / XMUX / DownloadSettings Helpers ---

function extractReuseSettings(xmux) {
  if (!xmux || typeof xmux !== 'object') return null;
  const mapped = {};
  const mapKeys = [
    ['max-concurrency', ['maxConcurrency', 'max_concurrency', 'max-concurrency']],
    ['max-connections', ['maxConnections', 'max_connections', 'max-connections']],
    ['c-max-reuse-times', ['cMaxReuseTimes', 'c_max_reuse_times', 'c-max-reuse-times']],
    ['h-max-request-times', ['hMaxRequestTimes', 'h_max_request_times', 'h-max-request-times']],
    ['h-max-reusable-secs', ['hMaxReusableSecs', 'h_max_reusable_secs', 'h-max-reusable-secs']],
    ['h-keep-alive-period', ['hKeepAlivePeriod', 'h_keep_alive_period', 'h-keep-alive-period']]
  ];
  for (const [yamlKey, aliases] of mapKeys) {
    for (const a of aliases) {
      if (xmux[a] !== undefined && xmux[a] !== '') {
        mapped[yamlKey] = xmux[a];
        break;
      }
    }
  }
  return Object.keys(mapped).length ? mapped : null;
}

function extractDownloadSettings(dsRaw) {
  if (!dsRaw || typeof dsRaw !== 'object') return null;
  const xhttpPart = dsRaw.xhttpSettings || dsRaw.xHTTPSettings || dsRaw;
  const tlsPart = dsRaw.tlsSettings || dsRaw;
  const realityPart = dsRaw.realitySettings || {};
  const extraPart = xhttpPart.extra || dsRaw.extra || {};

  const ds = {};
  if (xhttpPart.path) ds.path = xhttpPart.path;
  if (xhttpPart.host) ds.host = xhttpPart.host;
  if (xhttpPart.headers && typeof xhttpPart.headers === 'object') ds.headers = xhttpPart.headers;

  const dsReuse = extractReuseSettings(extraPart.xmux || extraPart.reuseSettings || extraPart['reuse-settings'] || dsRaw.reuseSettings || dsRaw['reuse-settings']);
  if (dsReuse) ds.reuseSettings = dsReuse;

  const dsServer = dsRaw.address || dsRaw.server;
  const dsPort = parseInt(dsRaw.port, 10);
  if (dsServer) ds.server = dsServer;
  if (!isNaN(dsPort) && dsPort > 0) ds.port = dsPort;

  const sec = (dsRaw.security || '').toLowerCase();
  const hasTls = dsRaw.tls === true || sec === 'tls' || sec === 'reality';
  if (hasTls) {
    ds.tls = true;
    if (tlsPart.alpn) ds.alpn = Array.isArray(tlsPart.alpn) ? tlsPart.alpn : String(tlsPart.alpn).split(',').map(s => s.trim()).filter(Boolean);
    const cfp = tlsPart.fingerprint || tlsPart.clientFingerprint || tlsPart['client-fingerprint'] || realityPart.fingerprint;
    if (cfp) ds.clientFingerprint = cfp;
    const sni = tlsPart.serverName || tlsPart.servername || tlsPart.sni || realityPart.serverName;
    if (sni) ds.servername = sni;
    const ncv = tlsPart.verifyPeerCertByName || tlsPart.nameCertVerify || tlsPart['name-cert-verify'];
    if (ncv) ds.nameCertVerify = ncv;
    const fp = tlsPart.pinnedPeerCertSha256 || tlsPart.pinSHA256 || (dsRaw.tls === true ? tlsPart.fingerprint : '');
    if (fp) ds.fingerprint = fp;
    if (tlsPart.allowInsecure || tlsPart.skipCertVerify || tlsPart['skip-cert-verify']) ds.skipCertVerify = true;
    if (sec === 'reality' || realityPart.publicKey) {
      ds.realityOpts = {
        publicKey: realityPart.publicKey || realityPart['public-key'] || '',
        shortId: realityPart.shortId || realityPart['short-id'] || ''
      };
      if (realityPart.spiderX || realityPart['spider-x']) ds.realityOpts.spiderX = realityPart.spiderX || realityPart['spider-x'];
    }
  }
  return Object.keys(ds).length ? ds : null;
}

function buildXhttpOpts({ path, host, mode, xPaddingBytes }, extraObj, fallbackHost) {
  const extra = extraObj && typeof extraObj === 'object' ? extraObj : {};
  const opts = {
    path: path || '/',
    host: host || fallbackHost
  };
  const rawMode = (mode || extra.mode || '').toLowerCase();
  if (rawMode && rawMode !== 'auto') opts.mode = rawMode;
  if (extra.headers && typeof extra.headers === 'object' && Object.keys(extra.headers).length) opts.headers = extra.headers;
  if (extra.noGRPCHeader !== undefined || extra['no-grpc-header'] !== undefined) {
    opts.noGrpcHeader = Boolean(extra.noGRPCHeader ?? extra['no-grpc-header']);
  }

  const pad = xPaddingBytes || extra.xPaddingBytes || extra.x_padding_bytes || extra['x-padding-bytes'] || '';
  if (pad) opts.xPaddingBytes = pad;

  const strFields = [
    ['xPaddingObfsMode', ['xPaddingObfsMode', 'x-padding-obfs-mode'], true],
    ['xPaddingKey', ['xPaddingKey', 'x-padding-key'], false],
    ['xPaddingHeader', ['xPaddingHeader', 'x-padding-header'], false],
    ['xPaddingPlacement', ['xPaddingPlacement', 'x-padding-placement'], false],
    ['xPaddingMethod', ['xPaddingMethod', 'x-padding-method'], false],
    ['uplinkHttpMethod', ['uplinkHTTPMethod', 'uplinkHttpMethod', 'uplink-http-method'], false],
    ['sessionPlacement', ['sessionPlacement', 'session-placement'], false],
    ['sessionKey', ['sessionKey', 'session-key'], false],
    ['seqPlacement', ['seqPlacement', 'seq-placement'], false],
    ['seqKey', ['seqKey', 'seq-key'], false],
    ['uplinkDataPlacement', ['uplinkDataPlacement', 'uplink-data-placement'], false],
    ['uplinkDataKey', ['uplinkDataKey', 'uplink-data-key'], false]
  ];
  for (const [prop, aliases, isBool] of strFields) {
    for (const a of aliases) {
      if (extra[a] !== undefined && extra[a] !== '') {
        opts[prop] = isBool ? Boolean(extra[a]) : String(extra[a]);
        break;
      }
    }
  }

  const uplinkChunkSize = extra.uplinkChunkSize ?? extra['uplink-chunk-size'];
  if (uplinkChunkSize !== undefined && uplinkChunkSize !== '') opts.uplinkChunkSize = Number(uplinkChunkSize);

  const minInterval = extra.scMinPostsIntervalMs ?? extra['sc-min-posts-interval-ms'];
  if (minInterval !== undefined && minInterval !== '') opts.scMinPostsIntervalMs = Number(minInterval);

  const maxPostBytes = extra.scMaxEachPostBytes ?? extra['sc-max-each-post-bytes'];
  if (maxPostBytes !== undefined && maxPostBytes !== '') opts.scMaxEachPostBytes = Number(maxPostBytes);

  const reuse = extractReuseSettings(extra.xmux || extra.reuseSettings || extra['reuse-settings']);
  if (reuse) opts.reuseSettings = reuse;

  const dl = extractDownloadSettings(extra.downloadSettings || extra['download-settings']);
  if (dl) opts.downloadSettings = dl;

  return opts;
}

function serializeXhttpOpts(xo) {
  let out = `\n    xhttp-opts:`;
  if (xo.path) out += `\n      path: "${xo.path}"`;
  if (xo.host) out += `\n      host: "${xo.host}"`;
  if (xo.mode) out += `\n      mode: ${xo.mode}`;
  if (xo.headers && Object.keys(xo.headers).length) {
    out += `\n      headers:`;
    for (const [hk, hv] of Object.entries(xo.headers)) {
      out += `\n        ${hk}: "${hv}"`;
    }
  }
  if (xo.noGrpcHeader !== undefined) out += `\n      no-grpc-header: ${xo.noGrpcHeader}`;
  if (xo.xPaddingBytes) out += `\n      x-padding-bytes: "${xo.xPaddingBytes}"`;
  const obfsMode = xo.xPaddingObfsMode !== undefined ? xo.xPaddingObfsMode : false;
  out += `\n      x-padding-obfs-mode: ${obfsMode}`;
  if (xo.xPaddingKey) out += `\n      x-padding-key: "${xo.xPaddingKey}"`;
  if (xo.xPaddingHeader) out += `\n      x-padding-header: "${xo.xPaddingHeader}"`;
  if (xo.xPaddingPlacement) out += `\n      x-padding-placement: ${xo.xPaddingPlacement}`;
  if (xo.xPaddingMethod) out += `\n      x-padding-method: ${xo.xPaddingMethod}`;
  if (xo.uplinkHttpMethod) out += `\n      uplink-http-method: ${xo.uplinkHttpMethod}`;
  if (xo.sessionPlacement) out += `\n      session-placement: ${xo.sessionPlacement}`;
  if (xo.sessionKey) out += `\n      session-key: "${xo.sessionKey}"`;
  if (xo.seqPlacement) out += `\n      seq-placement: ${xo.seqPlacement}`;
  if (xo.seqKey) out += `\n      seq-key: "${xo.seqKey}"`;
  if (xo.uplinkDataPlacement) out += `\n      uplink-data-placement: ${xo.uplinkDataPlacement}`;
  if (xo.uplinkDataKey) out += `\n      uplink-data-key: "${xo.uplinkDataKey}"`;
  if (xo.uplinkChunkSize !== undefined) out += `\n      uplink-chunk-size: ${xo.uplinkChunkSize}`;
  if (xo.scMaxEachPostBytes !== undefined) out += `\n      sc-max-each-post-bytes: ${xo.scMaxEachPostBytes}`;
  if (xo.scMinPostsIntervalMs !== undefined) out += `\n      sc-min-posts-interval-ms: ${xo.scMinPostsIntervalMs}`;

  const appendReuse = (reuse, indent) => {
    let rOut = `\n${indent}reuse-settings:`;
    for (const [k, v] of Object.entries(reuse)) {
      rOut += `\n${indent}  ${k}: ${typeof v === 'number' ? v : `"${v}"`}`;
    }
    return rOut;
  };

  if (xo.reuseSettings) out += appendReuse(xo.reuseSettings, '      ');

  if (xo.downloadSettings) {
    const ds = xo.downloadSettings;
    out += `\n      download-settings:`;
    if (ds.path) out += `\n        path: "${ds.path}"`;
    if (ds.host) out += `\n        host: "${ds.host}"`;
    if (ds.headers && Object.keys(ds.headers).length) {
      out += `\n        headers:`;
      for (const [hk, hv] of Object.entries(ds.headers)) {
        out += `\n          ${hk}: "${hv}"`;
      }
    }
    if (ds.reuseSettings) out += appendReuse(ds.reuseSettings, '        ');
    if (ds.server) out += `\n        server: ${ds.server}`;
    if (ds.port) out += `\n        port: ${ds.port}`;
    if (ds.tls) out += `\n        tls: true`;
    if (ds.alpn && ds.alpn.length) out += `\n        alpn: [${ds.alpn.map(a => `"${a}"`).join(', ')}]`;
    if (ds.clientFingerprint) out += `\n        client-fingerprint: ${ds.clientFingerprint}`;
    if (ds.servername) out += `\n        servername: ${ds.servername}`;
    if (ds.nameCertVerify) out += `\n        name-cert-verify: ${ds.nameCertVerify}`;
    if (ds.fingerprint) out += `\n        fingerprint: "${ds.fingerprint}"`;
    if (ds.skipCertVerify) out += `\n        skip-cert-verify: true`;
    if (ds.realityOpts) {
      out += `\n        reality-opts:\n          public-key: ${ds.realityOpts.publicKey}`;
      if (ds.realityOpts.shortId) out += `\n          short-id: ${ds.realityOpts.shortId}`;
      if (ds.realityOpts.spiderX) out += `\n          spider-x: ${ds.realityOpts.spiderX}`;
    }
  }
  return out;
}

// --- Protocol Parsers ---

function parseBoolStrict(val) {
  if (val === undefined || val === null || val === '') return undefined;
  const s = String(val).trim().toLowerCase();
  if (s === 'true' || s === '1') return true;
  if (s === 'false' || s === '0') return false;
  return undefined;
}

function splitHysteria2Ports(line) {
  const schemeIdx = line.indexOf('://');
  if (schemeIdx < 0) return { normalized: line, ports: '' };
  const head = line.slice(0, schemeIdx + 3);
  const rest = line.slice(schemeIdx + 3);
  const tailIdx = rest.search(/[/?#]/);
  const authFull = tailIdx >= 0 ? rest.slice(0, tailIdx) : rest;
  const tail = tailIdx >= 0 ? rest.slice(tailIdx) : '';
  const atIdx = authFull.lastIndexOf('@');
  const userinfo = atIdx >= 0 ? authFull.slice(0, atIdx + 1) : '';
  const hostPort = atIdx >= 0 ? authFull.slice(atIdx + 1) : authFull;
  const bracketEnd = hostPort.lastIndexOf(']');
  const colonIdx = hostPort.indexOf(':', bracketEnd >= 0 ? bracketEnd : 0);
  if (colonIdx < 0) return { normalized: line, ports: '' };
  const host = hostPort.slice(0, colonIdx);
  const ports = hostPort.slice(colonIdx + 1);
  if (!/[,-]/.test(ports)) return { normalized: line, ports: '' };
  const first = ports.split(/[,-]/)[0];
  if (!first) return { normalized: line, ports: '' };
  return { normalized: `${head}${userinfo}${host}:${first}${tail}`, ports };
}

function buildHttpOpts(rawPath, rawHost, method = '') {
  const paths = rawPath ? String(rawPath).split(',').map(s => s.trim()).filter(Boolean) : ['/'];
  const opts = { method: method || 'GET', path: paths.length ? paths : ['/'] };
  if (rawHost) {
    const hosts = String(rawHost).split(',').map(s => s.trim()).filter(Boolean);
    if (hosts.length) opts.headers = { Host: hosts };
  }
  return opts;
}

function serializeHttpOpts(ho) {
  let out = `\n    http-opts:`;
  if (ho.method) out += `\n      method: ${ho.method}`;
  const paths = (ho.path && ho.path.length) ? ho.path : ['/'];
  out += `\n      path: [${paths.map(p => `"${p}"`).join(', ')}]`;
  if (ho.headers && ho.headers.Host && ho.headers.Host.length) {
    out += `\n      headers:\n        Host: [${ho.headers.Host.map(h => `"${h}"`).join(', ')}]`;
  }
  return out;
}

function buildWsOptsShared(rawPath, host, isHttpUpgrade, queryParams = null) {
  let path = rawPath || '/';
  let edStr = queryParams ? (queryParams.get('ed') || '') : '';
  let ehStr = queryParams ? (queryParams.get('eh') || '') : '';
  if ((!edStr || !ehStr) && path.includes('?')) {
    try {
      const uPath = new URL('http://dummy' + (path.startsWith('/') ? path : '/' + path));
      if (!edStr && uPath.searchParams.has('ed')) {
        edStr = uPath.searchParams.get('ed') || '';
        uPath.searchParams.delete('ed');
      }
      if (!ehStr && uPath.searchParams.has('eh')) {
        ehStr = uPath.searchParams.get('eh') || '';
        uPath.searchParams.delete('eh');
      }
      const remaining = uPath.searchParams.toString();
      path = uPath.pathname + (remaining ? `?${remaining}` : '');
    } catch (e) {}
  }
  const wsOpts = { path: path || '/' };
  if (isHttpUpgrade) wsOpts.v2rayHttpUpgrade = true;
  if (host) wsOpts.headers = { Host: host };
  if (edStr !== '') {
    const med = parseInt(edStr, 10);
    if (!isNaN(med)) {
      if (isHttpUpgrade) {
        wsOpts.v2rayHttpUpgradeFastOpen = true;
      } else {
        wsOpts.maxEarlyData = med;
        wsOpts.earlyDataHeaderName = 'Sec-WebSocket-Protocol';
      }
    }
  }
  if (ehStr) {
    wsOpts.earlyDataHeaderName = ehStr;
  }
  return wsOpts;
}

function serializeWsOpts(wsOpts) {
  let out = `\n    ws-opts:\n      path: "${wsOpts.path || '/'}"`;
  if (wsOpts.v2rayHttpUpgrade) out += `\n      v2ray-http-upgrade: true`;
  if (wsOpts.v2rayHttpUpgradeFastOpen) out += `\n      v2ray-http-upgrade-fast-open: true`;
  if (wsOpts.maxEarlyData !== undefined) out += `\n      max-early-data: ${wsOpts.maxEarlyData}`;
  if (wsOpts.earlyDataHeaderName) out += `\n      early-data-header-name: ${wsOpts.earlyDataHeaderName}`;
  if (wsOpts.headers && wsOpts.headers.Host) {
    out += `\n      headers:\n        Host: "${wsOpts.headers.Host}"`;
  }
  return out;
}

function parseVlessLink(link) {
  try {
    const u = new URL(link);
    const uuid = decodeURIComponent(u.username);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;

    const rawNet = (params.get('type') || params.get('network') || 'tcp').toLowerCase();
    const network = rawNet === 'splithttp' ? 'xhttp' : rawNet;
    const security = (params.get('security') || 'none').toLowerCase();
    const flow = params.get('flow') || '';
    const host = params.get('host') || '';
    const sni = params.get('sni') || params.get('peer') || '';
    const fp = params.get('fp') || '';
    const pbk = params.get('pbk') || '';
    const sid = params.get('sid') || '';
    const spx = params.get('spx') || '';
    const path = params.get('path') || '';
    const serviceName = params.get('serviceName') || params.get('service_name') || '';
    const alpn = params.get('alpn');
    const encryption = params.get('encryption') || '';
    const pinSha256 = params.get('pinSHA256') || params.get('pcs') || '';
    const nameCertVerify = params.get('vcn') || '';
    const echConfig = params.get('ech') || '';

    let extraObj = {};
    const extraRaw = params.get('extra');
    if (extraRaw) {
      try {
        extraObj = JSON.parse(decodeURIComponent(extraRaw));
      } catch (e) {
        try {
          extraObj = JSON.parse(extraRaw);
        } catch (e2) {}
      }
    }

    const proxy = {
      type: 'vless',
      name: hash || `VLESS ${server}:${port}`,
      server,
      port,
      uuid,
      udp: true
    };

    if (flow) proxy.flow = flow;

    const isTls = security === 'tls' || security === 'reality';
    if (isTls) {
      proxy.tls = true;
      const resolvedSni = sni || host || server;
      if (resolvedSni) proxy.servername = resolvedSni;
      if (fp) proxy.clientFingerprint = fp;
      if (pinSha256) proxy.fingerprint = pinSha256;
      if (nameCertVerify) proxy.nameCertVerify = nameCertVerify;
      if (echConfig) proxy.echOpts = { enable: true, config: echConfig };
    }

    if (security === 'reality' || pbk) {
      proxy.tls = true;
      if (!proxy.servername && (sni || host || server)) proxy.servername = sni || host || server;
      if (!proxy.clientFingerprint) proxy.clientFingerprint = fp || 'chrome';
      if (pbk) {
        proxy.realityOpts = { publicKey: pbk, shortId: sid };
        const pq = parseBoolStrict(params.get('support-x25519mlkem768'));
        if (pq !== undefined) proxy.realityOpts.supportX25519mlkem768 = pq;
        if (spx) proxy.realityOpts.spiderX = spx;
      }
    }

    if (alpn) {
      proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (params.get('allowInsecure') === '1' || params.get('insecure') === '1') {
      proxy.skipCertVerify = true;
    }

    if (network === 'ws' || network === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = buildWsOptsShared(path, host, network === 'httpupgrade', params);
    } else if (network === 'grpc') {
      proxy.network = 'grpc';
      if (serviceName || path) proxy.grpcOpts = { grpcServiceName: serviceName || path };
    } else if (network === 'xhttp') {
      proxy.network = 'xhttp';
      proxy.xhttpOpts = buildXhttpOpts({
        path,
        host,
        mode: params.get('mode') || '',
        xPaddingBytes: params.get('xPaddingBytes') || params.get('x_padding_bytes') || ''
      }, extraObj, server);
      if (isTls && !proxy.alpn) proxy.alpn = ['h2'];
    } else if (network === 'http' || network === 'h2') {
      proxy.network = 'h2';
      proxy.h2Opts = { path: path || '/' };
      if (host) proxy.h2Opts.host = [host];
    } else if (network === 'tcp' && params.get('headerType') === 'http') {
      proxy.network = 'http';
      proxy.httpOpts = buildHttpOpts(path, host, params.get('method') || '');
    }

    if (encryption && encryption !== 'none') {
      proxy.encryption = encryption;
    }

    const packetEncoding = params.get('packetEncoding') || params.get('packet_encoding') || params.get('packet-encoding') || (flow.includes('vision') ? 'xudp' : '');
    if (packetEncoding) proxy.packetEncoding = packetEncoding;

    return proxy;
  } catch (e) {
    return null;
  }
}

function parseVmessStdLink(link) {
  try {
    const u = new URL(link);
    const uuid = decodeURIComponent(u.username);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    if (!server || !uuid) return null;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const rawNet = (params.get('type') || params.get('network') || 'tcp').toLowerCase();
    const net = rawNet === 'splithttp' ? 'xhttp' : rawNet;
    const security = (params.get('security') || 'none').toLowerCase();
    const host = params.get('host') || '';
    const sni = params.get('sni') || params.get('peer') || '';
    const fp = params.get('fp') || '';
    const path = params.get('path') || '';
    const serviceName = params.get('serviceName') || params.get('service_name') || '';
    const alpn = params.get('alpn');
    const pinSha256 = params.get('pinSHA256') || params.get('pcs') || '';
    const nameCertVerify = params.get('vcn') || '';
    const echConfig = params.get('ech') || '';

    const proxy = {
      type: 'vmess',
      name: hash || `VMess ${server}:${port}`,
      server,
      port,
      uuid,
      alterId: parseInt(params.get('aid') || '0', 10) || 0,
      cipher: params.get('encryption') || params.get('scy') || 'auto',
      udp: true
    };
    const pbk = params.get('pbk') || '';
    const sid = params.get('sid') || '';
    if (security === 'tls' || security === 'reality' || pbk) {
      proxy.tls = true;
      proxy.servername = sni || host || server;
      proxy.clientFingerprint = fp || 'chrome';
      if (pinSha256) proxy.fingerprint = pinSha256;
      if (nameCertVerify) proxy.nameCertVerify = nameCertVerify;
      if (echConfig) proxy.echOpts = { enable: true, config: echConfig };
      if (pbk) {
        proxy.realityOpts = { publicKey: pbk, shortId: sid };
        const pq = parseBoolStrict(params.get('support-x25519mlkem768'));
        if (pq !== undefined) proxy.realityOpts.supportX25519mlkem768 = pq;
      }
    }
    if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
    if (params.get('allowInsecure') === '1' || params.get('insecure') === '1') proxy.skipCertVerify = true;
    if (net === 'ws' || net === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = buildWsOptsShared(path, host, net === 'httpupgrade', params);
    } else if (net === 'grpc') {
      proxy.network = 'grpc';
      if (serviceName || path) proxy.grpcOpts = { grpcServiceName: serviceName || path };
    } else if (net === 'xhttp') {
      proxy.network = 'xhttp';
      let extraObj = {};
      const extraRaw = params.get('extra');
      if (extraRaw) {
        try { extraObj = JSON.parse(decodeURIComponent(extraRaw)); } catch (e) { try { extraObj = JSON.parse(extraRaw); } catch (e2) {} }
      }
      proxy.xhttpOpts = buildXhttpOpts({
        path, host, mode: params.get('mode') || '',
        xPaddingBytes: params.get('xPaddingBytes') || params.get('x_padding_bytes') || ''
      }, extraObj, server);
    } else if (net === 'h2' || net === 'http') {
      proxy.network = 'h2';
      proxy.h2Opts = { path: path || '/' };
      if (host) proxy.h2Opts.host = [host];
    } else if (net === 'tcp' && params.get('headerType') === 'http') {
      proxy.network = 'http';
      proxy.httpOpts = buildHttpOpts(path, host, params.get('method') || '');
    }
    const pktEnc = params.get('packetEncoding') || params.get('packet_encoding') || '';
    if (pktEnc) proxy.packetEncoding = pktEnc;
    return proxy;
  } catch (e) { return null; }
}

function parseVmessLink(link) {
  try {
    if (link.includes('?') && (link.includes('&') || link.includes('@'))) {
      const std = parseVmessStdLink(link);
      if (std) return std;
    }
    const b64 = link.replace(/^vmess:\/\//i, '').trim();
    const jsonStr = decodeBase64Utf8(b64);
    if (!jsonStr) return null;
    const data = JSON.parse(jsonStr);

    const server = data.add || data.host;
    const port = parseInt(data.port, 10) || 443;
    const uuid = data.id;
    const name = data.ps || `VMess ${server}:${port}`;
    const rawNet = (data.net || 'tcp').toLowerCase();
    const net = rawNet === 'splithttp' ? 'xhttp' : rawNet;
    const tls = data.tls === 'tls';
    const cipher = data.scy || 'auto';
    const alterId = parseInt(data.aid, 10) || 0;

    const proxy = {
      type: 'vmess',
      name,
      server,
      port,
      uuid,
      alterId,
      cipher,
      udp: true
    };

    if (tls) {
      proxy.tls = true;
      proxy.servername = data.sni || data.host || server;
      if (data.fp) proxy.clientFingerprint = data.fp;
      if (data.alpn) proxy.alpn = Array.isArray(data.alpn) ? data.alpn : String(data.alpn).split(',').map(s => s.trim()).filter(Boolean);
      const certFp = data.pcs || data.pinSHA256 || '';
      if (certFp) proxy.fingerprint = certFp;
      if (data.vcn) proxy.nameCertVerify = data.vcn;
      if (data.ech) proxy.echOpts = { enable: true, config: data.ech };
    }
    if (data.insecure === '1' || data.insecure === 1 || data.insecure === true || data.allowInsecure === '1' || data.allowInsecure === true) {
      proxy.skipCertVerify = true;
    }

    if (net === 'ws' || net === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = buildWsOptsShared(data.path || '/', data.host || '', net === 'httpupgrade', null);
    } else if (net === 'grpc') {
      proxy.network = 'grpc';
      const sName = data.path || data.serviceName;
      if (sName) proxy.grpcOpts = { grpcServiceName: sName };
    } else if (net === 'xhttp') {
      proxy.network = 'xhttp';
      proxy.xhttpOpts = {
        path: data.path || '/',
        host: data.host || server,
        mode: data.mode || 'stream-up'
      };
      if (data.xPaddingBytes || data.x_padding_bytes) {
        proxy.xhttpOpts.xPaddingBytes = data.xPaddingBytes || data.x_padding_bytes;
      }
    } else if (data.type === 'http') {
      proxy.network = 'http';
      proxy.httpOpts = buildHttpOpts(data.path, data.host, '');
    } else if (net === 'h2' || net === 'http') {
      proxy.network = 'h2';
      proxy.h2Opts = { path: data.path || '/' };
      if (data.host) proxy.h2Opts.host = [data.host];
    }

    if (data.packetEncoding || data.packet_encoding) {
      proxy.packetEncoding = data.packetEncoding || data.packet_encoding;
    }

    return proxy;
  } catch (e) {
    return null;
  }
}

function parseTrojanLink(link) {
  try {
    const u = new URL(link);
    const password = decodeURIComponent(u.username);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;

    const host = params.get('host') || '';
    const sni = params.get('sni') || params.get('peer') || host || server;
    const rawNet = (params.get('type') || params.get('network') || 'tcp').toLowerCase();
    const network = rawNet === 'splithttp' ? 'xhttp' : rawNet;
    const path = params.get('path') || '';
    const serviceName = params.get('serviceName') || params.get('service_name') || '';
    const fp = params.get('fp') || '';
    const pinSha256 = params.get('pinSHA256') || params.get('pcs') || '';
    const nameCertVerify = params.get('vcn') || '';
    const echConfig = params.get('ech') || '';
    const alpn = params.get('alpn');
    const allowInsecure = params.get('allowInsecure') === '1' || params.get('insecure') === '1';

    const proxy = {
      type: 'trojan',
      name: hash || `Trojan ${server}:${port}`,
      server,
      port,
      password,
      udp: true
    };

    if (sni) proxy.sni = sni;
    if (fp) proxy.clientFingerprint = fp;
    if (pinSha256) proxy.fingerprint = pinSha256;
    if (nameCertVerify) proxy.nameCertVerify = nameCertVerify;
    if (echConfig) proxy.echOpts = { enable: true, config: echConfig };
    if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
    if (allowInsecure) proxy.skipCertVerify = true;

    if (network === 'ws' || network === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = buildWsOptsShared(path, host, network === 'httpupgrade', params);
    } else if (network === 'grpc') {
      proxy.network = 'grpc';
      if (serviceName || path) proxy.grpcOpts = { grpcServiceName: serviceName || path };
    } else if (network === 'xhttp') {
      proxy.network = 'xhttp';
      proxy.xhttpOpts = {
        path: path || '/',
        host: host || server,
        mode: params.get('mode') || 'stream-up'
      };
    }

    return proxy;
  } catch (e) {
    return null;
  }
}

function parseShadowsocksLink(link) {
  try {
    let raw = link.replace(/^ss:\/\//i, '').trim();
    const hashIdx = raw.indexOf('#');
    let hash = '';
    if (hashIdx !== -1) {
      hash = decodeURIComponent(raw.slice(hashIdx + 1));
      raw = raw.slice(0, hashIdx);
    }

    let cipher = '';
    let password = '';
    let server = '';
    let port = 8388;
    let plugin = '';
    let pluginOpts = null;
    let udpOverTcp = false;

    if (raw.includes('@')) {
      const atParts = raw.split('@');
      let userInfo = atParts[0];
      if (!userInfo.includes(':')) {
        userInfo = decodeBase64Utf8(userInfo) || userInfo;
      }
      const colonIdx = userInfo.indexOf(':');
      if (colonIdx !== -1) {
        cipher = userInfo.slice(0, colonIdx);
        password = decodeURIComponent(userInfo.slice(colonIdx + 1));
      }

      const parsedHost = new URL('http://' + atParts[1]);
      server = parsedHost.hostname;
      port = parseInt(parsedHost.port, 10) || 8388;
      udpOverTcp = parsedHost.searchParams.get('udp-over-tcp') === 'true' || parsedHost.searchParams.get('uot') === '1';

      const pluginParam = parsedHost.searchParams.get('plugin');
      if (pluginParam) {
        const pParts = decodeURIComponent(pluginParam).split(';');
        plugin = pParts[0];
        pluginOpts = {};
        for (let k = 1; k < pParts.length; k++) {
          const kv = pParts[k].split('=');
          if (kv[0]) pluginOpts[kv[0]] = kv[1] || true;
        }
      }
    } else {
      const decoded = decodeBase64Utf8(raw);
      if (decoded) {
        const atIdx = decoded.lastIndexOf('@');
        if (atIdx !== -1) {
          const creds = decoded.slice(0, atIdx);
          const hp = decoded.slice(atIdx + 1);
          const credSep = creds.indexOf(':');
          if (credSep !== -1) {
            cipher = creds.slice(0, credSep);
            password = creds.slice(credSep + 1);
          }
          const hpSep = hp.lastIndexOf(':');
          if (hpSep !== -1) {
            server = hp.slice(0, hpSep);
            port = parseInt(hp.slice(hpSep + 1), 10) || 8388;
          }
        }
      }
    }

    if (server && cipher && password) {
      const proxy = {
        type: 'ss',
        name: hash || `Shadowsocks ${server}:${port}`,
        server,
        port,
        cipher,
        password,
        udp: true
      };
      if (plugin) {
        proxy.plugin = plugin;
        if (pluginOpts) proxy.pluginOpts = pluginOpts;
      }
      if (udpOverTcp) proxy.udpOverTcp = true;
      return proxy;
    }
    return null;
  } catch (e) {
    return null;
  }
}

function parseSsrLink(link) {
  try {
    const body = link.replace(/^ssr:\/\//i, '').trim();
    const decoded = decodeBase64Utf8(body);
    if (!decoded) return null;
    const cutIdx = decoded.indexOf('/?');
    const before = cutIdx >= 0 ? decoded.slice(0, cutIdx) : decoded;
    const after = cutIdx >= 0 ? decoded.slice(cutIdx + 2) : '';
    const parts = before.split(':');
    if (parts.length !== 6) return null;
    const [server, portStr, protocol, cipher, obfs, b64Pass] = parts;
    const port = parseInt(portStr, 10) || 8388;
    const password = decodeBase64Utf8(b64Pass) || '';
    const qp = new URLSearchParams(after);
    const remarks = qp.get('remarks') ? (decodeBase64Utf8(qp.get('remarks')) || '') : '';
    const obfsParam = qp.get('obfsparam') ? (decodeBase64Utf8(qp.get('obfsparam')) || '') : '';
    const protocolParam = qp.get('protoparam') ? (decodeBase64Utf8(qp.get('protoparam')) || '') : '';
    const proxy = { type: 'ssr', name: remarks || `SSR ${server}:${port}`, server, port, cipher, password, obfs, protocol, udp: true };
    if (obfsParam) proxy.obfsParam = obfsParam;
    if (protocolParam) proxy.protocolParam = protocolParam;
    return proxy;
  } catch (e) { return null; }
}

function parseHysteriaV1Link(link) {
  try {
    const u = new URL(link);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    if (!server) return null;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const proxy = {
      type: 'hysteria',
      name: hash || `Hysteria ${server}:${port}`,
      server,
      port,
      authStr: params.get('auth') || '',
      protocol: params.get('protocol') || '',
      up: params.get('up') || params.get('upmbps') || '',
      down: params.get('down') || params.get('downmbps') || ''
    };
    const sni = params.get('peer') || params.get('sni') || '';
    if (sni) proxy.sni = sni;
    if (params.get('obfs')) proxy.obfs = params.get('obfs');
    if (params.get('alpn')) proxy.alpn = params.get('alpn').split(',').map(s => s.trim()).filter(Boolean);
    if (params.get('insecure') === '1' || params.get('insecure') === 'true' || params.get('allowInsecure') === '1') proxy.skipCertVerify = true;
    return proxy;
  } catch (e) { return null; }
}

function parseHysteria2Link(link) {
  try {
    const realmMode = /^(?:hysteria2|hy2)\+realm:\/\//i.test(link);
    let normalized = link.replace(/^(?:hysteria2|hy2)(?:\+realm)?:\/\//i, 'hysteria2://');
    const splitRes = splitHysteria2Ports(normalized);
    normalized = splitRes.normalized;
    const u = new URL(normalized);
    const userToken = decodeURIComponent(u.username || '');
    const server = (u.hostname || '').replace(/^\[|\]$/g, '');
    const port = parseInt(u.port, 10) || 443;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const password = realmMode ? (params.get('auth') || '') : userToken;

    const proxy = {
      type: 'hysteria2',
      name: hash || `Hysteria2 ${server}:${port}`,
      server,
      port,
      password
    };
    if (params.get('up')) proxy.up = params.get('up');
    if (params.get('down')) proxy.down = params.get('down');
    if (realmMode) {
      proxy.realmOpts = {
        enable: true,
        serverUrl: `https://${u.host}`,
        token: userToken,
        realmId: decodeURIComponent((u.pathname || '').replace(/^\//, '')),
        stunServers: params.getAll('stun').filter(Boolean)
      };
    }
    const sni = params.get('sni') || '';
    const obfs = params.get('obfs') || '';
    const obfsPassword = params.get('obfs-password') || params.get('obfs_password') || '';
    const insecure = params.get('insecure') === '1' || params.get('insecure') === 'true' || params.get('allowInsecure') === '1';
    const mport = splitRes.ports || params.get('mport') || '';
    const pinSha256 = params.get('pinSHA256') || params.get('pcs') || '';
    const nameCertVerify = params.get('vcn') || '';
    const echConfig = params.get('ech') || '';
    const alpn = params.get('alpn') || '';
    const minPkt = params.get('minPacketSize') || params.get('obfs-min-packet-size') || '';
    const maxPkt = params.get('maxPacketSize') || params.get('obfs-max-packet-size') || '';

    if (mport) proxy.ports = mport;
    if (sni) proxy.sni = sni;
    if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
    if (pinSha256) proxy.fingerprint = pinSha256;
    if (nameCertVerify) proxy.nameCertVerify = nameCertVerify;
    if (echConfig) proxy.echOpts = { enable: true, config: echConfig };
    if (obfs && obfs.toLowerCase() !== 'none') {
      proxy.obfs = obfs;
      if (obfsPassword) proxy.obfsPassword = obfsPassword;
      if (obfs.toLowerCase() === 'gecko') {
        if (minPkt) proxy.obfsMinPacketSize = parseInt(minPkt, 10);
        if (maxPkt) proxy.obfsMaxPacketSize = parseInt(maxPkt, 10);
      }
    }
    if (insecure) proxy.skipCertVerify = true;
    return proxy;
  } catch (e) {
    return null;
  }
}

function parseTuicLink(link) {
  try {
    const u = new URL(link);
    const uuid = decodeURIComponent(u.username);
    const password = decodeURIComponent(u.password);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;

    const proxy = {
      type: 'tuic',
      name: hash || `TUIC ${server}:${port}`,
      server,
      port,
      uuid,
      password,
      sni: params.get('sni') || '',
      alpn: (params.get('alpn') || 'h3').split(',').map(s => s.trim()).filter(Boolean),
      congestionController: params.get('congestion_control') || params.get('cc') || 'bbr',
      udpRelayMode: params.get('udp_relay_mode') || 'native'
    };
    if (params.get('disable_sni') === '1' || params.get('disable_sni') === 'true') proxy.disableSni = true;
    if (params.get('allow_insecure') === '1' || params.get('allowInsecure') === '1' || params.get('insecure') === '1') proxy.skipCertVerify = true;
    return proxy;
  } catch (e) {
    return null;
  }
}

function parseWireguardLink(link) {
  try {
    const u = new URL(link);
    const privateKey = decodeURIComponent(u.username || '');
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 51820;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const publicKey = params.get('publickey') || params.get('public_key') || '';
    if (!server || !privateKey || !publicKey) return null;
    const rawAddr = params.get('address') || '10.0.0.2/32';
    const clientIp = rawAddr.split(',').map(s => s.trim()).find(s => !s.includes(':'))?.split('/')[0].trim() || '10.0.0.2';
    const presharedKey = params.get('presharedkey') || params.get('pre_shared_key') || null;
    const mtu = parseInt(params.get('mtu') || '1420', 10) || 1420;
    const reservedRaw = params.get('reserved') || '';
    let reserved;
    if (reservedRaw && reservedRaw !== '0,0,0') {
      const parts = reservedRaw.split(',').map(s => Number(s.trim()));
      reserved = parts.length === 3 && parts.every(n => Number.isInteger(n) && n >= 0 && n <= 255) ? parts : reservedRaw;
    }
    return {
      type: 'wireguard',
      name: hash || `WireGuard ${server}:${port}`,
      server,
      port,
      ip: clientIp,
      privateKey,
      publicKey,
      presharedKey,
      allowedIps: ['0.0.0.0/0'],
      mtu,
      reserved
    };
  } catch (e) { return null; }
}

function parseMasqueLink(link) {
  try {
    const u = new URL(link);
    const privateKey = decodeURIComponent(u.username || '');
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const publicKey = params.get('publickey') || params.get('public_key') || '';
    if (!server || !privateKey || !publicKey) return null;
    const rawAddrs = (params.get('address') || '').split(',').map(s => s.trim()).filter(Boolean);
    const ipv4 = rawAddrs.find(a => !a.includes(':')) || '';
    const ipv6 = rawAddrs.find(a => a.includes(':')) || '';
    const alpn = (params.get('alpn') || 'h3').trim().toLowerCase();
    const network = alpn === 'h2' ? 'h2' : 'h3';
    const sni = params.get('sni') || '';
    const mtu = parseInt(params.get('mtu') || '', 10) || undefined;
    const dnsRaw = params.get('dns') || '';
    const dns = dnsRaw ? dnsRaw.split(',').map(s => s.trim()).filter(Boolean) : undefined;
    const skipCertVerify = params.get('insecure') === '1' || params.get('allowInsecure') === '1';
    return {
      type: 'masque',
      name: hash || `MASQUE ${server}:${port}`,
      server,
      port,
      privateKey,
      publicKey,
      ip: ipv4 || undefined,
      ipv6: ipv6 || undefined,
      network,
      sni: sni || undefined,
      mtu,
      dns,
      skipCertVerify: skipCertVerify || undefined,
      udp: true
    };
  } catch (e) { return null; }
}

function parseSocksLink(link) {
  try {
    const normalized = link.replace(/^socks[45]?:\/\//i, 'socks://');
    const u = new URL(normalized);
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 1080;
    if (!server) return null;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    let username = '';
    let password = '';
    if (u.username || u.password) {
      if (u.password) {
        username = decodeURIComponent(u.username);
        password = decodeURIComponent(u.password);
      } else {
        const decoded = decodeBase64Utf8(decodeURIComponent(u.username)) || '';
        const sep = decoded.indexOf(':');
        if (sep !== -1) {
          username = decoded.slice(0, sep);
          password = decoded.slice(sep + 1);
        } else {
          username = decodeURIComponent(u.username);
        }
      }
    }
    return { type: 'socks5', name: hash || `SOCKS5 ${server}:${port}`, server, port, username, password, udp: true };
  } catch (e) { return null; }
}

function parseAnyTlsLink(link) {
  try {
    const u = new URL(link);
    const password = decodeURIComponent(u.username || '');
    const server = u.hostname;
    const port = parseInt(u.port, 10) || 443;
    if (!server || !password) return null;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const params = u.searchParams;
    const proxy = { type: 'anytls', name: hash || `AnyTLS ${server}:${port}`, server, port, password, udp: params.get('udp') !== '0' };
    if (params.get('sni')) proxy.sni = params.get('sni');
    if (params.get('fp')) proxy.clientFingerprint = params.get('fp');
    if (params.get('alpn')) proxy.alpn = params.get('alpn').split(',').map(s => s.trim()).filter(Boolean);
    const pinSha256 = params.get('pinSHA256') || params.get('pcs') || params.get('hpkp') || '';
    if (pinSha256) proxy.fingerprint = pinSha256;
    if (params.get('vcn')) proxy.nameCertVerify = params.get('vcn');
    if (params.get('ech')) proxy.echOpts = { enable: true, config: params.get('ech') };
    if (params.get('insecure') === '1' || params.get('allowInsecure') === '1') proxy.skipCertVerify = true;
    return proxy;
  } catch (e) { return null; }
}

function parseMieruLinks(link) {
  try {
    const u = new URL(link);
    const server = u.hostname;
    if (!server) return [];
    const username = decodeURIComponent(u.username || '');
    const password = decodeURIComponent(u.password || '');
    const params = u.searchParams;
    const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const baseName = hash || params.get('profile') || server;
    const multiplexing = params.get('multiplexing') || '';
    const handshakeMode = params.get('handshake-mode') || '';
    const trafficPattern = params.get('traffic-pattern') || '';
    const portList = params.getAll('port');
    const protocolList = params.getAll('protocol');
    if (!portList.length || portList.length !== protocolList.length) return [];
    const results = [];
    for (let i = 0; i < portList.length; i++) {
      const rawPort = portList[i];
      const transport = protocolList[i];
      const item = { type: 'mieru', name: `${baseName}:${rawPort}/${transport}`, server, transport, udp: true, username, password };
      if (rawPort.includes('-')) item.portRange = rawPort;
      else {
        const portNum = parseInt(rawPort, 10);
        if (isNaN(portNum)) continue;
        item.port = portNum;
      }
      if (multiplexing) item.multiplexing = multiplexing;
      if (handshakeMode) item.handshakeMode = handshakeMode;
      if (trafficPattern) item.trafficPattern = trafficPattern;
      results.push(item);
    }
    return results;
  } catch (e) { return []; }
}

function normalizeJsonProxy(item, fallbackName = '') {
  if (!item || typeof item !== 'object') return null;
  const rawType = (item.type || item.protocol || '').toLowerCase();
  if (!rawType || ['freedom', 'blackhole', 'dns', 'loopback'].includes(rawType)) return null;

  const settings = item.settings || {};
  const vnext = Array.isArray(settings.vnext) && settings.vnext[0] ? settings.vnext[0] : null;
  const vnextUser = vnext && Array.isArray(vnext.users) && vnext.users[0] ? vnext.users[0] : null;
  const srvObj = Array.isArray(settings.servers) && settings.servers[0] ? settings.servers[0] : null;
  const wgPeer = Array.isArray(settings.peers) && settings.peers[0] ? settings.peers[0] : null;
  let wgServer = '';
  let wgPort = 51820;
  if (wgPeer && wgPeer.endpoint) {
    const lastColon = wgPeer.endpoint.lastIndexOf(':');
    if (lastColon > 0) {
      wgServer = wgPeer.endpoint.slice(0, lastColon).replace(/^\[|\]$/g, '');
      wgPort = parseInt(wgPeer.endpoint.slice(lastColon + 1), 10) || 51820;
    } else {
      wgServer = wgPeer.endpoint;
    }
  }

  const server = item.server || item.add || item.hostname || (vnext && vnext.address) || (srvObj && srvObj.address) || wgServer || (rawType !== 'wireguard' ? settings.address : '');
  const port = parseInt(item.server_port || item.port || (vnext && vnext.port) || (srvObj && srvObj.port) || settings.port || (wgServer ? wgPort : 0), 10) || 443;
  if (!server) return null;

  const stream = item.streamSettings || {};
  const tlsSettings = stream.tlsSettings || item.tlsSettings || {};
  const realitySettings = stream.realitySettings || item.realitySettings || {};
  const xhttpRaw = stream.xhttpSettings || stream.xHTTPSettings || item.xhttpSettings || item.xHTTPSettings || {};
  const wsRaw = stream.wsSettings || item.wsSettings || {};
  const httpupgradeRaw = stream.httpupgradeSettings || item.httpupgradeSettings || {};
  const grpcRaw = stream.grpcSettings || item.grpcSettings || {};
  const httpRaw = stream.httpSettings || item.httpSettings || {};
  const trans = item.transport || (Object.keys(xhttpRaw).length ? xhttpRaw : Object.keys(httpupgradeRaw).length ? httpupgradeRaw : Object.keys(wsRaw).length ? wsRaw : Object.keys(grpcRaw).length ? grpcRaw : httpRaw);

  const rawTag = item.tag && item.tag !== 'proxy' ? item.tag : '';
  const name = item.name || item.remarks || item.ps || rawTag || fallbackName || item.tag || `${rawType.toUpperCase()} ${server}:${port}`;
  const rawNet = (trans.type || stream.network || item.network || item.net || 'tcp').toLowerCase();
  const net = rawNet === 'splithttp' ? 'xhttp' : rawNet;
  const security = (stream.security || item.security || '').toLowerCase();
  const isTls = item.tls === true || security === 'tls' || security === 'reality';

  const resolvedSni = item.servername || item.sni || tlsSettings.serverName || realitySettings.serverName || trans.host || item.host || server;
  const resolvedNameCertVerify = item.nameCertVerify || item['name-cert-verify'] || tlsSettings.verifyPeerCertByName || '';
  const resolvedClientFp = item.client_fingerprint || item.clientFingerprint || item.fp || tlsSettings.fingerprint || realitySettings.fingerprint || '';
  const resolvedCertFp = item.pinSHA256 || item.pcs || tlsSettings.pinnedPeerCertSha256 || item.pinnedPeerCertSha256 || (item.tls === true ? item.fingerprint : '') || '';
  const resolvedEchConfig = (item.echOpts && item.echOpts.config) || tlsSettings.echConfigList || item.echConfigList || '';
  const resolvedAlpn = item.alpn || tlsSettings.alpn;
  const skipCertVerify = Boolean(item.skipCertVerify || item.skip_cert_verify || tlsSettings.allowInsecure);

  if (rawType === 'vless') {
    const uuid = item.uuid || item.id || (vnextUser && vnextUser.id) || settings.id;
    if (!uuid) return null;
    const flow = item.flow || (vnextUser && vnextUser.flow) || settings.flow || '';
    const encryption = item.encryption || (vnextUser && vnextUser.encryption) || settings.encryption || '';

    const proxy = { type: 'vless', name, server, port, uuid, udp: item.udp !== false };
    if (flow) proxy.flow = flow;
    if (isTls) {
      proxy.tls = true;
      proxy.servername = resolvedSni;
      if (resolvedNameCertVerify) proxy.nameCertVerify = resolvedNameCertVerify;
      if (resolvedClientFp) proxy.clientFingerprint = resolvedClientFp;
      if (resolvedCertFp) proxy.fingerprint = resolvedCertFp;
      if (resolvedEchConfig) proxy.echOpts = { enable: true, config: resolvedEchConfig };
      if (skipCertVerify) proxy.skipCertVerify = true;
    }
    if (item.reality_opts || item.realityOpts || security === 'reality') {
      const ro = item.reality_opts || item.realityOpts || realitySettings;
      proxy.realityOpts = {
        publicKey: ro.public_key || ro.publicKey || item.pbk || '',
        shortId: ro.short_id || ro.shortId || item.sid || ''
      };
      if (ro.spider_x || ro.spiderX || item.spx) proxy.realityOpts.spiderX = ro.spider_x || ro.spiderX || item.spx;
    }
    if (resolvedAlpn) proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
    if (net === 'xhttp') {
      proxy.network = 'xhttp';
      const extraObj = trans.extra || item.extra || {};
      proxy.xhttpOpts = buildXhttpOpts({
        path: trans.path || item.path || '/',
        host: trans.host || item.host || server,
        mode: trans.mode || item.mode || '',
        xPaddingBytes: trans.x_padding_bytes || trans.xPaddingBytes || item.x_padding_bytes || item.xPaddingBytes || ''
      }, extraObj, server);
      if (isTls && !proxy.alpn) proxy.alpn = ['h2'];
    } else if (net === 'ws' || net === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = { path: trans.path || item.path || '/' };
      if (net === 'httpupgrade') proxy.wsOpts.v2rayHttpUpgrade = true;
      const wsHost = trans.host || (trans.headers && trans.headers.Host) || item.host;
      if (wsHost) proxy.wsOpts.headers = { Host: wsHost };
    } else if (net === 'grpc') {
      proxy.network = 'grpc';
      proxy.grpcOpts = { grpcServiceName: trans.service_name || trans.serviceName || item.serviceName || '' };
    }
    if (encryption && encryption !== 'none') proxy.encryption = encryption;
    const pktEnc = item.packet_encoding || item.packetEncoding || (flow.includes('vision') ? 'xudp' : '');
    if (pktEnc) proxy.packetEncoding = pktEnc;
    return proxy;
  }

  if (rawType === 'vmess') {
    const uuid = item.uuid || item.id || (vnextUser && vnextUser.id) || settings.id;
    if (!uuid) return null;
    const proxy = {
      type: 'vmess',
      name,
      server,
      port,
      uuid,
      alterId: parseInt(item.alterId || item.aid || (vnextUser && vnextUser.alterId), 10) || 0,
      cipher: item.cipher || item.scy || (vnextUser && vnextUser.security) || 'auto',
      udp: item.udp !== false
    };
    if (isTls) {
      proxy.tls = true;
      proxy.servername = resolvedSni;
      if (resolvedNameCertVerify) proxy.nameCertVerify = resolvedNameCertVerify;
      if (resolvedClientFp) proxy.clientFingerprint = resolvedClientFp;
      if (resolvedCertFp) proxy.fingerprint = resolvedCertFp;
      if (resolvedEchConfig) proxy.echOpts = { enable: true, config: resolvedEchConfig };
      if (skipCertVerify) proxy.skipCertVerify = true;
    }
    if (resolvedAlpn) proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
    if (net === 'ws' || net === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = { path: trans.path || item.path || '/' };
      if (net === 'httpupgrade') proxy.wsOpts.v2rayHttpUpgrade = true;
      const wsHost = trans.host || (trans.headers && trans.headers.Host) || item.host;
      if (wsHost) proxy.wsOpts.headers = { Host: wsHost };
    } else if (net === 'grpc') {
      proxy.network = 'grpc';
      proxy.grpcOpts = { grpcServiceName: trans.service_name || trans.serviceName || item.serviceName || '' };
    } else if (net === 'xhttp') {
      proxy.network = 'xhttp';
      proxy.xhttpOpts = {
        path: trans.path || item.path || '/',
        host: trans.host || item.host || server,
        mode: trans.mode || item.mode || 'stream-up'
      };
      const padding = trans.x_padding_bytes || trans.xPaddingBytes;
      if (padding) proxy.xhttpOpts.xPaddingBytes = padding;
    }
    return proxy;
  }

  if (rawType === 'trojan') {
    const password = item.password || (srvObj && srvObj.password) || settings.password;
    if (!password) return null;
    const proxy = { type: 'trojan', name, server, port, password, udp: item.udp !== false };
    proxy.sni = resolvedSni;
    if (resolvedNameCertVerify) proxy.nameCertVerify = resolvedNameCertVerify;
    if (resolvedClientFp) proxy.clientFingerprint = resolvedClientFp;
    if (resolvedCertFp) proxy.fingerprint = resolvedCertFp;
    if (resolvedEchConfig) proxy.echOpts = { enable: true, config: resolvedEchConfig };
    if (skipCertVerify) proxy.skipCertVerify = true;
    if (resolvedAlpn) proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
    if (net === 'ws' || net === 'httpupgrade') {
      proxy.network = 'ws';
      proxy.wsOpts = { path: trans.path || item.path || '/' };
      if (net === 'httpupgrade') proxy.wsOpts.v2rayHttpUpgrade = true;
      const wsHost = trans.host || (trans.headers && trans.headers.Host) || item.host;
      if (wsHost) proxy.wsOpts.headers = { Host: wsHost };
    } else if (net === 'grpc') {
      proxy.network = 'grpc';
      proxy.grpcOpts = { grpcServiceName: trans.service_name || trans.serviceName || item.serviceName || '' };
    }
    return proxy;
  }

  if (rawType === 'shadowsocks' || rawType === 'ss') {
    const password = item.password || (srvObj && srvObj.password) || settings.password;
    const cipher = item.cipher || item.method || (srvObj && srvObj.method) || settings.method;
    if (!password || !cipher) return null;
    return { type: 'ss', name, server, port, cipher, password, udp: item.udp !== false };
  }

  if (rawType === 'hysteria2' || rawType === 'hysteria') {
    const hySettings = stream.hysteriaSettings || {};
    const auth = item.password || settings.auth || hySettings.auth || '';
    const proxy = { type: 'hysteria2', name, server, port, password: auth };
    if (resolvedSni && resolvedSni !== server) proxy.sni = resolvedSni;
    if (skipCertVerify) proxy.skipCertVerify = true;
    return proxy;
  }

  if (rawType === 'wireguard') {
    if (!settings.secretKey || !wgPeer || !wgPeer.publicKey) return null;
    const rawAddr = Array.isArray(settings.address) ? settings.address[0] : (settings.address || '10.0.0.2');
    const clientIp = String(rawAddr).split('/')[0].trim();
    return {
      type: 'wireguard',
      name,
      server,
      port,
      ip: clientIp,
      privateKey: settings.secretKey,
      publicKey: wgPeer.publicKey,
      presharedKey: wgPeer.preSharedKey || null,
      reserved: settings.reserved || undefined,
      mtu: settings.mtu || 1420
    };
  }

  if (rawType === 'socks' || rawType === 'socks5' || rawType === 'http') {
    const srvUser = srvObj && Array.isArray(srvObj.users) && srvObj.users[0] ? srvObj.users[0] : null;
    return {
      type: rawType === 'http' ? 'http' : 'socks5',
      name,
      server,
      port,
      username: item.username || (srvUser && srvUser.user) || '',
      password: item.password || (srvUser && srvUser.pass) || '',
      tls: isTls || undefined
    };
  }

  if (rawType === 'masque') {
    const priv = item.privateKey || item['private-key'] || settings.secretKey || '';
    const pub = item.publicKey || item['public-key'] || settings.publicKey || '';
    if (!priv || !pub) return null;
    return {
      type: 'masque',
      name,
      server,
      port,
      privateKey: priv,
      publicKey: pub,
      ip: item.ip || undefined,
      ipv6: item.ipv6 || undefined,
      network: item.network || 'h3',
      sni: item.sni || undefined,
      mtu: item.mtu || undefined,
      dns: Array.isArray(item.dns) ? item.dns : undefined,
      skipCertVerify: skipCertVerify || undefined,
      udp: item.udp !== false
    };
  }

  if (rawType === 'anytls') {
    const password = item.password || (srvObj && srvObj.password) || settings.password || '';
    if (!password) return null;
    const proxy = { type: 'anytls', name, server, port, password, udp: item.udp !== false };
    if (resolvedSni && resolvedSni !== server) proxy.sni = resolvedSni;
    if (resolvedClientFp) proxy.clientFingerprint = resolvedClientFp;
    if (resolvedCertFp) proxy.fingerprint = resolvedCertFp;
    if (resolvedNameCertVerify) proxy.nameCertVerify = resolvedNameCertVerify;
    if (resolvedEchConfig) proxy.echOpts = { enable: true, config: resolvedEchConfig };
    if (resolvedAlpn) proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
    if (skipCertVerify) proxy.skipCertVerify = true;
    return proxy;
  }

  return null;
}

function extractJsonProxies(node, fallbackName = '') {
  const out = [];
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const el of node) {
      out.push(...extractJsonProxies(el, fallbackName));
    }
    return out;
  }
  if (Array.isArray(node.outbounds)) {
    const itemName = node.remarks || node.name || fallbackName;
    for (const ob of node.outbounds) {
      if (ob && typeof ob === 'object') {
        const norm = normalizeJsonProxy(ob, itemName);
        if (norm) out.push(norm);
      }
    }
    return out;
  }
  const norm = normalizeJsonProxy(node, fallbackName);
  if (norm) out.push(norm);
  return out;
}

const MIHOMO_OVPN_AUTH_SET = new Set(['MD5', 'SHA1', 'SHA256', 'SHA384', 'SHA512']);
const MIHOMO_OVPN_CIPHER_SET = new Set([
  'AES-128-GCM', 'AES-192-GCM', 'AES-256-GCM',
  'AES-128-CBC', 'AES-192-CBC', 'AES-256-CBC',
  'CHACHA20-POLY1305'
]);
function normalizeOvpnAuth(rawAuth) {
  if (!rawAuth) return '';
  const norm = String(rawAuth).trim().replace(/-/g, '').toUpperCase();
  return MIHOMO_OVPN_AUTH_SET.has(norm) ? norm : '';
}
function normalizeOvpnCipher(rawCipher) {
  if (!rawCipher) return '';
  let norm = String(rawCipher).trim().toUpperCase();
  if (norm === 'AES-CBC') norm = 'AES-128-CBC';
  return MIHOMO_OVPN_CIPHER_SET.has(norm) ? norm : '';
}
function normalizeOvpnProto(rawProto) {
  const p = String(rawProto || '').trim().toLowerCase();
  if (!p || p === 'udp' || p === 'udp4') return 'udp';
  if (p === 'tcp' || p === 'tcp-client' || p === 'tcp4' || p === 'tcp4-client') return 'tcp';
  return p.includes('tcp') ? 'tcp' : 'udp';
}

function parseOpenVpnConfigs(rawText) {
  if (!rawText || !rawText.trim()) return [];
  const chunks = [];
  const rawLines = rawText.replace(/\r\n/g, '\n').split('\n');
  let currLines = [];
  let hasRemote = false;
  let hasCaOrCert = false;
  let inXmlTag = null;

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (inXmlTag) {
      currLines.push(line);
      if (trimmed.toLowerCase() === `</${inXmlTag}>`) inXmlTag = null;
      continue;
    }
    const openMatch = trimmed.match(/^<([a-z0-9-]+)>$/i);
    if (openMatch) {
      const tag = openMatch[1].toLowerCase();
      if (tag === 'ca' || tag === 'cert') hasCaOrCert = true;
      inXmlTag = tag;
      currLines.push(line);
      continue;
    }
    const isFileMarker = /^#\s*===\s*.+?\s*===\s*$/.test(trimmed);
    const isClientStart = /^client$/i.test(trimmed);
    if (hasRemote && (isFileMarker || (isClientStart && hasCaOrCert))) {
      const movedHeader = [];
      if (!isFileMarker) {
        while (currLines.length > 0) {
          const tail = currLines[currLines.length - 1].trim();
          if (!tail || tail.startsWith('#') || tail.startsWith(';')) movedHeader.unshift(currLines.pop());
          else break;
        }
      }
      if (currLines.some(l => l.trim())) chunks.push(currLines.join('\n'));
      currLines = [...movedHeader, line];
      hasRemote = false;
      hasCaOrCert = false;
      continue;
    }
    if (/^remote\s+/i.test(trimmed)) hasRemote = true;
    if (/^ca\s+/i.test(trimmed)) hasCaOrCert = true;
    currLines.push(line);
  }
  if (currLines.some(l => l.trim())) chunks.push(currLines.join('\n'));

  const configs = [];
  chunks.forEach((chunk, chunkIdx) => {
    const lines = chunk.replace(/\r\n/g, '\n').split('\n');
    let name = '', server = '', port = 1194, proto = 'udp', dev = '';
    let rawCipher = '', dataCiphers = [], dataCiphersFallback = '', auth = '', keyDirection = '', compLzo = '';
    let ping, pingRestart, tranWindow, handshakeTimeout, username = '', password = '', mtu = 1500;
    let inTag = null;
    const tagBuffers = {};
    let pendingComments = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('#') || line.startsWith(';')) {
        const comment = line.replace(/^[#;]+\s*/, '').trim();
        if (comment && !comment.toLowerCase().startsWith('generated') && !comment.toLowerCase().startsWith('clash') && !comment.toLowerCase().startsWith('mihomo')) {
          pendingComments.push(comment);
        }
        continue;
      }
      if (line.startsWith('[') && line.endsWith(']')) { pendingComments = []; continue; }
      const tagOpenMatch = line.match(/^<([a-zA-Z0-9_-]+)>/);
      if (tagOpenMatch) {
        inTag = tagOpenMatch[1].toLowerCase();
        tagBuffers[inTag] = [];
        pendingComments = [];
        continue;
      }
      if (/^<\/[a-zA-Z0-9_-]+>/.test(line)) { inTag = null; continue; }
      if (inTag) { tagBuffers[inTag].push(line); continue; }

      const parts = line.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      if (cmd === 'remote' || cmd === 'client' || cmd === 'dev' || cmd === 'proto') {
        if (!name && pendingComments.length > 0) name = pendingComments[pendingComments.length - 1];
      }
      pendingComments = [];

      if (cmd === 'remote') {
        if (!server) {
          if (parts[1]) server = parts[1].replace(/^\[|\]$/g, '');
          if (parts[2]) port = parseInt(parts[2], 10) || 1194;
          if (parts[3]) proto = normalizeOvpnProto(parts[3]);
        }
      } else if (cmd === 'port' && parts[1]) {
        port = parseInt(parts[1], 10) || 1194;
      } else if (cmd === 'proto' && parts[1]) {
        proto = normalizeOvpnProto(parts[1]);
      } else if (cmd === 'dev' && parts[1]) {
        dev = /^tun/i.test(parts[1]) ? 'tun' : parts[1].toLowerCase();
      } else if (cmd === 'cipher' && parts[1]) {
        rawCipher = parts[1];
      } else if ((cmd === 'data-ciphers' || cmd === 'ncp-ciphers') && parts[1]) {
        dataCiphers = parts[1].split(':').map(c => normalizeOvpnCipher(c)).filter(Boolean);
      } else if (cmd === 'data-ciphers-fallback' && parts[1]) {
        dataCiphersFallback = normalizeOvpnCipher(parts[1]);
      } else if (cmd === 'auth' && parts[1]) {
        auth = normalizeOvpnAuth(parts[1]);
      } else if (cmd === 'key-direction' && (parts[1] === '0' || parts[1] === '1')) {
        keyDirection = parts[1];
      } else if (cmd === 'tls-auth' && (parts[2] === '0' || parts[2] === '1')) {
        keyDirection = parts[2];
      } else if (cmd === 'comp-lzo') {
        const arg = parts[1] ? parts[1].toLowerCase() : 'yes';
        compLzo = (arg === 'no') ? '' : 'yes';
      } else if (cmd === 'compress' && parts[1] && /^lzo/i.test(parts[1])) {
        compLzo = 'yes';
      } else if (cmd === 'tun-mtu' && parts[1]) {
        mtu = parseInt(parts[1], 10) || 1500;
      } else if (cmd === 'ping' && parts[1]) {
        const v = parseInt(parts[1], 10);
        if (v > 0) ping = v;
      } else if (cmd === 'ping-restart' && parts[1]) {
        const v = parseInt(parts[1], 10);
        if (v > 0) pingRestart = v;
      } else if (cmd === 'keepalive' && parts[1] && parts[2]) {
        const v1 = parseInt(parts[1], 10), v2 = parseInt(parts[2], 10);
        if (v1 > 0) ping = v1;
        if (v2 > 0) pingRestart = v2;
      } else if (cmd === 'hand-window' && parts[1]) {
        const v = parseInt(parts[1], 10);
        if (v >= 0) handshakeTimeout = v;
      } else if (cmd === 'tran-window' && parts[1]) {
        const v = parseInt(parts[1], 10);
        if (v >= 0) tranWindow = v;
      }
    }

    if (tagBuffers['auth-user-pass']) {
      const upLines = tagBuffers['auth-user-pass'].map(l => l.trim()).filter(Boolean);
      if (upLines.length >= 1) username = upLines[0];
      if (upLines.length >= 2) password = upLines[1];
    }

    let cipher = normalizeOvpnCipher(rawCipher);
    if (!cipher && rawCipher && dataCiphers.length > 0) cipher = dataCiphers[0];

    let tlsAuth = tagBuffers['tls-auth'] ? tagBuffers['tls-auth'].join('\n') : undefined;
    let tlsCrypt = tagBuffers['tls-crypt'] ? tagBuffers['tls-crypt'].join('\n') : undefined;
    let tlsCryptV2 = tagBuffers['tls-crypt-v2'] ? tagBuffers['tls-crypt-v2'].join('\n') : undefined;
    if (tlsCryptV2) {
      tlsCrypt = undefined; tlsAuth = undefined; keyDirection = '';
    } else if (tlsCrypt) {
      tlsAuth = undefined; keyDirection = '';
    }

    if (server) {
      configs.push({
        type: 'openvpn',
        name: name || `OpenVPN ${chunkIdx + 1}`,
        server,
        port,
        proto,
        dev: dev && dev !== 'tun' ? dev : undefined,
        cipher: cipher || undefined,
        dataCiphers: dataCiphers.length ? dataCiphers : undefined,
        dataCiphersFallback: dataCiphersFallback || undefined,
        auth: auth || undefined,
        keyDirection: keyDirection || undefined,
        compLzo: compLzo || undefined,
        ping,
        pingRestart,
        tranWindow,
        handshakeTimeout,
        mtu,
        username: username || undefined,
        password: password || undefined,
        ca: tagBuffers['ca'] ? tagBuffers['ca'].join('\n') : undefined,
        cert: tagBuffers['cert'] ? tagBuffers['cert'].join('\n') : undefined,
        key: tagBuffers['key'] ? tagBuffers['key'].join('\n') : undefined,
        tlsAuth,
        tlsCrypt,
        tlsCryptV2
      });
    }
  });
  return configs;
}

function parseUniversalConfigs(rawText) {
  if (!rawText || !rawText.trim()) return [];
  const results = [];
  const text = rawText.replace(/^\uFEFF/, '').trim();

  const jsonCandidate = text.replace(/^(?:#[^\r\n]*[\r\n]+)+/, '').trim();
  if (jsonCandidate.startsWith('{') || jsonCandidate.startsWith('[')) {
    try {
      const parsedJson = JSON.parse(jsonCandidate);
      results.push(...extractJsonProxies(parsedJson));
      if (results.length > 0 || Array.isArray(parsedJson) || (parsedJson && Array.isArray(parsedJson.outbounds))) {
        return results;
      }
    } catch (e) {}
  }

  if (text.includes('<ca>') || text.includes('dev tun') || (text.includes('remote ') && text.includes('client'))) {
    results.push(...parseOpenVpnConfigs(text));
  }

  const lines = text.split(/[\r\n]+/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('vless://')) {
      const p = parseVlessLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('vmess://')) {
      const p = parseVmessLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('trojan://')) {
      const p = parseTrojanLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('ss://')) {
      const p = parseShadowsocksLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('ssr://')) {
      const p = parseSsrLink(trimmed);
      if (p) results.push(p);
    } else if (/^hysteria:\/\//i.test(trimmed)) {
      const p = parseHysteriaV1Link(trimmed);
      if (p) results.push(p);
    } else if (/^(?:hysteria2|hy2)(?:\+realm)?:\/\//i.test(trimmed)) {
      const p = parseHysteria2Link(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('tuic://')) {
      const p = parseTuicLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('wireguard://')) {
      const p = parseWireguardLink(trimmed);
      if (p) results.push(p);
    } else if (trimmed.startsWith('masque://')) {
      const p = parseMasqueLink(trimmed);
      if (p) results.push(p);
    } else if (/^socks[45]?:\/\//i.test(trimmed)) {
      const p = parseSocksLink(trimmed);
      if (p) results.push(p);
    } else if (/^anytls:\/\//i.test(trimmed)) {
      const p = parseAnyTlsLink(trimmed);
      if (p) results.push(p);
    } else if (/^mierus:\/\//i.test(trimmed)) {
      parseMieruLinks(trimmed).forEach(m => results.push(m));
    }
  }

  return results;
}

// --- Custom Bypass Validation ---

function isValidIpv4(ip) {
  const parts = ip.split('.');
  return parts.length === 4 && parts.every(p => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

function isValidIpv6(ip) {
  if (!ip.includes(':') || /[^0-9a-fA-F:]/.test(ip)) return false;
  const doubleColons = (ip.match(/::/g) || []).length;
  if (doubleColons > 1) return false;
  const groups = ip.split(':').filter(Boolean);
  if (doubleColons === 0 && groups.length !== 8) return false;
  if (doubleColons === 1 && groups.length > 7) return false;
  return groups.every(g => /^[0-9a-fA-F]{1,4}$/.test(g));
}

function isValidHostname(host) {
  if (!host || host.length > 253 || !host.includes('.')) return false;
  const labels = host.split('.');
  if (labels.some(l => !l || l.length > 63 || !/^[a-z0-9-]+$/i.test(l) || l.startsWith('-') || l.endsWith('-'))) {
    return false;
  }
  const tld = labels[labels.length - 1];
  return /^[a-z0-9]{2,}$/i.test(tld) && !/^\d+$/.test(tld);
}

function parseBypassEntry(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed || /[\s,]/.test(trimmed)) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      const host = u.hostname.replace(/\.$/, '').toLowerCase();
      if (isValidIpv4(host)) return { rule: `IP-CIDR,${host}/32,DIRECT,no-resolve`, fakeIpFilter: null };
      if (isValidHostname(host)) return { rule: `DOMAIN-SUFFIX,${host},DIRECT`, fakeIpFilter: `+.${host}` };
      return null;
    } catch (e) {
      return null;
    }
  }

  if (/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(trimmed)) {
    const [ip, maskStr] = trimmed.split('/');
    if (!isValidIpv4(ip)) return null;
    if (maskStr !== undefined) {
      const mask = Number(maskStr);
      if (!Number.isInteger(mask) || mask < 0 || mask > 32) return null;
      return { rule: `IP-CIDR,${ip}/${mask},DIRECT,no-resolve`, fakeIpFilter: null };
    }
    return { rule: `IP-CIDR,${ip}/32,DIRECT,no-resolve`, fakeIpFilter: null };
  }

  if (trimmed.includes(':')) {
    const [ip, maskStr] = trimmed.split('/');
    if (!isValidIpv6(ip)) return null;
    if (maskStr !== undefined) {
      if (!/^\d{1,3}$/.test(maskStr) || Number(maskStr) < 0 || Number(maskStr) > 128) return null;
      return { rule: `IP-CIDR6,${ip}/${maskStr},DIRECT,no-resolve`, fakeIpFilter: null };
    }
    return { rule: `IP-CIDR6,${ip}/128,DIRECT,no-resolve`, fakeIpFilter: null };
  }

  if (trimmed.startsWith('=')) {
    const host = trimmed.slice(1).replace(/\.$/, '').toLowerCase();
    return isValidHostname(host) ? { rule: `DOMAIN,${host},DIRECT`, fakeIpFilter: host } : null;
  }

  if (trimmed.includes('*') || trimmed.includes('?')) {
    const wc = trimmed.replace(/\.$/, '').toLowerCase();
    if (!wc.includes('.') || /[^a-z0-9.*?_-]/.test(wc)) return null;
    return { rule: `DOMAIN-WILDCARD,${wc},DIRECT`, fakeIpFilter: wc };
  }

  const cleanHost = trimmed.replace(/^\+\./, '').replace(/\.$/, '').toLowerCase();
  if (isValidHostname(cleanHost)) {
    return { rule: `DOMAIN-SUFFIX,${cleanHost},DIRECT`, fakeIpFilter: `+.${cleanHost}` };
  }
  return null;
}

function collectCustomBypass(items) {
  const rules = [];
  const fakeIpFilters = [];
  const seenRules = new Set();
  const seenFilters = new Set();
  for (const raw of items) {
    const res = parseBypassEntry(raw);
    if (res && !seenRules.has(res.rule)) {
      seenRules.add(res.rule);
      rules.push(res.rule);
      if (res.fakeIpFilter && !seenFilters.has(res.fakeIpFilter)) {
        seenFilters.add(res.fakeIpFilter);
        fakeIpFilters.push(res.fakeIpFilter);
      }
    }
  }
  return { rules, fakeIpFilters };
}

// --- Clash YAML Serializer ---

function escapeYamlStr(str) {
  return String(str || '').replace(/"/g, '\\"');
}

function serializeProxyToClash(p) {
  const safeName = escapeYamlStr(p.name);

  if (p.type === 'vless') {
    let res = `  - name: "${safeName}"
    type: vless
    server: ${p.server}
    port: ${p.port}
    uuid: ${p.uuid}
    udp: true`;
    if (p.flow) res += `\n    flow: ${p.flow}`;
    if (p.tls) res += `\n    tls: true`;
    if (p.servername) res += `\n    servername: ${p.servername}`;
    if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
    if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
    if (p.clientFingerprint) res += `\n    client-fingerprint: ${p.clientFingerprint}`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.echOpts && p.echOpts.enable) {
      res += `\n    ech-opts:\n      enable: true`;
      if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
    }
    if (p.alpn && p.alpn.length) {
      res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    }
    if (p.realityOpts) {
      res += `\n    reality-opts:\n      public-key: ${p.realityOpts.publicKey}`;
      if (p.realityOpts.shortId !== undefined && p.realityOpts.shortId !== '') res += `\n      short-id: ${p.realityOpts.shortId}`;
      if (p.realityOpts.supportX25519mlkem768 !== undefined) res += `\n      support-x25519mlkem768: ${p.realityOpts.supportX25519mlkem768}`;
    }
    const vlessNet = p.network || 'tcp';
    res += `\n    network: ${vlessNet}`;
    if (p.network) {
      if (p.network === 'ws' && p.wsOpts) {
        res += serializeWsOpts(p.wsOpts);
      } else if (p.network === 'grpc' && p.grpcOpts) {
        res += `\n    grpc-opts:\n      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
      } else if (p.network === 'xhttp' && p.xhttpOpts) {
        res += serializeXhttpOpts(p.xhttpOpts);
      } else if (p.network === 'http' && p.httpOpts) {
        res += serializeHttpOpts(p.httpOpts);
      } else if (p.network === 'h2' && p.h2Opts) {
        res += `\n    h2-opts:\n      path: "${p.h2Opts.path || '/'}"`;
        if (p.h2Opts.host && p.h2Opts.host.length) res += `\n      host: ["${p.h2Opts.host[0]}"]`;
      }
    }
    if (p.encryption) res += `\n    encryption: "${p.encryption}"`;
    if (p.packetEncoding) res += `\n    packet-encoding: ${p.packetEncoding}`;
    return res;
  }

  if (p.type === 'vmess') {
    let res = `  - name: "${safeName}"
    type: vmess
    server: ${p.server}
    port: ${p.port}
    uuid: ${p.uuid}
    alterId: ${p.alterId || 0}
    cipher: ${p.cipher || 'auto'}
    udp: true`;
    if (p.tls) res += `\n    tls: true`;
    if (p.servername) res += `\n    servername: ${p.servername}`;
    if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
    if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
    if (p.clientFingerprint) res += `\n    client-fingerprint: ${p.clientFingerprint}`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.echOpts && p.echOpts.enable) {
      res += `\n    ech-opts:\n      enable: true`;
      if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
    }
    if (p.alpn && p.alpn.length) {
      res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    }
    if (p.realityOpts) {
      res += `\n    reality-opts:\n      public-key: ${p.realityOpts.publicKey}`;
      if (p.realityOpts.shortId !== undefined && p.realityOpts.shortId !== '') res += `\n      short-id: ${p.realityOpts.shortId}`;
      if (p.realityOpts.supportX25519mlkem768 !== undefined) res += `\n      support-x25519mlkem768: ${p.realityOpts.supportX25519mlkem768}`;
    }
    if (p.network) {
      res += `\n    network: ${p.network}`;
      if (p.network === 'ws' && p.wsOpts) {
        res += serializeWsOpts(p.wsOpts);
      } else if (p.network === 'grpc' && p.grpcOpts) {
        res += `\n    grpc-opts:\n      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
      } else if (p.network === 'xhttp' && p.xhttpOpts) {
        res += serializeXhttpOpts(p.xhttpOpts);
      } else if (p.network === 'h2' && p.h2Opts) {
        res += `\n    h2-opts:\n      path: "${p.h2Opts.path || '/'}"`;
        if (p.h2Opts.host && p.h2Opts.host.length) res += `\n      host: ["${p.h2Opts.host[0]}"]`;
      } else if (p.network === 'http' && p.httpOpts) {
        res += serializeHttpOpts(p.httpOpts);
      }
    }
    if (p.packetEncoding) res += `\n    packet-encoding: ${p.packetEncoding}`;
    return res;
  }

  if (p.type === 'trojan') {
    let res = `  - name: "${safeName}"
    type: trojan
    server: ${p.server}
    port: ${p.port}
    password: "${escapeYamlStr(p.password)}"
    udp: true`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
    if (p.clientFingerprint) res += `\n    client-fingerprint: ${p.clientFingerprint}`;
    if (p.echOpts && p.echOpts.enable) {
      res += `\n    ech-opts:\n      enable: true`;
      if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
    }
    if (p.alpn && p.alpn.length) {
      res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    }
    if (p.network) {
      res += `\n    network: ${p.network}`;
      if (p.network === 'ws' && p.wsOpts) {
        res += serializeWsOpts(p.wsOpts);
      } else if (p.network === 'grpc' && p.grpcOpts) {
        res += `\n    grpc-opts:\n      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
      } else if (p.network === 'xhttp' && p.xhttpOpts) {
        res += `\n    xhttp-opts:`;
        if (p.xhttpOpts.path) res += `\n      path: "${p.xhttpOpts.path}"`;
        if (p.xhttpOpts.host) res += `\n      host: "${p.xhttpOpts.host}"`;
        if (p.xhttpOpts.mode) res += `\n      mode: ${p.xhttpOpts.mode}`;
      }
    }
    return res;
  }

  if (p.type === 'ss') {
    let res = `  - name: "${safeName}"
    type: ss
    server: ${p.server}
    port: ${p.port}
    cipher: ${p.cipher}
    password: "${escapeYamlStr(p.password)}"
    udp: true`;
    if (p.plugin) {
      res += `\n    plugin: ${p.plugin}`;
      if (p.pluginOpts) {
        res += `\n    plugin-opts:`;
        for (const [k, v] of Object.entries(p.pluginOpts)) {
          res += `\n      ${k}: ${typeof v === 'boolean' ? v : `"${v}"`}`;
        }
      }
    }
    if (p.udpOverTcp) res += `\n    udp-over-tcp: true`;
    return res;
  }

  if (p.type === 'ssr') {
    let res = `  - name: "${safeName}"
    type: ssr
    server: ${p.server}
    port: ${p.port}
    cipher: ${p.cipher}
    password: "${escapeYamlStr(p.password)}"
    obfs: ${p.obfs}
    protocol: ${p.protocol}
    udp: ${p.udp !== false}`;
    if (p.obfsParam) res += `\n    obfs-param: "${escapeYamlStr(p.obfsParam)}"`;
    if (p.protocolParam) res += `\n    protocol-param: "${escapeYamlStr(p.protocolParam)}"`;
    return res;
  }

  if (p.type === 'hysteria') {
    let res = `  - name: "${safeName}"
    type: hysteria
    server: ${p.server}
    port: ${p.port}`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.obfs) res += `\n    obfs: ${p.obfs}`;
    if (p.alpn && p.alpn.length) res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    if (p.authStr) res += `\n    auth-str: "${escapeYamlStr(p.authStr)}"`;
    if (p.protocol) res += `\n    protocol: ${p.protocol}`;
    if (p.up) res += `\n    up: "${p.up}"`;
    if (p.down) res += `\n    down: "${p.down}"`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    return res;
  }

  if (p.type === 'hysteria2') {
    let res = `  - name: "${safeName}"
    type: hysteria2
    server: ${p.server}
    port: ${p.port}`;
    if (p.password) res += `\n    password: "${escapeYamlStr(p.password)}"`;
    if (p.ports) res += `\n    ports: ${p.ports}`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.up) res += `\n    up: "${p.up}"`;
    if (p.down) res += `\n    down: "${p.down}"`;
    if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
    if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
    if (p.echOpts && p.echOpts.enable) {
      res += `\n    ech-opts:\n      enable: true`;
      if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
    }
    if (p.alpn && p.alpn.length) {
      res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    }
    if (p.obfs) {
      res += `\n    obfs: ${p.obfs}`;
      if (p.obfsPassword) res += `\n    obfs-password: "${escapeYamlStr(p.obfsPassword)}"`;
      if (p.obfsMinPacketSize !== undefined && !isNaN(p.obfsMinPacketSize)) res += `\n    obfs-min-packet-size: ${p.obfsMinPacketSize}`;
      if (p.obfsMaxPacketSize !== undefined && !isNaN(p.obfsMaxPacketSize)) res += `\n    obfs-max-packet-size: ${p.obfsMaxPacketSize}`;
    }
    if (p.realmOpts && p.realmOpts.enable) {
      res += `\n    realm-opts:\n      enable: true\n      server-url: "${p.realmOpts.serverUrl}"`;
      if (p.realmOpts.token) res += `\n      token: "${escapeYamlStr(p.realmOpts.token)}"`;
      if (p.realmOpts.realmId) res += `\n      realm-id: "${escapeYamlStr(p.realmOpts.realmId)}"`;
      if (p.realmOpts.stunServers && p.realmOpts.stunServers.length) {
        res += `\n      stun-servers: [${p.realmOpts.stunServers.map(s => `"${escapeYamlStr(s)}"`).join(', ')}]`;
      }
    }
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    return res;
  }

  if (p.type === 'tuic') {
    let res = `  - name: "${safeName}"
    type: tuic
    server: ${p.server}
    port: ${p.port}
    uuid: ${p.uuid}
    password: "${escapeYamlStr(p.password)}"
    congestion-controller: ${p.congestionController || 'bbr'}
    udp-relay-mode: ${p.udpRelayMode || 'native'}`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.disableSni) res += `\n    disable-sni: true`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.alpn && p.alpn.length) {
      res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    }
    return res;
  }

  if (p.type === 'wireguard') {
    const allowedList = (Array.isArray(p.allowedIps) && p.allowedIps.length ? p.allowedIps : ['0.0.0.0/0'])
      .map(ip => `'${String(ip).replace(/'/g, '')}'`)
      .join(', ');
    let res = `  - name: "${safeName}"
    type: wireguard
    server: ${p.server}
    port: ${p.port}
    ip: ${String(p.ip || '10.0.0.2').split('/')[0].trim()}
    private-key: "${p.privateKey}"
    public-key: "${p.publicKey}"
    allowed-ips: [${allowedList}]
    udp: true`;
    if (p.presharedKey) res += `\n    pre-shared-key: "${p.presharedKey}"`;
    if (p.reserved) {
      const r = Array.isArray(p.reserved) ? p.reserved.join(', ') : p.reserved;
      res += `\n    reserved: [${r}]`;
    }
    if (p.mtu) res += `\n    mtu: ${p.mtu}`;
    res += `\n    remote-dns-resolve: true\n    dns: [1.1.1.1, 8.8.8.8]`;
    return res;
  }

  if (p.type === 'openvpn') {
    let res = `  - name: "${safeName}"
    type: openvpn
    server: ${p.server}
    port: ${p.port}
    proto: ${normalizeOvpnProto(p.proto)}`;
    if (p.dev && p.dev !== 'tun') res += `\n    dev: ${p.dev}`;
    if (p.username) res += `\n    username: "${escapeYamlStr(p.username)}"`;
    if (p.password) res += `\n    password: "${escapeYamlStr(p.password)}"`;
    const normCipher = normalizeOvpnCipher(p.cipher);
    if (normCipher) res += `\n    cipher: ${normCipher}`;
    if (Array.isArray(p.dataCiphers) && p.dataCiphers.length > 0) {
      const validCiphers = p.dataCiphers.map(c => normalizeOvpnCipher(c)).filter(Boolean);
      if (validCiphers.length > 0) res += `\n    data-ciphers: [${validCiphers.map(c => `"${c}"`).join(', ')}]`;
    }
    const normFallback = normalizeOvpnCipher(p.dataCiphersFallback);
    if (normFallback) res += `\n    data-ciphers-fallback: ${normFallback}`;
    const normalizedAuth = normalizeOvpnAuth(p.auth);
    if (normalizedAuth) res += `\n    auth: ${normalizedAuth}`;
    if (!p.tlsCrypt && !p.tlsCryptV2 && (p.keyDirection === '0' || p.keyDirection === '1')) {
      res += `\n    key-direction: "${p.keyDirection}"`;
    }
    if (p.compLzo === true || p.compLzo === 'yes' || p.compLzo === 'adaptive') {
      res += `\n    comp-lzo: "yes"`;
    }
    if (p.ping > 0) res += `\n    ping: ${p.ping}`;
    if (p.pingRestart > 0) res += `\n    ping-restart: ${p.pingRestart}`;
    if (p.tranWindow !== undefined && p.tranWindow >= 0) res += `\n    tran-window: ${p.tranWindow}`;
    if (p.handshakeTimeout !== undefined && p.handshakeTimeout >= 0) res += `\n    handshake-timeout: ${p.handshakeTimeout}`;
    if (p.mtu) res += `\n    mtu: ${p.mtu}`;

    const formatPem = (pemStr, keyName) => {
      const formatted = pemStr.split('\n').map(l => '      ' + l).join('\n');
      return `\n    ${keyName}: |\n${formatted}`;
    };
    if (p.ca) res += formatPem(p.ca, 'ca');
    if (p.cert) res += formatPem(p.cert, 'cert');
    if (p.key) res += formatPem(p.key, 'key');
    if (p.tlsCryptV2) res += formatPem(p.tlsCryptV2, 'tls-crypt-v2');
    else if (p.tlsCrypt) res += formatPem(p.tlsCrypt, 'tls-crypt');
    else if (p.tlsAuth) res += formatPem(p.tlsAuth, 'tls-auth');
    return res;
  }

  if (p.type === 'socks5' || p.type === 'http') {
    let res = `  - name: "${safeName}"
    type: ${p.type}
    server: ${p.server}
    port: ${p.port}`;
    if (p.username) res += `\n    username: "${escapeYamlStr(p.username)}"`;
    if (p.password) res += `\n    password: "${escapeYamlStr(p.password)}"`;
    if (p.tls) res += `\n    tls: true`;
    if (p.type === 'socks5') res += `\n    udp: true`;
    return res;
  }

  if (p.type === 'masque') {
    let res = `  - name: "${safeName}"
    type: masque
    server: ${p.server}
    port: ${p.port}
    private-key: "${p.privateKey}"
    public-key: "${p.publicKey}"`;
    if (p.ip) res += `\n    ip: ${p.ip}`;
    if (p.ipv6) res += `\n    ipv6: ${p.ipv6}`;
    if (p.network) res += `\n    network: ${p.network}`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.mtu) res += `\n    mtu: ${p.mtu}`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.dns && p.dns.length) res += `\n    remote-dns-resolve: true\n    dns: [${p.dns.join(', ')}]`;
    res += `\n    udp: ${p.udp !== false}`;
    return res;
  }

  if (p.type === 'anytls') {
    let res = `  - name: "${safeName}"
    type: anytls
    server: ${p.server}
    port: ${p.port}
    password: "${escapeYamlStr(p.password)}"
    udp: ${p.udp !== false}`;
    if (p.sni) res += `\n    sni: ${p.sni}`;
    if (p.clientFingerprint) res += `\n    client-fingerprint: ${p.clientFingerprint}`;
    if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
    if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
    if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
    if (p.echOpts && p.echOpts.enable) {
      res += `\n    ech-opts:\n      enable: true`;
      if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
    }
    if (p.alpn && p.alpn.length) res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
    return res;
  }

  if (p.type === 'mieru') {
    let res = `  - name: "${safeName}"
    type: mieru
    server: ${p.server}`;
    if (p.portRange) res += `\n    port-range: "${p.portRange}"`;
    else res += `\n    port: ${p.port}`;
    res += `\n    transport: ${p.transport}
    udp: ${p.udp !== false}`;
    if (p.username) res += `\n    username: "${escapeYamlStr(p.username)}"`;
    if (p.password) res += `\n    password: "${escapeYamlStr(p.password)}"`;
    if (p.multiplexing) res += `\n    multiplexing: ${p.multiplexing}`;
    if (p.handshakeMode) res += `\n    handshake-mode: ${p.handshakeMode}`;
    if (p.trafficPattern) res += `\n    traffic-pattern: "${escapeYamlStr(p.trafficPattern)}"`;
    return res;
  }

  return '';
}

function sanitizeDnsParam(rawValue, fieldType, fallback, dnsMode = 'redir-host-proxy') {
  const entries = String(rawValue || '').split(/[,\n]+/).map(s => s.trim()).filter(Boolean);
  if (!entries.length) return fallback;

  const isValidIpv4 = (str) => {
    const parts = str.split('.');
    return parts.length === 4 && parts.every(p => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
  };
  const isFakeIp = (ip) => {
    if (!isValidIpv4(ip)) return false;
    const [a, b] = ip.split('.').map(Number);
    return a === 198 && (b === 18 || b === 19);
  };
  const isValidIpOrPort = (str) => {
    if (isValidIpv4(str)) return !isFakeIp(str);
    const v4p = str.match(/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/);
    if (v4p && isValidIpv4(v4p[1]) && Number(v4p[2]) >= 1 && Number(v4p[2]) <= 65535) return !isFakeIp(v4p[1]);
    return /^\[[0-9a-fA-F:]+\](?::\d{1,5})?$/.test(str) || (/^[0-9a-fA-F:]+$/.test(str) && str.includes(':'));
  };
  const parseUrl = (entry) => {
    const core = entry.split('#')[0].trim();
    const m = core.match(/^(https?|tls|quic|udp|tcp|dhcp|rcode):\/\/(.+)$/i);
    if (!m) return null;
    const proto = m[1].toLowerCase();
    if (proto === 'dhcp' || proto === 'rcode') return { proto, host: m[2], isIp: false };
    try {
      const u = new URL(core);
      const host = u.hostname.replace(/^\[|\]$/g, '');
      const isIp = isValidIpv4(host) || (host.includes(':') && /^[0-9a-fA-F:]+$/.test(host));
      return { proto, host, isIp };
    } catch (e) {
      return null;
    }
  };

  const valid = entries.filter(entry => {
    if (fieldType === 'bootstrap') {
      if (entry.includes('#') || /^(system|dhcp:\/\/system)$/i.test(entry)) return false;
      const u = parseUrl(entry);
      if (u) return u.isIp && !isFakeIp(u.host);
      return isValidIpOrPort(entry);
    }
    if (fieldType === 'proxyServer') {
      if (/#proxy\b/i.test(entry) || /^(system|dhcp:\/\/system)$/i.test(entry)) return false;
      const u = parseUrl(entry);
      if (u) return !(u.isIp && isFakeIp(u.host));
      return isValidIpOrPort(entry);
    }
    if (fieldType === 'direct') {
      if (/#proxy\b/i.test(entry)) return false;
      if (/^system$/i.test(entry)) return true;
      const u = parseUrl(entry);
      if (u) return !(u.isIp && isFakeIp(u.host));
      return isValidIpOrPort(entry);
    }
    if (fieldType === 'main') {
      if (/^wg$/i.test(entry)) return true;
      if (/^system$/i.test(entry)) return dnsMode !== 'redir-host-proxy';
      const u = parseUrl(entry);
      if (u) return !(u.isIp && isFakeIp(u.host));
      return isValidIpOrPort(entry);
    }
    return true;
  });

  return valid.length ? valid.join(', ') : fallback;
}

function buildClashYaml({ proxies, enableIran, enableAuto, dnsMode, mainDns, proxyServerDns, bootstrapDns, directDns, customBypass }) {
  const mode = dnsMode || 'redir-host-proxy';
  const { rules: customBypassRules, fakeIpFilters: customFakeIpFilters } = collectCustomBypass(customBypass || []);

  const formatList = (str, fallback) =>
    (str || fallback).split(/[,\n]+/).map(d => d.trim()).filter(Boolean).map(d => `    - ${d}`).join('\n');

  const proxyServerList = formatList(proxyServerDns, '1.1.1.1, 8.8.8.8');
  const bootstrapList = formatList(bootstrapDns, '1.1.1.1, 1.0.0.1');
  const directDnsFormatted = formatList(directDns, 'system');

  const mainDnsList = (mainDns || 'https://my.ublockdns.com/b6xylfcw')
    .split(/[,\n]+/).map(d => d.trim()).filter(Boolean);

  const mainDnsFormatted = mode === 'redir-host-proxy'
    ? mainDnsList.map(d => (d.includes('#') ? `    - '${d}'` : `    - '${d}#PROXY'`)).join('\n')
    : mainDnsList.map(d => `    - ${d}`).join('\n');

  const proxiesYaml = proxies.map(p => serializeProxyToClash(p)).filter(Boolean).join('\n\n');
  const proxyListNames = proxies.map(p => `      - "${escapeYamlStr(p.name)}"`).join('\n');

  let proxyGroupsYaml = `proxy-groups:
  - name: "PROXY"
    type: select
    proxies:
${proxyListNames}
      - DIRECT`;

  if (enableAuto && proxies.length > 1) {
    proxyGroupsYaml += `\n
  - name: "AUTO"
    type: url-test
    url: http://cp.cloudflare.com/generate_204
    interval: 300
    tolerance: 50
    proxies:
${proxyListNames}`;
  }

  const customBypassBlock = customBypassRules.length
    ? '\n' + customBypassRules.map(r => `  - ${r}`).join('\n')
    : '';

  let ruleProvidersYaml = '';
  let rulesYaml = '';

  if (enableIran) {
    ruleProvidersYaml = `rule-providers:
  ads-persian:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/ads.yaml
    path: ./ruleset/ads-persian.yaml
    interval: 86400
  ads-all:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/category-ads-all.yaml
    path: ./ruleset/category-ads-all.yaml
    interval: 86400
  malware:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/malware.yaml
    path: ./ruleset/malware.yaml
    interval: 86400
  phishing:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/phishing.yaml
    path: ./ruleset/phishing.yaml
    interval: 86400
  cryptominers:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/cryptominers.yaml
    path: ./ruleset/cryptominers.yaml
    interval: 86400
  apps:
    type: http
    behavior: classical
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/apps.yaml
    path: ./ruleset/apps.yaml
    interval: 86400
  ir:
    type: http
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/ir.yaml
    path: ./ruleset/ir.yaml
    interval: 86400
  arvancloud:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/arvancloud.yaml
    path: ./ruleset/arvancloud.yaml
    interval: 86400
  derakcloud:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/derakcloud.yaml
    path: ./ruleset/derakcloud.yaml
    interval: 86400
  iranserver:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/iranserver.yaml
    path: ./ruleset/iranserver.yaml
    interval: 86400
  parspack:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/parspack.yaml
    path: ./ruleset/parspack.yaml
    interval: 86400
  ircidr:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/ircidr.yaml
    path: ./ruleset/ircidr.yaml
    interval: 86400
  irasn:
    type: http
    behavior: classical
    format: yaml
    url: https://raw.githubusercontent.com/Chocolate4U/Iran-clash-rules/release/irasn.yaml
    path: ./ruleset/irasn.yaml
    interval: 86400`;

    rulesYaml = `rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve
  - RULE-SET,ads-persian,REJECT
  - RULE-SET,ads-all,REJECT
  - RULE-SET,malware,REJECT
  - RULE-SET,phishing,REJECT
  - RULE-SET,cryptominers,REJECT${customBypassBlock}
  - RULE-SET,apps,DIRECT
  - RULE-SET,ir,DIRECT
  - RULE-SET,arvancloud,DIRECT
  - RULE-SET,derakcloud,DIRECT
  - RULE-SET,iranserver,DIRECT
  - RULE-SET,parspack,DIRECT
  - RULE-SET,ircidr,DIRECT
  - GEOIP,IR,DIRECT,no-resolve
  - RULE-SET,irasn,DIRECT
  - MATCH,PROXY`;
  } else {
    rulesYaml = `rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve${customBypassBlock}
  - MATCH,PROXY`;
  }

  let dnsBlock = '';
  if (mode === 'fake-ip') {
    dnsBlock = `dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16

  default-nameserver:
${bootstrapList}

  nameserver:
${mainDnsFormatted}

  proxy-server-nameserver:
${proxyServerList}

  direct-nameserver:
${directDnsFormatted}

  nameserver-policy:
    '+.ir':
      - system

  fake-ip-filter:
    - '*.lan'
    - '*.local'
    - 'localhost'
    - '*.msftconnecttest.com'
    - '*.msftncsi.com'
    - '*.msidentity.com'
    - 'captive.apple.com'
    - '*.push.apple.com'
    - 'stun.*'
    - '+.stun.*.*'
    - '+.stun.*.*.*'
    - '+.stun.*.*.*.*'
    - '+.stun.*.*.*.*.*'
    - 'speedtest.net'${customFakeIpFilters.length ? '\n' + customFakeIpFilters.map(f => `    - '${f}'`).join('\n') : ''}`;
  } else {
    dnsBlock = `dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: redir-host

  default-nameserver:
${bootstrapList}

  nameserver:
${mainDnsFormatted}

  proxy-server-nameserver:
${proxyServerList}

  direct-nameserver:
${directDnsFormatted}

  nameserver-policy:
    '+.ir':
      - system`;
  }

  return `# Universal Clash / Mihomo Configuration (Live Worker Subscription)
# Iran routing + Adblocking: ${enableIran ? 'Enabled' : 'Disabled'}
# DNS Resolution Mode: ${mode}

mixed-port: 7890
allow-lan: false
bind-address: '*'
mode: rule
log-level: info
unified-delay: true
tcp-concurrent: true
ipv6: false

${dnsBlock}

profile:
  store-selected: true
  store-fake-ip: ${mode === 'fake-ip'}

proxies:
${proxiesYaml}

${proxyGroupsYaml}

${ruleProvidersYaml ? ruleProvidersYaml + '\n\n' : ''}${rulesYaml}`;
}

// --- Interactive Subscription URL Builder UI (Electric Cyan #53EAFD Theme) ---

function renderBuilderHtml(origin) {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Clash Subscription Builder — Cloudflare Worker</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root, [data-theme="dark"] {
      --bg: #050505;
      --surface-1: #0d1117;
      --surface-2: rgba(255, 255, 255, 0.04);
      --surface-3: rgba(255, 255, 255, 0.08);
      --border: rgba(255, 255, 255, 0.1);
      --border-strong: rgba(255, 255, 255, 0.22);
      --primary: #53EAFD;
      --primary-light: rgba(83, 234, 253, 0.14);
      --text: #f3f4f6;
      --text-secondary: #9ca3af;
      --danger: #f87171;
      --success: #34d399;
    }
    [data-theme="light"] {
      --bg: #f1f5f9;
      --surface-1: #ffffff;
      --surface-2: rgba(0, 0, 0, 0.03);
      --surface-3: rgba(0, 0, 0, 0.06);
      --border: rgba(15, 23, 42, 0.12);
      --border-strong: rgba(15, 23, 42, 0.25);
      --primary: #0891b2;
      --primary-light: rgba(8, 145, 178, 0.12);
      --text: #0f172a;
      --text-secondary: #475569;
      --danger: #dc2626;
      --success: #059669;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Josefin Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      padding: 2rem 1rem 3rem;
      background-image: radial-gradient(circle at 15% 15%, rgba(83, 234, 253, 0.08), transparent 40%),
                        radial-gradient(circle at 85% 80%, rgba(83, 234, 253, 0.06), transparent 45%);
      transition: background 0.25s ease, color 0.25s ease;
    }
    .wrapper { max-width: 1060px; margin: 0 auto; }
    .topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem;
      margin-bottom: 1.75rem; flex-wrap: wrap;
    }
    .brand h1 {
      font-size: 1.75rem; font-weight: 700; letter-spacing: 0.02em;
      background: linear-gradient(135deg, var(--primary), #a5f3fc);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .brand p { color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.3rem; }
    .theme-btn {
      background: var(--surface-2); border: 1px solid var(--border-strong); color: var(--text);
      padding: 0.5rem 0.9rem; border-radius: 10px; cursor: pointer; font-family: inherit;
      font-weight: 600; font-size: 0.85rem; transition: all 0.2s ease;
    }
    .theme-btn:hover { border-color: var(--primary); color: var(--primary); }
    .grid {
      display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 1.5rem; align-items: start;
    }
    @media (max-width: 860px) { .grid { grid-template-columns: 1fr; } }
    .panel {
      background: var(--surface-1); border: 1px solid var(--border); border-radius: 16px;
      padding: 1.35rem; box-shadow: 0 12px 35px rgba(0, 0, 0, 0.22);
    }
    .section-title {
      font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--primary); margin-bottom: 0.85rem;
    }
    .settings-card {
      background: var(--surface-2); border: 1px solid var(--border); border-radius: 12px;
      padding: 1rem; margin-bottom: 1rem;
    }
    .settings-card:last-child { margin-bottom: 0; }
    .form-group { margin-bottom: 0.85rem; }
    .form-group:last-child { margin-bottom: 0; }
    .form-label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.4rem; }
    .hint { display: block; font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.32rem; line-height: 1.4; }
    .modern-input, .modern-select, .url-output {
      width: 100%; background: var(--surface-2); border: 1px solid var(--border-strong);
      border-radius: 10px; padding: 0.65rem 0.85rem; color: var(--text); font-family: inherit;
      font-size: 0.88rem; outline: none; transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .modern-select option { background: var(--surface-1); color: var(--text); }
    .modern-input:focus, .modern-select:focus, .url-output:focus {
      border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light);
    }
    .url-output {
      min-height: 112px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.8rem; line-height: 1.5; word-break: break-all;
    }
    .check-row {
      display: flex; align-items: center; gap: 0.65rem; cursor: pointer; font-size: 0.9rem;
      margin-bottom: 0.7rem; user-select: none;
    }
    .check-row input[type="checkbox"] {
      width: 17px; height: 17px; accent-color: var(--primary); cursor: pointer;
    }
    .btn-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.6rem; margin-top: 0.85rem; }
    @media (max-width: 560px) { .btn-row { grid-template-columns: 1fr; } }
    .btn {
      border: 1px solid var(--border-strong); background: var(--surface-2); color: var(--text);
      padding: 0.68rem 0.9rem; border-radius: 10px; font-family: inherit; font-weight: 600;
      font-size: 0.84rem; cursor: pointer; text-align: center; text-decoration: none;
      display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem;
      transition: all 0.2s ease;
    }
    .btn-primary {
      background: var(--primary); color: #050505; border-color: var(--primary);
      box-shadow: 0 4px 16px rgba(83, 234, 253, 0.25);
    }
    .btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
    .btn:hover:not(.btn-primary) { border-color: var(--primary); color: var(--primary); }
    .btn.disabled { opacity: 0.45; pointer-events: none; }
    .bypass-header { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.5rem; }
    .badge {
      font-size: 0.72rem; font-weight: 600; color: var(--primary); background: var(--primary-light);
      border: 1px solid rgba(83, 234, 253, 0.3); padding: 0.18rem 0.55rem; border-radius: 999px;
    }
    .icon-btn {
      width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--border-strong);
      background: var(--surface-2); color: var(--text); font-size: 1.05rem; font-weight: 700;
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .icon-btn.add:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-light); }
    .icon-btn.rem:hover { border-color: var(--danger); color: var(--danger); background: rgba(248, 113, 113, 0.12); }
    .bypass-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .bypass-row-main { display: flex; align-items: center; gap: 0.45rem; }
    .pill {
      font-size: 0.68rem; font-weight: 600; padding: 0.2rem 0.45rem; border-radius: 6px;
      border: 1px solid var(--border); background: var(--surface-2); color: var(--text-secondary);
      white-space: nowrap; flex-shrink: 0;
    }
    .pill.valid { color: var(--primary); border-color: rgba(83, 234, 253, 0.35); background: var(--primary-light); }
    .pill.invalid { color: var(--danger); border-color: rgba(248, 113, 113, 0.4); background: rgba(248, 113, 113, 0.1); }
    .is-invalid { border-color: var(--danger) !important; box-shadow: 0 0 0 2px rgba(248, 113, 113, 0.16); }
    .is-warning { border-color: #f59e0b !important; box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.16); }
    .is-valid { border-color: rgba(83, 234, 253, 0.45); }
    .dns-feedback {
      display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;
      margin-top: 0.35rem; padding: 0.4rem 0.6rem; border-radius: 6px; font-size: 0.74rem; line-height: 1.35;
    }
    .dns-feedback.error { color: #fca5a5; background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.35); }
    .dns-feedback.warning { color: #fcd34d; background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); }
    .dns-quick-fix {
      flex-shrink: 0; padding: 0.2rem 0.55rem; border-radius: 5px;
      border: 1px solid rgba(83, 234, 253, 0.45); background: rgba(83, 234, 253, 0.14);
      color: var(--primary); font-size: 0.7rem; font-weight: 600; cursor: pointer;
    }
    .dns-quick-fix:hover { background: rgba(83, 234, 253, 0.25); }
    .setting-hint { display: block; font-size: 0.72rem; color: var(--text-secondary); margin-top: 0.3rem; }
    .err-msg { font-size: 0.72rem; color: var(--danger); margin-top: 0.2rem; display: block; }
    .hidden { display: none !important; }
    .toast {
      position: fixed; bottom: 20px; right: 20px; padding: 0.75rem 1.1rem; border-radius: 10px;
      background: var(--primary); color: #050505; font-weight: 700; font-size: 0.85rem;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.35); opacity: 0; transform: translateY(10px);
      transition: all 0.25s ease; pointer-events: none; z-index: 999;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="topbar">
      <div class="brand">
        <h1>Clash Meta Subscription Worker</h1>
        <p>Convert any V2Ray / Xray subscription to Clash Meta YAML in real time with v2rayNG User-Agent &amp; quota headers</p>
      </div>
      <button type="button" id="themeToggleBtn" class="theme-btn">Toggle Theme</button>
    </div>

    <div class="grid">
      <div class="panel">
        <div class="section-title">1. Source Subscription &amp; Output Link</div>
        <div class="settings-card">
          <div class="form-group">
            <label class="form-label" for="subUrlInput">V2Ray / Xray Subscription URL</label>
            <input type="url" id="subUrlInput" class="modern-input" placeholder="https://panel.example.com/sub/your-token..." autocomplete="off" spellcheck="false" />
            <small class="hint">Worker fetches this URL with <code>User-Agent: v2rayNG/1.8.29</code> and forwards quota/expiry headers.</small>
          </div>
          <div class="form-group">
            <label class="form-label" for="uaPreset">Upstream User-Agent</label>
            <select id="uaPreset" class="modern-select">
              <option value="v2rayNG/1.8.29" selected>v2rayNG/1.8.29 (Default)</option>
              <option value="v2rayN/6.60">v2rayN/6.60</option>
              <option value="HiddifyNext/2.5.7">HiddifyNext/2.5.7</option>
              <option value="Shadowrocket/2.2.50">Shadowrocket/2.2.50</option>
              <option value="NekoBox/1.3.4">NekoBox/1.3.4</option>
              <option value="SFA/1.10.0">Sing-box (SFA/1.10.0)</option>
              <option value="custom">Custom User-Agent...</option>
            </select>
          </div>
          <div id="customUaGroup" class="form-group hidden">
            <label class="form-label" for="customUaInput">Custom User-Agent String</label>
            <input type="text" id="customUaInput" class="modern-input" placeholder="e.g. v2rayNG/1.9.10" autocomplete="off" spellcheck="false" />
          </div>
          <div class="form-group">
            <label class="form-label" for="secretKeyInput">Access Key (Optional)</label>
            <input type="text" id="secretKeyInput" class="modern-input" placeholder="Only needed if SECRET_KEY is set in Worker Variables" autocomplete="off" spellcheck="false" />
          </div>
        </div>

        <div class="settings-card">
          <div class="form-group">
            <label class="form-label" for="generatedUrlOutput">Generated Clash Subscription URL</label>
            <textarea id="generatedUrlOutput" class="url-output" readonly placeholder="Paste your V2Ray subscription URL above to generate your live Clash URL..."></textarea>
            <small class="hint">Paste this generated link into Clash Verge, Flclash, Mihomo Party, or ClashMetaForAndroid Profiles.</small>
          </div>
          <div class="btn-row">
            <button type="button" id="copyUrlBtn" class="btn btn-primary disabled">Copy Link</button>
            <a id="openClashBtn" class="btn disabled" href="#">Open in Clash</a>
            <a id="previewYamlBtn" class="btn disabled" href="#" target="_blank" rel="noopener">Preview YAML</a>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="section-title">2. Clash Routing, DNS &amp; Bypass</div>
        <div class="settings-card">
          <label class="check-row">
            <input type="checkbox" id="enableIranBypass" checked />
            <span>Route Iran Traffic DIRECT &amp; Block Ads (Chocolate4U)</span>
          </label>
          <label class="check-row" style="margin-bottom: 0;">
            <input type="checkbox" id="enableAutoGroup" checked />
            <span>Include AUTO Group (Lowest Latency URL-Test)</span>
          </label>
        </div>

        <div class="settings-card">
          <div class="form-group">
            <label class="form-label" for="dnsMode">DNS Resolution Mode</label>
            <select id="dnsMode" class="modern-select">
              <option value="redir-host-proxy" selected>Redir-Host via Proxy Tunnel (#PROXY / respect-rules)</option>
              <option value="fake-ip">Fake-IP (Zero DNS Leak, Remote Server DNS)</option>
              <option value="redir-host-direct">Redir-Host Direct (Local Encrypted DoH)</option>
            </select>
            <small class="setting-hint" id="dnsModeHint">All international DNS queries are routed encrypted through the PROXY tunnel with #PROXY tag.</small>
          </div>
          <div class="form-group">
            <label class="form-label" for="dnsProvider">DNS Provider &amp; Protocol</label>
            <select id="dnsProvider" class="modern-select">
              <option value="nextdns" selected>NextDNS Profile (DoH Ad/Tracker Blocking)</option>
              <option value="controld">Control D + Hagezi Ultimate (DoH Ad/Tracker Blocking)</option>
              <option value="cloudflare">Cloudflare DoH (https://1.1.1.1/dns-query)</option>
              <option value="cloudflare-dot">Cloudflare DoT (tls://1.1.1.1)</option>
              <option value="quad9">Quad9 DoH (https://dns.quad9.net/dns-query)</option>
              <option value="google">Google DoH (https://dns.google/dns-query)</option>
              <option value="adguard">AdGuard DoH (https://dns.adguard-dns.com/dns-query)</option>
              <option value="adguard-doq">AdGuard DoQ (quic://dns.adguard.com:784)</option>
              <option value="custom">Custom DoH / DoT / DoQ / IP</option>
            </select>
          </div>
          <div id="customDnsFields">
            <div class="form-group">
              <label class="form-label" for="customDnsInput">DNS Server URL / IP</label>
              <input type="text" id="customDnsInput" class="modern-input" value="https://my.ublockdns.com/b6xylfcw" placeholder="https://... or tls://... or quic://..." autocomplete="off" spellcheck="false" />
              <div id="customDnsFeedback" class="dns-feedback hidden"></div>
            </div>
            <div class="form-group">
              <label class="form-label" for="proxyDnsInput">Proxy Server DNS (Bootstrap)</label>
              <input type="text" id="proxyDnsInput" class="modern-input" value="1.1.1.1, 8.8.8.8" placeholder="1.1.1.1, 8.8.8.8" autocomplete="off" spellcheck="false" />
              <small class="setting-hint">Resolves proxy server domain names without chicken-and-egg lockups</small>
              <div id="proxyDnsFeedback" class="dns-feedback hidden"></div>
            </div>
            <div class="form-group">
              <label class="form-label" for="bootstrapPresetSelect">Bootstrap Nameserver</label>
              <select id="bootstrapPresetSelect" class="modern-select" style="margin-bottom: 0.45rem;">
                <option value="plain-ip" selected>Cloudflare Plain IP (1.1.1.1, 1.0.0.1 — Recommended)</option>
                <option value="iran-ip">Iranian Direct IP (Shecan / 403)</option>
                <option value="doh-ip">Encrypted DoH IP (https://1.1.1.1/dns-query)</option>
                <option value="dot-ip">Encrypted DoT IP (tls://1.1.1.1, tls://8.8.8.8)</option>
                <option value="custom">Custom (IP / DoH-IP / DoT-IP)</option>
              </select>
              <input type="text" id="bootstrapInput" class="modern-input" value="1.1.1.1, 1.0.0.1" placeholder="1.1.1.1, 1.0.0.1" autocomplete="off" spellcheck="false" />
              <div id="bootstrapFeedback" class="dns-feedback hidden"></div>
            </div>
            <div class="form-group">
              <label class="form-label" for="directDnsInput">Direct DNS (Iran / LAN)</label>
              <input type="text" id="directDnsInput" class="modern-input" value="system" placeholder="system" autocomplete="off" spellcheck="false" />
              <div id="directDnsFeedback" class="dns-feedback hidden"></div>
            </div>
          </div>
        </div>

        <div class="settings-card">
          <div class="bypass-header">
            <span class="form-label" style="margin: 0;">Custom Bypass Rules (DIRECT)</span>
            <div style="display:flex; align-items:center; gap:0.45rem;">
              <span class="badge" id="bypassBadge">0 active</span>
              <button type="button" id="addBypassBtn" class="icon-btn add" title="Add IP, Domain, or URL">+</button>
            </div>
          </div>
          <small class="hint" style="margin-bottom: 0.6rem;">Add IPs, CIDRs, domains, wildcards, or URLs to route DIRECT.</small>
          <div id="bypassList" class="bypass-list"></div>
        </div>
      </div>
    </div>
  </div>
  <div id="toast" class="toast">Copied!</div>

  <script>
    (function() {
      var WORKER_ORIGIN = ${JSON.stringify(origin)};
      var STORAGE_KEY = 'clashWorkerBuilderPrefs';

      function el(id) { return document.getElementById(id); }
      function showToast(msg) {
        var t = el('toast');
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(function() { t.classList.remove('show'); }, 2200);
      }

      // Theme
      try {
        var savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
      } catch (e) {}
      el('themeToggleBtn').addEventListener('click', function() {
        var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', cur);
        try { localStorage.setItem('theme', cur); } catch (e) {}
      });

      // Bypass validation (matches worker backend)
      function isValidIpv4(ip) {
        var parts = ip.split('.');
        return parts.length === 4 && parts.every(function(p) { return /^\\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255; });
      }
      function isValidIpv6(ip) {
        if (ip.indexOf(':') === -1 || /[^0-9a-fA-F:]/.test(ip)) return false;
        var dc = (ip.match(/::/g) || []).length;
        if (dc > 1) return false;
        var g = ip.split(':').filter(Boolean);
        if (dc === 0 && g.length !== 8) return false;
        if (dc === 1 && g.length > 7) return false;
        return g.every(function(x) { return /^[0-9a-fA-F]{1,4}$/.test(x); });
      }
      function isValidHost(h) {
        if (!h || h.length > 253 || h.indexOf('.') === -1) return false;
        var labels = h.split('.');
        for (var i = 0; i < labels.length; i++) {
          var l = labels[i];
          if (!l || l.length > 63 || !/^[a-z0-9-]+$/i.test(l) || l.charAt(0) === '-' || l.charAt(l.length - 1) === '-') return false;
        }
        var tld = labels[labels.length - 1];
        return /^[a-z0-9]{2,}$/i.test(tld) && !/^\\d+$/.test(tld);
      }
      function validateBypass(raw) {
        var s = (raw || '').trim();
        if (!s) return { empty: true };
        if (/[\\s,]/.test(s)) return { error: 'One entry per box (no spaces or commas)' };
        if (/^https?:\\/\\//i.test(s)) {
          try {
            var u = new URL(s);
            var h = u.hostname.replace(/\\.$/, '').toLowerCase();
            if (isValidIpv4(h)) return { valid: s, badge: 'IPv4' };
            if (isValidHost(h)) return { valid: s, badge: 'URL->Domain' };
            return { error: 'Invalid hostname in URL' };
          } catch (e) { return { error: 'Invalid URL' }; }
        }
        if (/^\\d{1,3}(\\.\\d{1,3}){3}(\\/\\d{1,2})?$/.test(s)) {
          var p = s.split('/');
          if (!isValidIpv4(p[0])) return { error: 'Invalid IPv4 (0-255)' };
          if (p[1] !== undefined && (Number(p[1]) < 0 || Number(p[1]) > 32)) return { error: 'Invalid CIDR (0-32)' };
          return { valid: s, badge: p[1] !== undefined ? 'CIDR' : 'IPv4' };
        }
        if (s.indexOf(':') !== -1) {
          var p6 = s.split('/');
          if (!isValidIpv6(p6[0])) return { error: 'Invalid IPv6' };
          if (p6[1] !== undefined && (!/^\\d{1,3}$/.test(p6[1]) || Number(p6[1]) < 0 || Number(p6[1]) > 128)) return { error: 'Invalid IPv6 CIDR (0-128)' };
          return { valid: s, badge: 'IPv6' };
        }
        if (s.charAt(0) === '=') {
          var eh = s.slice(1).replace(/\\.$/, '').toLowerCase();
          return isValidHost(eh) ? { valid: s, badge: 'Exact' } : { error: 'Invalid exact domain' };
        }
        if (s.indexOf('*') !== -1 || s.indexOf('?') !== -1) {
          var wc = s.replace(/\\.$/, '').toLowerCase();
          return (wc.indexOf('.') !== -1 && !/[^a-z0-9.*?_-]/.test(wc)) ? { valid: s, badge: 'Wildcard' } : { error: 'Invalid wildcard' };
        }
        var ch = s.replace(/^\\+\\./, '').replace(/\\.$/, '').toLowerCase();
        return isValidHost(ch) ? { valid: s, badge: 'Domain' } : { error: 'Invalid IP, CIDR, domain, or URL' };
      }

      var bypassList = el('bypassList');
      function getValidBypassEntries() {
        var inputs = bypassList.querySelectorAll('.b-inp');
        var list = [];
        for (var i = 0; i < inputs.length; i++) {
          var res = validateBypass(inputs[i].value);
          if (res.valid) list.push(res.valid);
        }
        return list;
      }
      function getRawBypassValues() {
        var inputs = bypassList.querySelectorAll('.b-inp');
        var list = [];
        for (var i = 0; i < inputs.length; i++) list.push(inputs[i].value);
        return list;
      }

      function addBypassRow(val, shouldFocus) {
        var row = document.createElement('div');
        row.className = 'bypass-row';
        row.innerHTML =
          '<div class="bypass-row-main">' +
            '<input type="text" class="modern-input b-inp" placeholder="e.g. 1.2.3.4, 10.20.0.0/16, https://site.com, *.ir" autocomplete="off" spellcheck="false" />' +
            '<span class="pill">Empty</span>' +
            '<button type="button" class="icon-btn rem" title="Remove">−</button>' +
          '</div>' +
          '<span class="err-msg hidden"></span>';
        var inp = row.querySelector('.b-inp');
        var pill = row.querySelector('.pill');
        var err = row.querySelector('.err-msg');
        var rem = row.querySelector('.rem');
        inp.value = val || '';

        function refreshRow() {
          var r = validateBypass(inp.value);
          inp.classList.remove('is-invalid');
          pill.classList.remove('valid', 'invalid');
          if (r.empty) {
            pill.textContent = 'Empty';
            err.classList.add('hidden');
          } else if (r.error) {
            inp.classList.add('is-invalid');
            pill.classList.add('invalid');
            pill.textContent = 'Invalid';
            err.textContent = r.error;
            err.classList.remove('hidden');
          } else {
            pill.classList.add('valid');
            pill.textContent = r.badge;
            err.classList.add('hidden');
          }
          el('bypassBadge').textContent = getValidBypassEntries().length + ' active';
          buildFinalUrl();
          savePrefs();
        }

        inp.addEventListener('input', refreshRow);
        rem.addEventListener('click', function() {
          if (bypassList.querySelectorAll('.bypass-row').length > 1) {
            row.remove();
            el('bypassBadge').textContent = getValidBypassEntries().length + ' active';
            buildFinalUrl();
            savePrefs();
          } else {
            inp.value = '';
            refreshRow();
          }
        });
        bypassList.appendChild(row);
        refreshRow();
        if (shouldFocus) inp.focus();
      }

      var DNS_PROVIDER_URLS = {
        nextdns: 'https://my.ublockdns.com/b6xylfcw',
        controld: 'https://freedns.controld.com/x-hagezi-ultimate',
        cloudflare: 'https://1.1.1.1/dns-query',
        'cloudflare-dot': 'tls://1.1.1.1',
        quad9: 'https://dns.quad9.net/dns-query',
        google: 'https://dns.google/dns-query',
        adguard: 'https://dns.adguard-dns.com/dns-query',
        'adguard-doq': 'quic://dns.adguard.com:784'
      };
      var BOOTSTRAP_PRESETS = {
        'doh-ip': 'https://1.1.1.1/dns-query, https://8.8.8.8/dns-query',
        'dot-ip': 'tls://1.1.1.1, tls://8.8.8.8',
        'iran-ip': '178.22.122.100, 185.51.200.2',
        'plain-ip': '1.1.1.1, 1.0.0.1'
      };

      function updateDnsModeHint(val) {
        var hint = el('dnsModeHint');
        if (!hint) return;
        if (val === 'fake-ip') {
          hint.textContent = 'Fake-IP responds in 0ms; domain is resolved by remote server matching its country (100% leak-proof).';
        } else if (val === 'redir-host-proxy') {
          hint.textContent = 'All international DNS queries are routed encrypted through the PROXY tunnel with #PROXY tag.';
        } else {
          hint.textContent = 'Real IP resolution using encrypted local DoH/DoT upstream.';
        }
      }

      function syncBootstrapPresetFromInput() {
        var sel = el('bootstrapPresetSelect');
        var inp = el('bootstrapInput');
        if (!sel || !inp) return;
        var norm = inp.value.split(/[,\\n]+/).map(function(s) { return s.trim(); }).filter(Boolean).join(', ');
        var matchedKey = null;
        Object.keys(BOOTSTRAP_PRESETS).forEach(function(k) {
          if (BOOTSTRAP_PRESETS[k] === norm) matchedKey = k;
        });
        sel.value = matchedKey || 'custom';
      }

      function validateDnsField(fieldType, rawValue, dnsMode) {
        var entries = String(rawValue || '').split(/[,\\n]+/).map(function(s) { return s.trim(); }).filter(Boolean);
        var isValidIpv4 = function(str) {
          var parts = str.split('.');
          return parts.length === 4 && parts.every(function(p) { return /^\\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255; });
        };
        var isFakeIpRange = function(ip) {
          if (!isValidIpv4(ip)) return false;
          var parts = ip.split('.').map(Number);
          return parts[0] === 198 && (parts[1] === 18 || parts[1] === 19);
        };
        var isValidIpOrPort = function(str) {
          if (isValidIpv4(str)) return { ok: true, ip: str };
          var v4p = str.match(/^(\\d{1,3}(?:\\.\\d{1,3}){3}):(\\d{1,5})$/);
          if (v4p && isValidIpv4(v4p[1]) && Number(v4p[2]) >= 1 && Number(v4p[2]) <= 65535) return { ok: true, ip: v4p[1] };
          if (/^\\[[0-9a-fA-F:]+\\](?::\\d{1,5})?$/.test(str) || (/^[0-9a-fA-F:]+$/.test(str) && str.indexOf(':') !== -1)) {
            return { ok: true, ip: str.replace(/^\\[|\\](?::\\d+)?$/g, '') };
          }
          return { ok: false };
        };
        var parseDnsUrl = function(entry) {
          var core = entry.split('#')[0].trim();
          var m = core.match(/^(https?|tls|quic|udp|tcp|dhcp|rcode):\\/\\/(.+)$/i);
          if (!m) return null;
          var proto = m[1].toLowerCase();
          if (proto === 'dhcp' || proto === 'rcode') return { proto: proto, host: m[2], isIp: false };
          try {
            var u = new URL(core);
            var host = u.hostname.replace(/^\\[|\\]$/g, '');
            var isIp = isValidIpv4(host) || (host.indexOf(':') !== -1 && /^[0-9a-fA-F:]+$/.test(host));
            return { proto: proto, host: host, isIp: isIp };
          } catch (e) { return null; }
        };
        var SAFE_BOOT = '1.1.1.1, 1.0.0.1';

        if (fieldType === 'bootstrap') {
          if (!entries.length) return { status: 'error', message: 'Bootstrap Nameserver cannot be empty.', quickFix: SAFE_BOOT };
          for (var i = 0; i < entries.length; i++) {
            var e = entries[i];
            if (e.indexOf('#') !== -1) return { status: 'error', message: 'Bootstrap Nameserver cannot contain #PROXY or tags.', quickFix: SAFE_BOOT };
            if (/^(system|dhcp:\\/\\/system)$/i.test(e)) return { status: 'error', message: 'default-nameserver cannot be "system" — Mihomo requires an IP or IP-based DoH/DoT.', quickFix: SAFE_BOOT };
            var u = parseDnsUrl(e);
            if (u) {
              if (u.proto === 'dhcp' || u.proto === 'rcode' || !u.isIp) return { status: 'error', message: 'Bootstrap cannot use a domain name. Use IP or IP-based DoH/DoT.', quickFix: SAFE_BOOT };
              if (isFakeIpRange(u.host)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: SAFE_BOOT };
              continue;
            }
            var ipr = isValidIpOrPort(e);
            if (ipr.ok) {
              if (isFakeIpRange(ipr.ip)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: SAFE_BOOT };
              continue;
            }
            return { status: 'error', message: 'Invalid Bootstrap entry "' + e + '". Use IP (1.1.1.1) or IP-based DoH/DoT.', quickFix: SAFE_BOOT };
          }
          return { status: 'valid', message: '' };
        }
        if (fieldType === 'proxyServer') {
          if (!entries.length) return { status: 'valid', message: '' };
          for (var j = 0; j < entries.length; j++) {
            var ent = entries[j];
            if (/#proxy\\b/i.test(ent)) return { status: 'error', message: 'Proxy Server DNS must not contain #PROXY.', quickFix: '1.1.1.1, 8.8.8.8' };
            if (/^(system|dhcp:\\/\\/system)$/i.test(ent)) return { status: 'error', message: 'proxy-server-nameserver cannot be "system" — causes DNS fallback to system/leak in Clash.', quickFix: '1.1.1.1, 8.8.8.8' };
            var pu = parseDnsUrl(ent);
            if (pu) {
              if (pu.isIp && isFakeIpRange(pu.host)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: '1.1.1.1, 8.8.8.8' };
              continue;
            }
            var ir = isValidIpOrPort(ent);
            if (ir.ok) {
              if (isFakeIpRange(ir.ip)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: '1.1.1.1, 8.8.8.8' };
              continue;
            }
            return { status: 'error', message: 'Invalid Proxy Server DNS "' + ent + '". Use an IP (1.1.1.1, 8.8.8.8) or DoH/DoT URL.', quickFix: '1.1.1.1, 8.8.8.8' };
          }
          return { status: 'valid', message: '' };
        }
        if (fieldType === 'direct') {
          if (!entries.length) return { status: 'valid', message: '' };
          for (var dj = 0; dj < entries.length; dj++) {
            var dent = entries[dj];
            if (/#proxy\\b/i.test(dent)) return { status: 'error', message: 'Direct DNS must not contain #PROXY.', quickFix: 'system' };
            if (/^system$/i.test(dent)) continue;
            var dpu = parseDnsUrl(dent);
            if (dpu) {
              if (dpu.isIp && isFakeIpRange(dpu.host)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'system' };
              continue;
            }
            var dir = isValidIpOrPort(dent);
            if (dir.ok) {
              if (isFakeIpRange(dir.ip)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'system' };
              continue;
            }
            return { status: 'error', message: 'Invalid Direct DNS "' + dent + '". Use "system", an IP, or a DoH/DoT URL.', quickFix: 'system' };
          }
          return { status: 'valid', message: '' };
        }
        if (fieldType === 'main') {
          if (!entries.length) return { status: 'error', message: 'DNS Server URL / IP cannot be empty.', quickFix: 'https://my.ublockdns.com/b6xylfcw' };
          for (var k = 0; k < entries.length; k++) {
            var me = entries[k];
            if (/^system$/i.test(me)) {
              if (dnsMode === 'redir-host-proxy') return { status: 'error', message: '"system" cannot be used with #PROXY mode.', quickFix: 'https://1.1.1.1/dns-query' };
              continue;
            }
            var mu = parseDnsUrl(me);
            if (mu) {
              if (mu.isIp && isFakeIpRange(mu.host)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'https://1.1.1.1/dns-query' };
              continue;
            }
            var mir = isValidIpOrPort(me);
            if (mir.ok) {
              if (isFakeIpRange(mir.ip)) return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'https://1.1.1.1/dns-query' };
              continue;
            }
            var sugg = /^[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}/.test(me) ? 'https://' + me : 'https://my.ublockdns.com/b6xylfcw';
            return { status: 'error', message: 'Invalid DNS "' + me + '". Include protocol (https://, tls://, quic://) or valid IP.', quickFix: sugg };
          }
          return { status: 'valid', message: '' };
        }
        return { status: 'valid', message: '' };
      }

      function renderDnsFeedback(inp, fb, res) {
        if (!inp || !fb) return;
        inp.classList.remove('is-valid', 'is-warning', 'is-invalid');
        fb.classList.remove('error', 'warning');
        fb.innerHTML = '';
        if (res.status === 'valid') {
          if (inp.value.trim()) inp.classList.add('is-valid');
          fb.classList.add('hidden');
          return;
        }
        inp.classList.add(res.status === 'error' ? 'is-invalid' : 'is-warning');
        fb.classList.add(res.status === 'error' ? 'error' : 'warning');
        fb.classList.remove('hidden');
        var sp = document.createElement('span');
        sp.textContent = res.message;
        fb.appendChild(sp);
        if (res.quickFix) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dns-quick-fix';
          btn.textContent = 'Fix';
          btn.addEventListener('click', function() {
            inp.value = res.quickFix;
            if (inp.id === 'bootstrapInput') syncBootstrapPresetFromInput();
            savePrefs();
            buildFinalUrl();
          });
          fb.appendChild(btn);
        }
      }

      function validateAllDnsInputsUI() {
        var dnsMode = el('dnsMode').value;
        var list = [
          { id: 'customDnsInput', fb: 'customDnsFeedback', type: 'main' },
          { id: 'proxyDnsInput', fb: 'proxyDnsFeedback', type: 'proxyServer' },
          { id: 'bootstrapInput', fb: 'bootstrapFeedback', type: 'bootstrap' },
          { id: 'directDnsInput', fb: 'directDnsFeedback', type: 'direct' }
        ];
        var hasErr = false;
        list.forEach(function(item) {
          var inp = el(item.id);
          var fb = el(item.fb);
          var res = validateDnsField(item.type, inp ? inp.value : '', dnsMode);
          renderDnsFeedback(inp, fb, res);
          if (res.status === 'error') hasErr = true;
        });
        return !hasErr;
      }

      function savePrefs() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            subUrl: el('subUrlInput').value,
            uaPreset: el('uaPreset').value,
            customUa: el('customUaInput').value,
            secretKey: el('secretKeyInput').value,
            iran: el('enableIranBypass').checked,
            auto: el('enableAutoGroup').checked,
            dnsMode: el('dnsMode').value,
            dnsProvider: el('dnsProvider').value,
            customDns: el('customDnsInput').value,
            proxyDns: el('proxyDnsInput').value,
            bootstrapPreset: el('bootstrapPresetSelect').value,
            bootstrap: el('bootstrapInput').value,
            directDns: el('directDnsInput').value,
            bypass: getRawBypassValues()
          }));
        } catch (e) {}
      }

      function syncCustomDnsVisibility() {
        var isCustomUa = el('uaPreset').value === 'custom';
        el('customUaGroup').classList.toggle('hidden', !isCustomUa);
      }

      function buildFinalUrl() {
        var dnsValid = validateAllDnsInputsUI();
        var subUrl = el('subUrlInput').value.trim();
        var outEl = el('generatedUrlOutput');
        var copyBtn = el('copyUrlBtn');
        var openBtn = el('openClashBtn');
        var prevBtn = el('previewYamlBtn');

        if (!dnsValid || !subUrl || !/^https?:\\/\\//i.test(subUrl)) {
          outEl.value = '';
          copyBtn.classList.add('disabled');
          openBtn.classList.add('disabled');
          prevBtn.classList.add('disabled');
          openBtn.href = '#';
          prevBtn.href = '#';
          return;
        }

        var params = new URLSearchParams();
        params.set('url', subUrl);

        var dnsProv = el('dnsProvider').value;
        var cDns = el('customDnsInput').value.trim();
        if (dnsProv === 'custom' && cDns) {
          params.set('dns', cDns);
        } else {
          params.set('dns', dnsProv);
        }

        var pDns = el('proxyDnsInput').value.trim();
        if (pDns) params.set('proxyDns', pDns);

        var bDns = el('bootstrapInput').value.trim();
        if (bDns) params.set('bootstrap', bDns);

        var dDns = el('directDnsInput').value.trim();
        if (dDns && dDns !== 'system') params.set('directDns', dDns);

        params.set('dnsMode', el('dnsMode').value);
        params.set('iran', el('enableIranBypass').checked ? '1' : '0');
        params.set('auto', el('enableAutoGroup').checked ? '1' : '0');

        var bypassItems = getValidBypassEntries();
        if (bypassItems.length) {
          params.set('bypass', bypassItems.join(','));
        }

        var uaPreset = el('uaPreset').value;
        var resolvedUa = uaPreset === 'custom' ? el('customUaInput').value.trim() : uaPreset;
        if (resolvedUa && resolvedUa !== 'v2rayNG/1.8.29') {
          params.set('ua', resolvedUa);
        }

        var key = el('secretKeyInput').value.trim();
        if (key) params.set('key', key);

        var finalUrl = WORKER_ORIGIN + '/?' + params.toString();
        outEl.value = finalUrl;
        copyBtn.classList.remove('disabled');
        openBtn.classList.remove('disabled');
        prevBtn.classList.remove('disabled');
        openBtn.href = 'clash://install-config?url=' + encodeURIComponent(finalUrl);
        prevBtn.href = finalUrl;
      }

      // Restore prefs
      var initialBypass = [''];
      try {
        var rawPrefs = localStorage.getItem(STORAGE_KEY);
        if (rawPrefs) {
          var p = JSON.parse(rawPrefs);
          if (p.subUrl) el('subUrlInput').value = p.subUrl;
          if (p.uaPreset) el('uaPreset').value = p.uaPreset;
          if (p.customUa) el('customUaInput').value = p.customUa;
          if (p.secretKey) el('secretKeyInput').value = p.secretKey;
          if (typeof p.iran === 'boolean') el('enableIranBypass').checked = p.iran;
          if (typeof p.auto === 'boolean') el('enableAutoGroup').checked = p.auto;
          if (p.dnsMode) { el('dnsMode').value = p.dnsMode; updateDnsModeHint(p.dnsMode); }
          if (p.dnsProvider) el('dnsProvider').value = p.dnsProvider;
          if (p.customDns) el('customDnsInput').value = p.customDns;
          if (p.proxyDns) el('proxyDnsInput').value = p.proxyDns;
          if (p.bootstrap) el('bootstrapInput').value = p.bootstrap;
          if (p.bootstrapPreset) el('bootstrapPresetSelect').value = p.bootstrapPreset;
          else syncBootstrapPresetFromInput();
          if (p.directDns) el('directDnsInput').value = p.directDns;
          if (Array.isArray(p.bypass) && p.bypass.length) initialBypass = p.bypass;
        }
      } catch (e) {}

      syncCustomDnsVisibility();
      validateAllDnsInputsUI();
      initialBypass.forEach(function(v) { addBypassRow(v, false); });

      el('dnsMode').addEventListener('change', function() {
        updateDnsModeHint(el('dnsMode').value);
        buildFinalUrl();
        savePrefs();
      });

      el('dnsProvider').addEventListener('change', function() {
        var val = el('dnsProvider').value;
        if (DNS_PROVIDER_URLS[val]) {
          el('customDnsInput').value = DNS_PROVIDER_URLS[val];
        }
        if (val === 'controld') {
          el('proxyDnsInput').value = '76.76.2.2, 76.76.10.2';
          el('bootstrapInput').value = '76.76.2.2, 76.76.10.2';
        } else if (val === 'nextdns' || val === 'cloudflare' || val === 'cloudflare-dot') {
          el('proxyDnsInput').value = '1.1.1.1, 8.8.8.8';
          el('bootstrapInput').value = '1.1.1.1, 1.0.0.1';
        }
        syncBootstrapPresetFromInput();
        buildFinalUrl();
        savePrefs();
      });

      el('customDnsInput').addEventListener('input', function() {
        var val = el('customDnsInput').value.trim();
        var matched = null;
        Object.keys(DNS_PROVIDER_URLS).forEach(function(k) {
          if (DNS_PROVIDER_URLS[k] === val) matched = k;
        });
        el('dnsProvider').value = matched || 'custom';
      });

      el('bootstrapPresetSelect').addEventListener('change', function() {
        var val = el('bootstrapPresetSelect').value;
        if (BOOTSTRAP_PRESETS[val]) {
          el('bootstrapInput').value = BOOTSTRAP_PRESETS[val];
        }
        buildFinalUrl();
        savePrefs();
      });

      el('bootstrapInput').addEventListener('input', function() {
        syncBootstrapPresetFromInput();
      });

      el('addBypassBtn').addEventListener('click', function() { addBypassRow('', true); savePrefs(); });
      ['subUrlInput', 'customUaInput', 'secretKeyInput', 'customDnsInput', 'proxyDnsInput', 'bootstrapInput', 'directDnsInput'].forEach(function(id) {
        el(id).addEventListener('input', function() { buildFinalUrl(); savePrefs(); });
      });
      ['uaPreset', 'enableIranBypass', 'enableAutoGroup'].forEach(function(id) {
        el(id).addEventListener('change', function() { syncCustomDnsVisibility(); buildFinalUrl(); savePrefs(); });
      });

      el('copyUrlBtn').addEventListener('click', function() {
        var txt = el('generatedUrlOutput').value;
        if (!txt) return;
        navigator.clipboard.writeText(txt).then(function() {
          showToast('Subscription URL copied!');
        }).catch(function() {
          el('generatedUrlOutput').select();
          document.execCommand('copy');
          showToast('Subscription URL copied!');
        });
      });

      buildFinalUrl();
    })();
  </script>
</body>
</html>`;
}

// --- Cloudflare Worker Entrypoint ---

export default {
  async fetch(request, env) {
    const reqUrl = new URL(request.url);
    const params = reqUrl.searchParams;

    const targetSubUrl = (params.get('url') || (env && env.SUB_URL) || '').trim();
    if (!targetSubUrl) {
      return new Response(renderBuilderHtml(reqUrl.origin), {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' }
      });
    }

    // Optional private access protection via Cloudflare Worker Environment Secret (SECRET_KEY)
    if (env && env.SECRET_KEY) {
      const providedKey = params.get('key') || '';
      if (providedKey !== env.SECRET_KEY) {
        return new Response('Unauthorized: Invalid or missing ?key= parameter.', { status: 401 });
      }
    }

    let parsedTarget;
    try {
      parsedTarget = new URL(targetSubUrl);
      if (!['http:', 'https:'].includes(parsedTarget.protocol)) {
        return new Response('Invalid subscription URL protocol (only http/https allowed).', { status: 400 });
      }
    } catch (e) {
      return new Response('Invalid ?url= parameter.', { status: 400 });
    }

    const upstreamUa = params.get('ua') || DEFAULT_USER_AGENT;
    let upstreamRes;
    try {
      upstreamRes = await fetch(parsedTarget.toString(), {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent': upstreamUa,
          'Accept': '*/*'
        }
      });
    } catch (err) {
      return new Response(`Upstream fetch failed: ${err.message}`, { status: 502 });
    }

    if (!upstreamRes.ok) {
      return new Response(`Upstream subscription returned HTTP ${upstreamRes.status}`, { status: 502 });
    }

    const rawBody = await upstreamRes.text();
    const decodedText = maybeDecodeSubscriptionBody(rawBody);
    const rawProxies = parseUniversalConfigs(decodedText);

    if (!rawProxies.length) {
      return new Response('No valid proxy nodes found in upstream subscription.', { status: 422 });
    }

    // Collision-proof proxy name deduplication (guards reserved Clash keywords & pre-numbered names)
    const RESERVED_CLASH_NAMES = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'COMPATIBLE', 'PROXY', 'AUTO']);
    const usedNames = new Set();
    const nameCountMap = {};
    const proxies = rawProxies.map(p => {
      let baseName = (p.name || `${p.type.toUpperCase()} ${p.server}:${p.port}`).trim();
      if (RESERVED_CLASH_NAMES.has(baseName.toUpperCase())) {
        baseName = `${baseName} Node`;
      }
      let candidate = baseName;
      if (usedNames.has(candidate.toLowerCase())) {
        let n = (nameCountMap[baseName] || 1) + 1;
        while (usedNames.has(`${baseName} ${n}`.toLowerCase())) {
          n += 1;
        }
        nameCountMap[baseName] = n;
        candidate = `${baseName} ${n}`;
      } else if (!nameCountMap[baseName]) {
        nameCountMap[baseName] = 1;
      }
      usedNames.add(candidate.toLowerCase());
      return { ...p, name: candidate };
    });

    const dnsMode = ['fake-ip', 'redir-host-proxy', 'redir-host-direct'].includes(params.get('dnsMode'))
      ? params.get('dnsMode')
      : 'redir-host-proxy';

    const dnsParam = (params.get('dns') || 'nextdns').trim();
    const preset = DNS_PRESETS[dnsParam.toLowerCase()];
    const mainDns = sanitizeDnsParam(preset ? preset.main : dnsParam, 'main', 'https://my.ublockdns.com/b6xylfcw', dnsMode);
    const proxyServerDns = sanitizeDnsParam(params.get('proxyDns') || (preset ? preset.proxyServer : '1.1.1.1, 8.8.8.8'), 'proxyServer', '1.1.1.1, 8.8.8.8', dnsMode);
    const bootstrapDns = sanitizeDnsParam(params.get('bootstrap') || (preset ? preset.bootstrap : '1.1.1.1, 1.0.0.1'), 'bootstrap', '1.1.1.1, 1.0.0.1', dnsMode);
    const directDns = sanitizeDnsParam(params.get('directDns') || 'system', 'direct', 'system', dnsMode);

    const enableIran = params.get('iran') !== '0';
    const enableAuto = params.get('auto') !== '0';
    const bypassRaw = params.getAll('bypass').flatMap(v => v.split(',')).map(s => s.trim()).filter(Boolean);

    const yamlOutput = buildClashYaml({
      proxies,
      enableIran,
      enableAuto,
      dnsMode,
      mainDns,
      proxyServerDns,
      bootstrapDns,
      directDns,
      customBypass: bypassRaw
    });

    // Forward subscription quota, expiry, title, and update interval headers to Clash client
    const outHeaders = new Headers({
      'content-type': 'text/yaml; charset=utf-8',
      'cache-control': 'no-store'
    });

    const passthroughHeaders = [
      'subscription-userinfo',
      'profile-update-interval',
      'profile-title',
      'content-disposition',
      'profile-web-page-url'
    ];
    for (const h of passthroughHeaders) {
      const val = upstreamRes.headers.get(h);
      if (val) outHeaders.set(h, val);
    }

    return new Response(yamlOutput, { status: 200, headers: outHeaders });
  }
};
