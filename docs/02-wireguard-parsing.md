# 02. WireGuard & AmneziaWG Parser Specification

This document provides a technical breakdown of the parsing engine implemented in `script.js` (`parseWireGuardConfigs`) and `converter.py` (`parse_wireguard_file`).

---

## 🔍 1. INI Grammar & WireGuard Specification

WireGuard configuration files adhere to a modified INI grammar format consisting of sections, keys, and values. Unlike standard INI parsers which expect a single configuration per file, our engine supports **multi-configuration continuous streams** (e.g., several WireGuard tunnels concatenated within a single file or text block).

### Standard WireGuard Grammar
```ini
# Optional configuration comments or server identifiers
[Interface]
PrivateKey = <Base64 32-byte Private Key>
Address = <IPv4 or IPv6 with CIDR, e.g. 10.0.0.2/32, fd00::2/128>
DNS = <Comma-separated DNS server IPs>
MTU = <Integer byte count, typically 1280 - 1500>

[Peer]
PublicKey = <Base64 32-byte Public Key>
PresharedKey = <Optional Base64 32-byte Key>
Endpoint = <Hostname or IP>:<UDP Port>
AllowedIPs = <Comma-separated IP CIDR blocks>
PersistentKeepalive = <Optional Integer seconds>
```

### AmneziaWG v1.5 Extended Grammar
AmneziaWG introduces proprietary obfuscation parameters into both `[Interface]` and `[Peer]` sections:
```ini
[Interface]
# Standard keys...
Jc = <Junk packet count, e.g. 3>
Jmin = <Minimum junk packet bytes, e.g. 1>
Jmax = <Maximum junk packet bytes, e.g. 3>
S1 = <Init packet padding size, e.g. 0>
S2 = <Response packet padding size, e.g. 0>
H1 = <Handshake initiator header magic, e.g. 1>
H2 = <Handshake responder header magic, e.g. 2>
H3 = <Under-load response header magic, e.g. 3>
H4 = <Transport data header magic, e.g. 4>
I1 = <Special init packet raw hex payload, e.g. <b 0xc7...>>

[Peer]
# Standard keys...
# (Parameters can optionally be defined under Peer as well)
```

---

## ⚙️ 2. The Multi-Config Stream Segmentation Algorithm

When parsing raw input, the parser uses a deterministic finite state machine (FSM):

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> HarvestingComments : Comment Line (# text)
    HarvestingComments --> HarvestingComments : Additional Comment Line
    Idle --> InInterface : [Interface] Header
    HarvestingComments --> InInterface : [Interface] Header
    
    InInterface --> InInterface : Interface Key = Value
    InInterface --> InPeer : [Peer] Header
    InPeer --> InPeer : Peer Key = Value
    
    InPeer --> CommitConfig : Next [Interface] Header OR End-of-Stream
    CommitConfig --> InInterface : Initialize New Config AST
    CommitConfig --> [*] : End-of-Stream
```

### State Machine Transition Logic
```javascript
// Pseudocode representation of stream segmentation
function parseWireGuardConfigs(content) {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const configs = [];
    let currentConfig = null;
    let pendingComments = [];
    let currentSection = null;

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        // 1. Comment Harvesting
        if (line.startsWith('#')) {
            const comment = line.replace(/^#+\s*/, '').trim();
            // Filter out system-generated noise
            if (!/generated|clash|mihomo|iran routing/i.test(comment)) {
                pendingComments.push(comment);
            }
            continue;
        }

        // 2. Section Header Detection
        if (line.startsWith('[') && line.endsWith(']')) {
            const sectionName = line.slice(1, -1).trim().toLowerCase();

            if (sectionName === 'interface') {
                // If an existing valid configuration was being tracked, commit it
                if (currentConfig && currentConfig.interface.privatekey) {
                    configs.push(finalizeConfig(currentConfig));
                }
                // Initialize a fresh configuration entity
                currentConfig = {
                    name: pendingComments.length ? pendingComments.join(' - ') : '',
                    interface: { amneziaOptions: {} },
                    peers: []
                };
                pendingComments = [];
                currentSection = 'interface';
            } else if (sectionName === 'peer') {
                currentConfig.peers.push({ amneziaOptions: {} });
                currentSection = 'peer';
            }
            continue;
        }

        // 3. Key-Value Extraction
        parseKeyValue(line, currentSection, currentConfig);
    }

    // Commit trailing config
    if (currentConfig && currentConfig.interface.privatekey) {
        configs.push(finalizeConfig(currentConfig));
    }
    return configs;
}
```

---

## 🧹 3. Key Normalization & Sanitization Rules

To maintain high resilience against diverse user inputs, multiple normalization passes are executed on each key-value pair:

### 3.1 Inline Comment Stripping
Lines often contain inline remarks:
```ini
Endpoint = 91.148.248.16:51820 # Server location: Riga, Latvia
MTU = 1420 # Required for PPPoE
```
The parser isolates comments by searching for `#` characters outside of quoted strings or special `<b ...>` payload blocks:
```javascript
function stripInlineComment(line) {
    // Retain I1 hex blocks that might contain literal '#' bytes inside
    if (line.includes('<b ') && line.includes('>')) {
        return line.trim();
    }
    const idx = line.indexOf('#');
    return (idx !== -1 ? line.substring(0, idx) : line).trim();
}
```

### 3.2 Case Insensitivity & Obfuscation Parameter Routing
All keys are mapped to lowercase keys for internal consistency. Keys belonging to AmneziaWG v1.0, v1.5, v2, and v3/v3.1 obfuscation are routed to `amneziaOptions` (while `Reserved` is parsed as a 3-byte array or Base64 string):

```javascript
const AMNEZIA_KEYS = ['version', 'jc', 'jmin', 'jmax', 's1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4'];
const AMNEZIA15_KEYS = [
    'i1', 'i2', 'i3', 'i4', 'i5', 'j1', 'j2', 'j3', 'itime',
    'header-protection-key', 'content-padding-addition',
    'rekey-after-time', 'rekey-timeout', 'reject-after-time',
    'keepalive-timeout', 'max-handshake-attempts',
    'random-trailers', 'disable-cookies'
];
```

In addition to `.conf` INI files, `parseWireguardLink` supports `wireguard://secretKey@host:port?publickey=...&presharedkey=...&address=...&mtu=...&dns=...&reserved=...#remarks` URIs.

function parseKeyValue(line, section, config) {
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) return;

    const key = line.substring(0, eqIdx).trim().toLowerCase();
    const val = line.substring(eqIdx + 1).trim();

    if (AMNEZIA_KEYS.has(key)) {
        // Route to amneziaOptions
        if (section === 'interface') {
            config.interface.amneziaOptions[key] = val;
        } else if (section === 'peer') {
            const activePeer = config.peers[config.peers.length - 1];
            activePeer.amneziaOptions[key] = val;
        }
    } else {
        // Standard WireGuard parameter
        if (section === 'interface') {
            config.interface[key] = val;
        } else if (section === 'peer') {
            const activePeer = config.peers[config.peers.length - 1];
            activePeer[key] = val;
        }
    }
}
```

### 3.3 Client IP Address & CIDR Extraction
The standard WireGuard `Address` attribute specifies client IP with a subnet mask (e.g., `100.64.61.144/32`). 
Clash Meta requires pure IP addresses without subnet masks in its `ip:` field:
```javascript
let clientIp = cfg.interface.address || '10.0.0.2';
if (clientIp.includes('/')) {
    clientIp = clientIp.split('/')[0].trim();
}
```

### 3.4 Endpoint Port Separation
WireGuard endpoints are formatted as `host:port`. The parser splits hostnames from port numbers safely, even supporting domain names and standard IPv4 addresses:
```javascript
const [server, portStr] = peer.endpoint.split(':');
const port = parseInt(portStr, 10);
```
