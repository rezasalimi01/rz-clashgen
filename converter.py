#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Universal Proxy Converter to Clash Meta / Mihomo Core
Supports: WireGuard, AmneziaWG, OpenVPN (.ovpn), VLESS, VMess, Trojan, Shadowsocks, Hysteria2, TUIC
Usage:
    python converter.py --input ./configs --output clash_config.yaml --iran-bypass
    python converter.py --input links.txt --output clash_config.yaml
"""

import os
import re
import sys
import json
import base64
import argparse
import ipaddress
from urllib.parse import urlparse, parse_qs, unquote
from typing import List, Dict, Any, Optional, Tuple

if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
if sys.stderr.encoding != 'utf-8':
    try:
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

DEFAULT_I1 = '<b 0xc70000000108ce1bf31eec7d93360000449e227e4596ed7f75c4d35ce31880b4133107c822c6355b51f0d7c1bba96d5c210a48aca01885fed0871cfc37d59137d73b506dc013bb4a13c060ca5b04b7ae215af71e37d6e8ff1db235f9fe0c25cb8b492471054a7c8d0d6077d430d07f6e87a8699287f6e69f54263c7334a8e144a29851429bf2e350e519445172d36953e96085110ce1fb641e5efad42c0feb4711ece959b72cc4d6f3c1e83251adb572b921534f6ac4b10927167f41fe50040a75acef62f45bded67c0b45b9d655ce374589cad6f568b8475b2e8921ff98628f86ff2eb5bcce6f3ddb7dc89e37c5b5e78ddc8d93a58896e530b5f9f1448ab3b7a1d1f24a63bf981634f6183a21af310ffa52e9ddf5521561760288669de01a5f2f1a4f922e68d0592026bbe4329b654d4f5d6ace4f6a23b8560b720a5350691c0037b10acfac9726add44e7d3e880ee6f3b0d6429ff33655c297fee786bb5ac032e48d2062cd45e305e6d8d8b82bfbf0fdbc5ec09943d1ad02b0b5868ac4b24bb10255196be883562c35a713002014016b8cc5224768b3d330016cf8ed9300fe6bf39b4b19b3667cddc6e7c7ebe4437a58862606a2a66bd4184b09ab9d2cd3d3faed4d2ab71dd821422a9540c4c5fa2a9b2e6693d411a22854a8e541ed930796521f03a54254074bc4c5bca152a1723260e7d70a24d49720acc544b41359cfc252385bda7de7d05878ac0ea0343c77715e145160e6562161dfe2024846dfda3ce99068817a2418e66e4f37dea40a21251c8a034f83145071d93baadf050ca0f95dc9ce2338fb082d64fbc8faba905cec66e65c0e1f9b003c32c943381282d4ab09bef9b6813ff3ff5118623d2617867e25f0601df583c3ac51bc6303f79e68d8f8de4b8363ec9c7728b3ec5fcd5274edfca2a42f2727aa223c557afb33f5bea4f64aeb252c0150ed734d4d8eccb257824e8e090f65029a3a042a51e5cc8767408ae07d55da8507e4d009ae72c47ddb138df3cab6cc023df2532f88fb5a4c4bd917fafde0f3134be09231c389c70bc55cb95a779615e8e0a76a2b4d943aabfde0e394c985c0cb0376930f92c5b6998ef49ff4a13652b787503f55c4e3d8eebd6e1bc6db3a6d405d8405bd7a8db7cefc64d16e0d105a468f3d33d29e5744a24c4ac43ce0eb1bf6b559aed520b91108cda2de6e2c4f14bc4f4dc58712580e07d217c8cca1aaf7ac04bab3e7b1008b966f1ed4fba3fd93a0a9d3a27127e7aa587fbcc60d548300146bdc126982a58ff5342fc41a43f83a3d2722a26645bc961894e339b953e78ab395ff2fb854247ad06d446cc2944a1aefb90573115dc198f5c1efbc22bc6d7a74e41e666a643d5f85f57fde81b87ceff95353d22ae8bab11684180dd142642894d8dc34e402f802c2fd4a73508ca99124e428d67437c871dd96e506ffc39c0fc401f666b437adca41fd563cbcfd0fa22fbbf8112979c4e677fb533d981745cceed0fe96da6cc0593c430bbb71bcbf924f70b4547b0bb4d41c94a09a9ef1147935a5c75bb2f721fbd24ea6a9f5c9331187490ffa6d4e34e6bb30c2c54a0344724f01088fb2751a486f425362741664efb287bce66c4a544c96fa8b124d3c6b9eaca170c0b530799a6e878a57f402eb0016cf2689d55c76b2a91285e2273763f3afc5bc9398273f5338a06d>'

IATA_CITIES = {
    'rix': ('Latvia', '🇱🇻'),
    'tia': ('Albania', '🇦🇱'),
    'ams': ('Netherlands', '🇳🇱'),
    'fra': ('Germany', '🇩🇪'),
    'ber': ('Germany', '🇩🇪'),
    'par': ('France', '🇫🇷'),
    'lon': ('United Kingdom', '🇬🇧'),
    'zrh': ('Switzerland', '🇨🇭'),
    'vie': ('Austria', '🇦🇹'),
    'mad': ('Spain', '🇪🇸'),
    'rom': ('Italy', '🇮🇹'),
    'waw': ('Poland', '🇵🇱'),
    'ist': ('Turkey', '🇹🇷'),
    'nyc': ('United States', '🇺🇸'),
    'lax': ('United States', '🇺🇸'),
    'pdx': ('United States', '🇺🇸'),
    'atl': ('United States', '🇺🇸'),
    'ord': ('United States', '🇺🇸'),
    'chicago': ('United States', '🇺🇸'),
    'hel': ('Finland', '🇫🇮'),
    'man': ('United Kingdom', '🇬🇧'),
    'lhr': ('United Kingdom', '🇬🇧'),
    'prg': ('Czechia', '🇨🇿'),
    'osl': ('Norway', '🇳🇴'),
    'arn': ('Sweden', '🇸🇪'),
    'sto': ('Sweden', '🇸🇪'),
    'mxp': ('Italy', '🇮🇹'),
    'mil': ('Italy', '🇮🇹'),
    'sof': ('Bulgaria', '🇧🇬'),
    'sin': ('Singapore', '🇸🇬'),
    'tyo': ('Japan', '🇯🇵'),
    'tokyo': ('Japan', '🇯🇵'),
    'syd': ('Australia', '🇦🇺'),
    'dxb': ('UAE', '🇦🇪')
}

COUNTRY_FLAGS = {
    'US': '🇺🇸', 'GB': '🇬🇧', 'DE': '🇩🇪', 'NL': '🇳🇱', 'FR': '🇫🇷',
    'CA': '🇨🇦', 'JP': '🇯🇵', 'SG': '🇸🇬', 'CH': '🇨🇭', 'SE': '🇸🇪',
    'LV': '🇱🇻', 'AL': '🇦🇱', 'AT': '🇦🇹', 'ES': '🇪🇸', 'IT': '🇮🇹',
    'PL': '🇵🇱', 'TR': '🇹🇷', 'AU': '🇦🇺', 'AE': '🇦🇪', 'FI': '🇫🇮',
    'NO': '🇳🇴', 'DK': '🇩🇰', 'IE': '🇮🇪', 'BE': '🇧🇪', 'RO': '🇷🇴'
}

COUNTRY_NAMES = {
    'US': 'United States', 'GB': 'United Kingdom', 'DE': 'Germany',
    'NL': 'Netherlands', 'FR': 'France', 'CA': 'Canada', 'JP': 'Japan',
    'SG': 'Singapore', 'CH': 'Switzerland', 'SE': 'Sweden', 'LV': 'Latvia',
    'AL': 'Albania', 'AT': 'Austria', 'ES': 'Spain', 'IT': 'Italy',
    'PL': 'Poland', 'TR': 'Turkey', 'AU': 'Australia', 'AE': 'UAE',
    'FI': 'Finland', 'NO': 'Norway', 'DK': 'Denmark', 'IE': 'Ireland',
    'BE': 'Belgium', 'RO': 'Romania'
}

def decode_b64(text: str) -> str:
    try:
        clean = text.replace('-', '+').replace('_', '/')
        pad = len(clean) % 4
        if pad:
            clean += '=' * (4 - pad)
        return base64.b64decode(clean).decode('utf-8', errors='ignore')
    except Exception:
        return ''

def detect_country_and_name(raw_name: str, endpoint: str) -> str:
    clean = re.sub(r'(?i)free#?', '', raw_name or '').strip()
    clean = re.sub(r'\.(conf|ovpn|txt)$', '', clean, flags=re.I).strip()
    clean = re.sub(r'^[#\-=\s]+|[#\-=\s]+$', '', clean).strip()
    clean = re.sub(r'^[0-9]+[\.\)]\s*', '', clean).strip()

    # If flag emoji exists
    if any(0x1F1E6 <= ord(c) <= 0x1F1FF for c in clean):
        return clean

    detected_country = None
    detected_flag = None

    tokens = [t for t in re.split(r'[^a-zA-Z0-9]', clean.lower()) if t]
    for t in tokens:
        if t in IATA_CITIES:
            detected_country, detected_flag = IATA_CITIES[t]
            break
        upper = t.upper()
        if upper in COUNTRY_FLAGS and upper in COUNTRY_NAMES:
            detected_country = COUNTRY_NAMES[upper]
            detected_flag = COUNTRY_FLAGS[upper]
            break

    if not detected_country and endpoint:
        host_tokens = [t for t in re.split(r'[^a-zA-Z0-9]', endpoint.split(':')[0].lower()) if t]
        for t in host_tokens:
            if t in IATA_CITIES:
                detected_country, detected_flag = IATA_CITIES[t]
                break
            upper = t.upper()
            if upper in COUNTRY_FLAGS and upper in COUNTRY_NAMES:
                detected_country = COUNTRY_NAMES[upper]
                detected_flag = COUNTRY_FLAGS[upper]
                break

    if detected_flag and detected_country:
        brand = "Privado " if "privado" in clean.lower() else ""
        return f"{detected_flag} {brand}{detected_country}"

    return clean or "🌐 Proxy Node"

# --- 1. WireGuard Parser ---
def parse_wireguard(content: str) -> List[Dict[str, Any]]:
    lines = content.replace('\r\n', '\n').split('\n')
    configs = []
    current_cfg = None
    pending_comments = []
    current_section = None

    for line in lines:
        trimmed = line.strip()
        if not trimmed:
            continue

        if trimmed.startswith('#'):
            comment = trimmed.lstrip('#').strip()
            if comment and not any(k in comment.lower() for k in ['generated', 'clash', 'mihomo']):
                pending_comments.append(comment)
            continue

        if trimmed.startswith('[') and trimmed.endswith(']'):
            sec = trimmed[1:-1].lower()
            if sec == 'interface':
                if current_cfg and 'privatekey' in current_cfg['interface']:
                    configs.append(current_cfg)
                current_cfg = {
                    'name': pending_comments[-1] if pending_comments else '',
                    'interface': {'amneziaOptions': {}},
                    'peers': []
                }
                pending_comments = []
                current_section = 'interface'
                continue
            elif sec == 'peer':
                if current_cfg:
                    current_cfg['peers'].append({'amneziaOptions': {}})
                    current_section = 'peer'
                continue

        if not current_cfg:
            continue

        if '=' in trimmed:
            key, val = [x.strip() for x in trimmed.split('=', 1)]
            key_lower = key.lower()
            amnezia_keys = [
                'version', 'jc', 'jmin', 'jmax', 's1', 's2', 's3', 's4',
                'h1', 'h2', 'h3', 'h4', 'i1', 'i2', 'i3', 'i4', 'i5',
                'j1', 'j2', 'j3', 'itime', 'header-protection-key',
                'content-padding-addition', 'rekey-after-time', 'rekey-timeout',
                'reject-after-time', 'keepalive-timeout', 'max-handshake-attempts',
                'random-trailers', 'disable-cookies'
            ]
            if current_section == 'interface':
                if key_lower in amnezia_keys:
                    current_cfg['interface']['amneziaOptions'][key_lower] = val
                else:
                    current_cfg['interface'][key_lower] = val
            elif current_section == 'peer' and current_cfg['peers']:
                cur_peer = current_cfg['peers'][-1]
                if key_lower in amnezia_keys:
                    cur_peer['amneziaOptions'][key_lower] = val
                else:
                    cur_peer[key_lower] = val

    if current_cfg and 'privatekey' in current_cfg['interface']:
        configs.append(current_cfg)

    proxies = []
    for idx, cfg in enumerate(configs):
        peer = cfg['peers'][0] if cfg['peers'] else {}
        endpoint = peer.get('endpoint', '127.0.0.1:51820')
        server, port = endpoint.split(':') if ':' in endpoint else (endpoint, '51820')
        raw_addr = cfg['interface'].get('address', '10.0.0.2')
        client_ip = (next((a.strip() for a in str(raw_addr).split(',') if a.strip() and ':' not in a), '10.0.0.2')).split('/')[0].strip()
        raw_dns = cfg['interface'].get('dns', '')
        dns_list = [d.strip() for d in raw_dns.split(',') if d.strip()] if raw_dns else ['1.1.1.1', '1.0.0.1']
        raw_allowed = peer.get('allowedips', '0.0.0.0/0')
        allowed_ips = [a.strip() for a in raw_allowed.split(',') if a.strip()] or ['0.0.0.0/0']

        raw_reserved = peer.get('reserved') or cfg['interface'].get('reserved')
        parsed_reserved = None
        if raw_reserved and str(raw_reserved).strip() != '0,0,0':
            parts = [s.strip() for s in str(raw_reserved).split(',')]
            if len(parts) == 3 and all(p.isdigit() and 0 <= int(p) <= 255 for p in parts):
                parsed_reserved = [int(p) for p in parts]
            else:
                parsed_reserved = raw_reserved

        proxies.append({
            'type': 'wireguard',
            'name': cfg['name'] or f"WireGuard {server}:{port}",
            'server': server.strip(),
            'port': int(port.strip()),
            'ip': client_ip,
            'private_key': cfg['interface'].get('privatekey', ''),
            'public_key': peer.get('publickey', ''),
            'preshared_key': peer.get('presharedkey', None),
            'reserved': parsed_reserved,
            'allowed_ips': allowed_ips,
            'dns': dns_list,
            'mtu': int(cfg['interface'].get('mtu', 1420)),
            'amnezia_options': cfg['interface'].get('amneziaOptions', {})
        })
    return proxies

# --- 2. OpenVPN Parser (aligned with Mihomo transport/openvpn/config.go & adapter/outbound/openvpn.go) ---
MIHOMO_OVPN_AUTH_SET = {'MD5', 'SHA1', 'SHA256', 'SHA384', 'SHA512'}
MIHOMO_OVPN_CIPHER_SET = {
    'AES-128-GCM', 'AES-192-GCM', 'AES-256-GCM',
    'AES-128-CBC', 'AES-192-CBC', 'AES-256-CBC',
    'CHACHA20-POLY1305',
}


def normalize_ovpn_auth(raw_auth: str) -> str:
    if not raw_auth:
        return ''
    norm = str(raw_auth).strip().replace('-', '').upper()
    return norm if norm in MIHOMO_OVPN_AUTH_SET else ''


def normalize_ovpn_cipher(raw_cipher: str) -> str:
    if not raw_cipher:
        return ''
    norm = str(raw_cipher).strip().upper()
    if norm == 'AES-CBC':
        norm = 'AES-128-CBC'
    return norm if norm in MIHOMO_OVPN_CIPHER_SET else ''


def normalize_ovpn_proto(raw_proto: str) -> str:
    p = str(raw_proto or '').strip().lower()
    if not p or p in ('udp', 'udp4'):
        return 'udp'
    if p in ('tcp', 'tcp-client', 'tcp4', 'tcp4-client'):
        return 'tcp'
    return 'tcp' if 'tcp' in p else 'udp'


def parse_openvpn(raw_text: str) -> List[Dict[str, Any]]:
    if not raw_text or not raw_text.strip():
        return []

    raw_lines = raw_text.replace('\r\n', '\n').split('\n')
    chunks: List[str] = []
    curr_lines: List[str] = []
    has_remote = False
    has_ca_or_cert = False
    in_xml_tag: Optional[str] = None

    for line in raw_lines:
        trimmed = line.strip()
        if in_xml_tag:
            curr_lines.append(line)
            if trimmed.lower() == f'</{in_xml_tag}>':
                in_xml_tag = None
            continue
        open_match = re.match(r'^<([a-z0-9-]+)>$', trimmed, re.I)
        if open_match:
            tag = open_match.group(1).lower()
            if tag in ('ca', 'cert'):
                has_ca_or_cert = True
            in_xml_tag = tag
            curr_lines.append(line)
            continue
        is_file_marker = bool(re.match(r'^#\s*===\s*.+?\s*===\s*$', trimmed))
        is_client_start = bool(re.match(r'^client$', trimmed, re.I))
        if has_remote and (is_file_marker or (is_client_start and has_ca_or_cert)):
            moved_header: List[str] = []
            if not is_file_marker:
                while curr_lines:
                    tail = curr_lines[-1].strip()
                    if not tail or tail.startswith('#') or tail.startswith(';'):
                        moved_header.insert(0, curr_lines.pop())
                    else:
                        break
            if any(l.strip() for l in curr_lines):
                chunks.append('\n'.join(curr_lines))
            curr_lines = moved_header + [line]
            has_remote = False
            has_ca_or_cert = False
            continue
        if re.match(r'^remote\s+', trimmed, re.I):
            has_remote = True
        if re.match(r'^ca\s+', trimmed, re.I):
            has_ca_or_cert = True
        curr_lines.append(line)
    if any(l.strip() for l in curr_lines):
        chunks.append('\n'.join(curr_lines))

    configs: List[Dict[str, Any]] = []
    for idx, chunk in enumerate(chunks):
        lines = chunk.replace('\r\n', '\n').split('\n')
        name = ''
        server = ''
        port = 1194
        proto = 'udp'
        dev = ''
        raw_cipher = ''
        data_ciphers: List[str] = []
        data_ciphers_fallback = ''
        auth = ''
        key_direction = ''
        comp_lzo = ''
        ping = None
        ping_restart = None
        tran_window = None
        handshake_timeout = None
        username = ''
        password = ''
        mtu = 1500

        in_tag = None
        tag_buffers: Dict[str, List[str]] = {}
        pending_comments: List[str] = []

        for line in lines:
            trimmed = line.strip()
            if not trimmed:
                continue

            if trimmed.startswith('#') or trimmed.startswith(';'):
                comment = re.sub(r'^[#;]+\s*', '', trimmed).strip()
                comment = re.sub(r'^[#\-=\s]+|[#\-=\s]+$', '', comment).strip()
                if comment and not any(k in comment.lower() for k in ['generated', 'clash', 'mihomo']):
                    pending_comments.append(comment)
                continue

            if trimmed.startswith('[') and trimmed.endswith(']'):
                pending_comments = []
                continue

            tag_open = re.match(r'^<([a-zA-Z0-9_-]+)>', trimmed)
            if tag_open:
                in_tag = tag_open.group(1).lower()
                tag_buffers[in_tag] = []
                if not name and pending_comments:
                    name = pending_comments[-1]
                pending_comments = []
                continue

            tag_close = re.match(r'^</([a-zA-Z0-9_-]+)>', trimmed)
            if tag_close:
                in_tag = None
                continue

            if in_tag:
                tag_buffers[in_tag].append(trimmed)
                continue

            parts = trimmed.split()
            cmd = parts[0].lower()

            if cmd in ('remote', 'client', 'dev', 'proto'):
                if not name and pending_comments:
                    name = pending_comments[-1]
            pending_comments = []

            if cmd == 'remote':
                if not server:
                    if len(parts) > 1:
                        server = parts[1].strip('[]')
                    if len(parts) > 2:
                        port = int(parts[2]) if parts[2].isdigit() else 1194
                    if len(parts) > 3:
                        proto = normalize_ovpn_proto(parts[3])
            elif cmd == 'port' and len(parts) > 1 and parts[1].isdigit():
                port = int(parts[1])
            elif cmd == 'proto' and len(parts) > 1:
                proto = normalize_ovpn_proto(parts[1])
            elif cmd == 'dev' and len(parts) > 1:
                dev = 'tun' if parts[1].lower().startswith('tun') else parts[1].lower()
            elif cmd == 'cipher' and len(parts) > 1:
                raw_cipher = parts[1]
            elif cmd in ('data-ciphers', 'ncp-ciphers') and len(parts) > 1:
                data_ciphers = [c for c in (normalize_ovpn_cipher(x) for x in parts[1].split(':')) if c]
            elif cmd == 'data-ciphers-fallback' and len(parts) > 1:
                data_ciphers_fallback = normalize_ovpn_cipher(parts[1])
            elif cmd == 'auth' and len(parts) > 1:
                auth = normalize_ovpn_auth(parts[1])
            elif cmd == 'key-direction' and len(parts) > 1 and parts[1] in ('0', '1'):
                key_direction = parts[1]
            elif cmd == 'tls-auth' and len(parts) > 2 and parts[2] in ('0', '1'):
                key_direction = parts[2]
            elif cmd == 'comp-lzo':
                arg = parts[1].lower() if len(parts) > 1 else 'yes'
                comp_lzo = '' if arg == 'no' else 'yes'
            elif cmd == 'compress' and len(parts) > 1 and parts[1].lower().startswith('lzo'):
                comp_lzo = 'yes'
            elif cmd == 'tun-mtu' and len(parts) > 1 and parts[1].isdigit():
                mtu = int(parts[1])
            elif cmd == 'ping' and len(parts) > 1 and parts[1].isdigit() and int(parts[1]) > 0:
                ping = int(parts[1])
            elif cmd == 'ping-restart' and len(parts) > 1 and parts[1].isdigit() and int(parts[1]) > 0:
                ping_restart = int(parts[1])
            elif cmd == 'keepalive' and len(parts) > 2:
                if parts[1].isdigit() and int(parts[1]) > 0:
                    ping = int(parts[1])
                if parts[2].isdigit() and int(parts[2]) > 0:
                    ping_restart = int(parts[2])
            elif cmd == 'hand-window' and len(parts) > 1 and parts[1].isdigit():
                handshake_timeout = int(parts[1])
            elif cmd == 'tran-window' and len(parts) > 1 and parts[1].isdigit():
                tran_window = int(parts[1])

        if 'auth-user-pass' in tag_buffers:
            up = [l for l in tag_buffers['auth-user-pass'] if l]
            if len(up) >= 1:
                username = up[0]
            if len(up) >= 2:
                password = up[1]

        if not server:
            continue

        cipher = normalize_ovpn_cipher(raw_cipher)
        if not cipher and raw_cipher and data_ciphers:
            cipher = data_ciphers[0]

        tls_auth = '\n'.join(tag_buffers['tls-auth']) if 'tls-auth' in tag_buffers else None
        tls_crypt = '\n'.join(tag_buffers['tls-crypt']) if 'tls-crypt' in tag_buffers else None
        tls_crypt_v2 = '\n'.join(tag_buffers['tls-crypt-v2']) if 'tls-crypt-v2' in tag_buffers else None
        if tls_crypt_v2:
            tls_crypt = None
            tls_auth = None
            key_direction = ''
        elif tls_crypt:
            tls_auth = None
            key_direction = ''

        configs.append({
            'type': 'openvpn',
            'name': name or f"OpenVPN {idx + 1}",
            'server': server,
            'port': port,
            'proto': proto,
            'dev': dev if (dev and dev != 'tun') else None,
            'cipher': cipher or None,
            'data_ciphers': data_ciphers or None,
            'data_ciphers_fallback': data_ciphers_fallback or None,
            'auth': auth or None,
            'key_direction': key_direction or None,
            'comp_lzo': comp_lzo or None,
            'ping': ping,
            'ping_restart': ping_restart,
            'tran_window': tran_window,
            'handshake_timeout': handshake_timeout,
            'mtu': mtu,
            'username': username or None,
            'password': password or None,
            'ca': '\n'.join(tag_buffers['ca']) if 'ca' in tag_buffers else None,
            'cert': '\n'.join(tag_buffers['cert']) if 'cert' in tag_buffers else None,
            'key': '\n'.join(tag_buffers['key']) if 'key' in tag_buffers else None,
            'tls_auth': tls_auth,
            'tls_crypt': tls_crypt,
            'tls_crypt_v2': tls_crypt_v2,
        })

    return configs

# --- 3. VLESS Parser ---
# --- Shared XHTTP Extra / XMUX / DownloadSettings Helpers ---

def _extract_reuse_settings(xmux: Any) -> Optional[Dict[str, Any]]:
    if not isinstance(xmux, dict):
        return None
    mapped: Dict[str, Any] = {}
    key_map = [
        ('max-concurrency', ('maxConcurrency', 'max_concurrency', 'max-concurrency')),
        ('max-connections', ('maxConnections', 'max_connections', 'max-connections')),
        ('c-max-reuse-times', ('cMaxReuseTimes', 'c_max_reuse_times', 'c-max-reuse-times')),
        ('h-max-request-times', ('hMaxRequestTimes', 'h_max_request_times', 'h-max-request-times')),
        ('h-max-reusable-secs', ('hMaxReusableSecs', 'h_max_reusable_secs', 'h-max-reusable-secs')),
        ('h-keep-alive-period', ('hKeepAlivePeriod', 'h_keep_alive_period', 'h-keep-alive-period')),
    ]
    for yaml_key, aliases in key_map:
        for alias in aliases:
            val = xmux.get(alias)
            if val is not None and val != '':
                mapped[yaml_key] = val
                break
    return mapped or None


def _extract_download_settings(ds_raw: Any) -> Optional[Dict[str, Any]]:
    if not isinstance(ds_raw, dict):
        return None
    xhttp_part = ds_raw.get('xhttpSettings') or ds_raw.get('xHTTPSettings') or ds_raw
    tls_part = ds_raw.get('tlsSettings') or ds_raw
    reality_part = ds_raw.get('realitySettings') or {}
    extra_part = xhttp_part.get('extra') or ds_raw.get('extra') or {}

    ds: Dict[str, Any] = {}
    if xhttp_part.get('path'):
        ds['path'] = xhttp_part['path']
    if xhttp_part.get('host'):
        ds['host'] = xhttp_part['host']
    if isinstance(xhttp_part.get('headers'), dict) and xhttp_part['headers']:
        ds['headers'] = xhttp_part['headers']

    ds_reuse = _extract_reuse_settings(
        extra_part.get('xmux') or extra_part.get('reuseSettings') or extra_part.get('reuse-settings')
        or ds_raw.get('reuseSettings') or ds_raw.get('reuse-settings')
    )
    if ds_reuse:
        ds['reuse_settings'] = ds_reuse

    ds_server = ds_raw.get('address') or ds_raw.get('server')
    if ds_server:
        ds['server'] = ds_server
    if ds_raw.get('port'):
        try:
            ds['port'] = int(ds_raw['port'])
        except (ValueError, TypeError):
            pass

    sec = str(ds_raw.get('security', '')).lower()
    if ds_raw.get('tls') is True or sec in ('tls', 'reality'):
        ds['tls'] = True
        if tls_part.get('alpn'):
            alpn_val = tls_part['alpn']
            ds['alpn'] = alpn_val if isinstance(alpn_val, list) else [a.strip() for a in str(alpn_val).split(',') if a.strip()]
        cfp = tls_part.get('fingerprint') or tls_part.get('clientFingerprint') or tls_part.get('client-fingerprint') or reality_part.get('fingerprint')
        if cfp:
            ds['client_fingerprint'] = cfp
        sni = tls_part.get('serverName') or tls_part.get('servername') or tls_part.get('sni') or reality_part.get('serverName')
        if sni:
            ds['servername'] = sni
        ncv = tls_part.get('verifyPeerCertByName') or tls_part.get('nameCertVerify') or tls_part.get('name-cert-verify')
        if ncv:
            ds['name_cert_verify'] = ncv
        fp = tls_part.get('pinnedPeerCertSha256') or tls_part.get('pinSHA256') or (tls_part.get('fingerprint') if ds_raw.get('tls') is True else '')
        if fp:
            ds['fingerprint'] = fp
        if tls_part.get('allowInsecure') or tls_part.get('skipCertVerify') or tls_part.get('skip-cert-verify'):
            ds['skip_cert_verify'] = True
        if sec == 'reality' or reality_part.get('publicKey'):
            ds['reality_opts'] = {
                'public_key': reality_part.get('publicKey') or reality_part.get('public-key') or '',
                'short_id': reality_part.get('shortId') or reality_part.get('short-id') or ''
            }
            if reality_part.get('spiderX') or reality_part.get('spider-x'):
                ds['reality_opts']['spider_x'] = reality_part.get('spiderX') or reality_part.get('spider-x')
    return ds or None


def _build_xhttp_opts(path: str, host: str, mode: str, x_padding: str, extra_obj: Any, fallback_host: str) -> Dict[str, Any]:
    extra = extra_obj if isinstance(extra_obj, dict) else {}
    opts: Dict[str, Any] = {
        'path': path or '/',
        'host': host or fallback_host
    }
    raw_mode = (mode or extra.get('mode') or '').lower()
    if raw_mode and raw_mode != 'auto':
        opts['mode'] = raw_mode
    if isinstance(extra.get('headers'), dict) and extra['headers']:
        opts['headers'] = extra['headers']
    if 'noGRPCHeader' in extra or 'no-grpc-header' in extra:
        opts['no_grpc_header'] = bool(extra.get('noGRPCHeader') if 'noGRPCHeader' in extra else extra.get('no-grpc-header'))

    pad = x_padding or extra.get('xPaddingBytes') or extra.get('x_padding_bytes') or extra.get('x-padding-bytes') or ''
    if pad:
        opts['x_padding_bytes'] = pad

    str_fields = [
        ('x_padding_obfs_mode', ('xPaddingObfsMode', 'x-padding-obfs-mode'), True),
        ('x_padding_key', ('xPaddingKey', 'x-padding-key'), False),
        ('x_padding_header', ('xPaddingHeader', 'x-padding-header'), False),
        ('x_padding_placement', ('xPaddingPlacement', 'x-padding-placement'), False),
        ('x_padding_method', ('xPaddingMethod', 'x-padding-method'), False),
        ('uplink_http_method', ('uplinkHTTPMethod', 'uplinkHttpMethod', 'uplink-http-method'), False),
        ('session_placement', ('sessionPlacement', 'session-placement'), False),
        ('session_key', ('sessionKey', 'session-key'), False),
        ('seq_placement', ('seqPlacement', 'seq-placement'), False),
        ('seq_key', ('seqKey', 'seq-key'), False),
        ('uplink_data_placement', ('uplinkDataPlacement', 'uplink-data-placement'), False),
        ('uplink_data_key', ('uplinkDataKey', 'uplink-data-key'), False),
    ]
    for prop, aliases, is_bool in str_fields:
        for a in aliases:
            if a in extra and extra[a] != '' and extra[a] is not None:
                opts[prop] = bool(extra[a]) if is_bool else str(extra[a])
                break

    chunk_sz = extra.get('uplinkChunkSize') if extra.get('uplinkChunkSize') is not None else extra.get('uplink-chunk-size')
    if chunk_sz is not None and chunk_sz != '':
        opts['uplink_chunk_size'] = int(chunk_sz)

    min_iv = extra.get('scMinPostsIntervalMs') if extra.get('scMinPostsIntervalMs') is not None else extra.get('sc-min-posts-interval-ms')
    if min_iv is not None and min_iv != '':
        opts['sc_min_posts_interval_ms'] = int(min_iv)

    max_pb = extra.get('scMaxEachPostBytes') if extra.get('scMaxEachPostBytes') is not None else extra.get('sc-max-each-post-bytes')
    if max_pb is not None and max_pb != '':
        opts['sc_max_each_post_bytes'] = int(max_pb)

    reuse = _extract_reuse_settings(extra.get('xmux') or extra.get('reuseSettings') or extra.get('reuse-settings'))
    if reuse:
        opts['reuse_settings'] = reuse

    dl = _extract_download_settings(extra.get('downloadSettings') or extra.get('download-settings'))
    if dl:
        opts['download_settings'] = dl
    return opts


def _serialize_xhttp_opts(xo: Dict[str, Any]) -> str:
    res = "\n    xhttp-opts:"
    if xo.get('path'):
        res += f'\n      path: "{xo["path"]}"'
    if xo.get('host'):
        res += f'\n      host: "{xo["host"]}"'
    if xo.get('mode'):
        res += f'\n      mode: {xo["mode"]}'
    if xo.get('headers'):
        res += "\n      headers:"
        for hk, hv in xo['headers'].items():
            res += f'\n        {hk}: "{hv}"'
    if 'no_grpc_header' in xo:
        res += f'\n      no-grpc-header: {str(xo["no_grpc_header"]).lower()}'
    if xo.get('x_padding_bytes'):
        res += f'\n      x-padding-bytes: "{xo["x_padding_bytes"]}"'
    obfs_mode = str(xo['x_padding_obfs_mode']).lower() if 'x_padding_obfs_mode' in xo else 'false'
    res += f'\n      x-padding-obfs-mode: {obfs_mode}'
    if xo.get('x_padding_key'):
        res += f'\n      x-padding-key: "{xo["x_padding_key"]}"'
    if xo.get('x_padding_header'):
        res += f'\n      x-padding-header: "{xo["x_padding_header"]}"'
    if xo.get('x_padding_placement'):
        res += f'\n      x-padding-placement: {xo["x_padding_placement"]}'
    if xo.get('x_padding_method'):
        res += f'\n      x-padding-method: {xo["x_padding_method"]}'
    if xo.get('uplink_http_method'):
        res += f'\n      uplink-http-method: {xo["uplink_http_method"]}'
    if xo.get('session_placement'):
        res += f'\n      session-placement: {xo["session_placement"]}'
    if xo.get('session_key'):
        res += f'\n      session-key: "{xo["session_key"]}"'
    if xo.get('seq_placement'):
        res += f'\n      seq-placement: {xo["seq_placement"]}'
    if xo.get('seq_key'):
        res += f'\n      seq-key: "{xo["seq_key"]}"'
    if xo.get('uplink_data_placement'):
        res += f'\n      uplink-data-placement: {xo["uplink_data_placement"]}'
    if xo.get('uplink_data_key'):
        res += f'\n      uplink-data-key: "{xo["uplink_data_key"]}"'
    if xo.get('uplink_chunk_size') is not None:
        res += f'\n      uplink-chunk-size: {xo["uplink_chunk_size"]}'
    if xo.get('sc_max_each_post_bytes') is not None:
        res += f'\n      sc-max-each-post-bytes: {xo["sc_max_each_post_bytes"]}'
    if xo.get('sc_min_posts_interval_ms') is not None:
        res += f'\n      sc-min-posts-interval-ms: {xo["sc_min_posts_interval_ms"]}'

    def _append_reuse(reuse: Dict[str, Any], indent: str) -> str:
        r_out = f"\n{indent}reuse-settings:"
        for k, v in reuse.items():
            val_str = str(v) if isinstance(v, (int, float)) else f'"{v}"'
            r_out += f"\n{indent}  {k}: {val_str}"
        return r_out

    if xo.get('reuse_settings'):
        res += _append_reuse(xo['reuse_settings'], '      ')

    if xo.get('download_settings'):
        ds = xo['download_settings']
        res += "\n      download-settings:"
        if ds.get('path'):
            res += f'\n        path: "{ds["path"]}"'
        if ds.get('host'):
            res += f'\n        host: "{ds["host"]}"'
        if ds.get('headers'):
            res += "\n        headers:"
            for hk, hv in ds['headers'].items():
                res += f'\n          {hk}: "{hv}"'
        if ds.get('reuse_settings'):
            res += _append_reuse(ds['reuse_settings'], '        ')
        if ds.get('server'):
            res += f'\n        server: {ds["server"]}'
        if ds.get('port'):
            res += f'\n        port: {ds["port"]}'
        if ds.get('tls'):
            res += "\n        tls: true"
        if ds.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in ds['alpn']])
            res += f'\n        alpn: [{alpn_items}]'
        if ds.get('client_fingerprint'):
            res += f'\n        client-fingerprint: {ds["client_fingerprint"]}'
        if ds.get('servername'):
            res += f'\n        servername: {ds["servername"]}'
        if ds.get('name_cert_verify'):
            res += f'\n        name-cert-verify: {ds["name_cert_verify"]}'
        if ds.get('fingerprint'):
            res += f'\n        fingerprint: "{ds["fingerprint"]}"'
        if ds.get('skip_cert_verify'):
            res += "\n        skip-cert-verify: true"
        if ds.get('reality_opts'):
            ro = ds['reality_opts']
            res += f'\n        reality-opts:\n          public-key: {ro.get("public_key", "")}'
            if ro.get('short_id'):
                res += f'\n          short-id: {ro["short_id"]}'
            if ro.get('spider_x'):
                res += f'\n          spider-x: {ro["spider_x"]}'
    return res


def _qp(qs: Dict[str, List[str]], *keys: str, default: str = '') -> str:
    """Return the first non-empty query parameter value matching any candidate key."""
    for k in keys:
        vals = qs.get(k)
        if vals and vals[0]:
            return vals[0]
    return default


def _parse_bool_strict(val: Any) -> Optional[bool]:
    if isinstance(val, bool):
        return val
    if val is None or val == '':
        return None
    s = str(val).strip().lower()
    if s in ('1', 'true', 'yes', 'on'):
        return True
    if s in ('0', 'false', 'no', 'off'):
        return False
    return None


def _split_hysteria2_ports(link: str) -> Tuple[str, str]:
    """Split host:port,range-list before urlparse to avoid ValueError on comma/dash ports."""
    m = re.match(r'^([a-zA-Z0-9+.-]+://(?:[^@/?#]*@)?(?:\[[0-9a-fA-F:]+\]|[^:/?#]+)):([^/?#]+)(.*)$', link)
    if not m:
        return link, ''
    prefix, port_part, suffix = m.groups()
    if ',' not in port_part and '-' not in port_part and '/' not in port_part:
        return link, ''
    first_token = port_part.split(',', 1)[0].strip()
    main_port = first_token.split('-', 1)[0].strip()
    return f'{prefix}:{main_port}{suffix}', port_part


def _build_ws_opts_shared(path: str, host: str, is_httpupgrade: bool, qs: Dict[str, List[str]]) -> Dict[str, Any]:
    raw_path = path or '/'
    clean_path = raw_path
    path_ed = ''
    path_eh = ''
    if '?' in raw_path:
        base_p, q_p = raw_path.split('?', 1)
        p_qs = parse_qs(q_p, keep_blank_values=True)
        if 'ed' in p_qs:
            path_ed = p_qs.pop('ed', [''])[0]
        if 'eh' in p_qs:
            path_eh = p_qs.pop('eh', [''])[0]
        rem_items = []
        for k, vals in p_qs.items():
            for v in vals:
                rem_items.append(f'{k}={v}' if v != '' else k)
        clean_path = f'{base_p}?{"&".join(rem_items)}' if rem_items else (base_p or '/')

    opts: Dict[str, Any] = {'path': clean_path or '/'}
    if is_httpupgrade:
        opts['v2ray_http_upgrade'] = True

    ed_raw = (qs.get('ed', ['']) if qs else [''])[0] or path_ed
    eh_raw = (qs.get('eh', ['']) if qs else [''])[0] or path_eh
    if ed_raw:
        try:
            ed_val = int(ed_raw)
            if ed_val > 0:
                if is_httpupgrade:
                    opts['v2ray_http_upgrade_fast_open'] = True
                else:
                    opts['max_early_data'] = ed_val
                    opts['early_data_header_name'] = eh_raw or 'Sec-WebSocket-Protocol'
        except ValueError:
            pass
    if eh_raw and not opts.get('early_data_header_name') and not is_httpupgrade:
        opts['early_data_header_name'] = eh_raw
    if host:
        opts['headers'] = {'Host': host}
    return opts


def _serialize_ws_opts(ws: Dict[str, Any]) -> str:
    res = f'\n    ws-opts:\n      path: "{ws.get("path", "/")}"'
    if ws.get('v2ray_http_upgrade'):
        res += '\n      v2ray-http-upgrade: true'
    if ws.get('v2ray_http_upgrade_fast_open'):
        res += '\n      v2ray-http-upgrade-fast-open: true'
    if ws.get('max_early_data') is not None:
        res += f'\n      max-early-data: {ws["max_early_data"]}'
    if ws.get('early_data_header_name'):
        res += f'\n      early-data-header-name: "{ws["early_data_header_name"]}"'
    if ws.get('headers'):
        res += f'\n      headers:\n        Host: "{ws["headers"].get("Host", "")}"'
    return res


def parse_vless(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        uuid = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        remark = unquote(u.fragment) if u.fragment else f"VLESS {server}:{port}"
        qs = parse_qs(u.query)

        raw_net = _qp(qs, 'type', 'network', default='tcp').lower()
        network = 'xhttp' if raw_net == 'splithttp' else raw_net
        security = qs.get('security', ['none'])[0].lower()
        flow = qs.get('flow', [''])[0]
        host = qs.get('host', [''])[0]
        sni = _qp(qs, 'sni', 'peer') or host or server
        fp = qs.get('fp', [''])[0]
        pbk = qs.get('pbk', [''])[0]
        sid = qs.get('sid', [''])[0]
        spx = qs.get('spx', [''])[0]
        path = qs.get('path', [''])[0]
        service_name = _qp(qs, 'serviceName', 'service_name')
        alpn = qs.get('alpn', [''])[0]
        encryption = qs.get('encryption', [''])[0]
        pin_sha256 = _qp(qs, 'pinSHA256', 'pcs')
        name_cert_verify = qs.get('vcn', [''])[0]
        ech_config = qs.get('ech', [''])[0]

        extra_obj = {}
        extra_raw = qs.get('extra', [''])[0]
        if extra_raw:
            try:
                extra_obj = json.loads(unquote(extra_raw))
            except Exception:
                try:
                    extra_obj = json.loads(extra_raw)
                except Exception:
                    pass

        proxy = {
            'type': 'vless',
            'name': remark,
            'server': server,
            'port': port,
            'uuid': uuid,
            'udp': True
        }
        if flow:
            proxy['flow'] = flow

        is_tls = security in ('tls', 'reality')
        if is_tls:
            proxy['tls'] = True
            if sni:
                proxy['servername'] = sni
            if fp:
                proxy['client_fingerprint'] = fp
            if pin_sha256:
                proxy['fingerprint'] = pin_sha256
            if name_cert_verify:
                proxy['name_cert_verify'] = name_cert_verify
            if ech_config:
                proxy['ech_opts'] = {'enable': True, 'config': ech_config}

        if security == 'reality':
            proxy['reality_opts'] = {'public_key': pbk}
            if sid:
                proxy['reality_opts']['short_id'] = sid
            if spx:
                proxy['reality_opts']['spider_x'] = spx
            support_mlkem = _parse_bool_strict(qs.get('support-x25519mlkem768', [''])[0])
            if support_mlkem is True:
                proxy['reality_opts']['support_x25519mlkem768'] = True

        if alpn:
            proxy['alpn'] = [a.strip() for a in alpn.split(',') if a.strip()]

        if qs.get('allowInsecure', ['0'])[0] in ('1', 'true') or qs.get('insecure', ['0'])[0] in ('1', 'true'):
            proxy['skip_cert_verify'] = True

        header_type = qs.get('headerType', [''])[0].lower()
        if network in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = _build_ws_opts_shared(path, host, network == 'httpupgrade', qs)
        elif network == 'tcp' and header_type == 'http':
            proxy['network'] = 'http'
            paths = [p.strip() for p in path.split(',') if p.strip()] if path else ['/']
            http_opts: Dict[str, Any] = {'method': qs.get('method', ['GET'])[0] or 'GET', 'path': paths}
            if host:
                http_opts['headers'] = {'Host': [h.strip() for h in host.split(',') if h.strip()]}
            proxy['http_opts'] = http_opts
        elif network == 'grpc':
            proxy['network'] = 'grpc'
            if service_name or path:
                proxy['grpc_opts'] = {'grpc_service_name': service_name or path}
        elif network == 'xhttp':
            proxy['network'] = 'xhttp'
            proxy['xhttp_opts'] = _build_xhttp_opts(
                path,
                host,
                qs.get('mode', [''])[0],
                qs.get('xPaddingBytes', [''])[0] or qs.get('x_padding_bytes', [''])[0],
                extra_obj,
                server
            )
            if is_tls and 'alpn' not in proxy:
                proxy['alpn'] = ['h2']
        elif network in ('http', 'h2'):
            proxy['network'] = 'h2'
            proxy['h2_opts'] = {'path': path or '/'}
            if host:
                proxy['h2_opts']['host'] = [h.strip() for h in host.split(',') if h.strip()]

        if encryption and encryption != 'none':
            proxy['encryption'] = encryption

        packet_encoding = _qp(qs, 'packetEncoding', 'packet_encoding') or ('xudp' if 'vision' in flow else '')
        if packet_encoding:
            proxy['packet_encoding'] = packet_encoding

        return proxy
    except Exception:
        return None

# --- 4. VMess Parser (Base64 VmessQRCode JSON + Standard vmess://uuid@host:port?... URI) ---
def parse_vmess_std(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        uuid = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        if not server or not uuid:
            return None
        remark = unquote(u.fragment) if u.fragment else f"VMess {server}:{port}"
        qs = parse_qs(u.query)

        raw_net = _qp(qs, 'type', 'network', default='tcp').lower()
        net = 'xhttp' if raw_net == 'splithttp' else raw_net
        security = qs.get('security', ['none'])[0].lower()
        host = qs.get('host', [''])[0]
        sni = _qp(qs, 'sni', 'peer') or host or server
        fp = qs.get('fp', [''])[0]
        path = qs.get('path', [''])[0]
        service_name = _qp(qs, 'serviceName', 'service_name')
        alpn = qs.get('alpn', [''])[0]
        pin_sha256 = _qp(qs, 'pinSHA256', 'pcs')
        name_cert_verify = qs.get('vcn', [''])[0]
        ech_config = qs.get('ech', [''])[0]

        proxy: Dict[str, Any] = {
            'type': 'vmess',
            'name': remark,
            'server': server,
            'port': port,
            'uuid': uuid,
            'alter_id': int(qs.get('aid', ['0'])[0] or 0),
            'cipher': _qp(qs, 'encryption', 'scy', default='auto'),
            'udp': True
        }
        is_tls = security in ('tls', 'reality')
        if is_tls:
            proxy['tls'] = True
            proxy['servername'] = sni
            if fp:
                proxy['client_fingerprint'] = fp
            if pin_sha256:
                proxy['fingerprint'] = pin_sha256
            if name_cert_verify:
                proxy['name_cert_verify'] = name_cert_verify
            if ech_config:
                proxy['ech_opts'] = {'enable': True, 'config': ech_config}
        if security == 'reality':
            pbk = qs.get('pbk', [''])[0]
            sid = qs.get('sid', [''])[0]
            spx = qs.get('spx', [''])[0]
            proxy['reality_opts'] = {'public_key': pbk}
            if sid:
                proxy['reality_opts']['short_id'] = sid
            if spx:
                proxy['reality_opts']['spider_x'] = spx
            support_mlkem = _parse_bool_strict(qs.get('support-x25519mlkem768', [''])[0])
            if support_mlkem is True:
                proxy['reality_opts']['support_x25519mlkem768'] = True
        if alpn:
            proxy['alpn'] = [a.strip() for a in alpn.split(',') if a.strip()]
        if qs.get('allowInsecure', ['0'])[0] in ('1', 'true') or qs.get('insecure', ['0'])[0] in ('1', 'true'):
            proxy['skip_cert_verify'] = True

        header_type = qs.get('headerType', [''])[0].lower()
        if net in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = _build_ws_opts_shared(path, host, net == 'httpupgrade', qs)
        elif net == 'tcp' and header_type == 'http':
            proxy['network'] = 'http'
            paths = [p.strip() for p in path.split(',') if p.strip()] if path else ['/']
            http_opts = {'method': qs.get('method', ['GET'])[0] or 'GET', 'path': paths}
            if host:
                http_opts['headers'] = {'Host': [h.strip() for h in host.split(',') if h.strip()]}
            proxy['http_opts'] = http_opts
        elif net == 'grpc':
            proxy['network'] = 'grpc'
            if service_name or path:
                proxy['grpc_opts'] = {'grpc_service_name': service_name or path}
        elif net == 'xhttp':
            proxy['network'] = 'xhttp'
            extra_obj = {}
            extra_raw = qs.get('extra', [''])[0]
            if extra_raw:
                try:
                    extra_obj = json.loads(unquote(extra_raw))
                except Exception:
                    try:
                        extra_obj = json.loads(extra_raw)
                    except Exception:
                        pass
            proxy['xhttp_opts'] = _build_xhttp_opts(
                path, host, qs.get('mode', [''])[0],
                qs.get('xPaddingBytes', [''])[0] or qs.get('x_padding_bytes', [''])[0],
                extra_obj, server
            )
        elif net in ('h2', 'http'):
            proxy['network'] = 'h2'
            proxy['h2_opts'] = {'path': path or '/'}
            if host:
                proxy['h2_opts']['host'] = [h.strip() for h in host.split(',') if h.strip()]

        pkt_enc = _qp(qs, 'packetEncoding', 'packet_encoding')
        if pkt_enc:
            proxy['packet_encoding'] = pkt_enc
        return proxy
    except Exception:
        return None


def parse_vmess(link: str) -> Optional[Dict[str, Any]]:
    try:
        if '?' in link and ('&' in link or '@' in link):
            std = parse_vmess_std(link)
            if std:
                return std
        b64 = link[8:].strip()
        decoded = decode_b64(b64)
        if not decoded:
            return None
        data = json.loads(decoded)
        server = data.get('add') or data.get('host') or ''
        port = int(data.get('port', 443))
        name = data.get('ps') or f"VMess {server}:{port}"
        raw_net = (data.get('net') or 'tcp').lower()
        net = 'xhttp' if raw_net == 'splithttp' else raw_net
        tls = data.get('tls') == 'tls'

        proxy = {
            'type': 'vmess',
            'name': name,
            'server': server,
            'port': port,
            'uuid': data.get('id', ''),
            'alter_id': int(data.get('aid', 0)),
            'cipher': data.get('scy', 'auto'),
            'udp': True
        }
        if tls:
            proxy['tls'] = True
            if data.get('sni'):
                proxy['servername'] = data['sni']
            elif data.get('host'):
                proxy['servername'] = data['host']
            else:
                proxy['servername'] = server
            if data.get('fp'):
                proxy['client_fingerprint'] = data['fp']
            if data.get('alpn'):
                alpn_v = data['alpn']
                proxy['alpn'] = alpn_v if isinstance(alpn_v, list) else [a.strip() for a in str(alpn_v).split(',') if a.strip()]
            cert_fp = data.get('pcs') or data.get('pinSHA256')
            if cert_fp:
                proxy['fingerprint'] = cert_fp
            if data.get('vcn'):
                proxy['name_cert_verify'] = data['vcn']
            if data.get('ech'):
                proxy['ech_opts'] = {'enable': True, 'config': data['ech']}
        if str(data.get('insecure', '')).lower() in ('1', 'true') or data.get('allowInsecure') in ('1', True):
            proxy['skip_cert_verify'] = True

        vmess_type = (data.get('type') or '').lower()
        if net in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = _build_ws_opts_shared(data.get('path', '/'), data.get('host', ''), net == 'httpupgrade', {})
        elif vmess_type == 'http':
            proxy['network'] = 'http'
            raw_p = str(data.get('path') or '/')
            paths = [p.strip() for p in raw_p.split(',') if p.strip()] or ['/']
            http_opts: Dict[str, Any] = {'method': 'GET', 'path': paths}
            if data.get('host'):
                http_opts['headers'] = {'Host': [h.strip() for h in str(data['host']).split(',') if h.strip()]}
            proxy['http_opts'] = http_opts
        elif net in ('h2', 'http'):
            proxy['network'] = 'h2'
            proxy['h2_opts'] = {'path': data.get('path') or '/'}
            if data.get('host'):
                proxy['h2_opts']['host'] = [h.strip() for h in str(data['host']).split(',') if h.strip()]
        elif net == 'grpc':
            proxy['network'] = 'grpc'
            s_name = data.get('path') or data.get('serviceName')
            if s_name:
                proxy['grpc_opts'] = {'grpc_service_name': s_name}
        elif net == 'xhttp':
            proxy['network'] = 'xhttp'
            proxy['xhttp_opts'] = {
                'path': data.get('path', '/'),
                'host': data.get('host') or server,
                'mode': data.get('mode', 'stream-up')
            }
            if data.get('xPaddingBytes') or data.get('x_padding_bytes'):
                proxy['xhttp_opts']['x_padding_bytes'] = data.get('xPaddingBytes') or data.get('x_padding_bytes')

        if data.get('packetEncoding') or data.get('packet_encoding'):
            proxy['packet_encoding'] = data.get('packetEncoding') or data.get('packet_encoding')

        return proxy
    except Exception:
        return None

# --- 5. Trojan Parser ---
def parse_trojan(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        password = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        remark = unquote(u.fragment) if u.fragment else f"Trojan {server}:{port}"
        qs = parse_qs(u.query)

        host = qs.get('host', [''])[0]
        sni = _qp(qs, 'sni', 'peer') or host or server
        raw_net = _qp(qs, 'type', 'network', default='tcp').lower()
        network = 'xhttp' if raw_net == 'splithttp' else raw_net
        path = qs.get('path', [''])[0]
        service_name = _qp(qs, 'serviceName', 'service_name')
        fp = qs.get('fp', [''])[0]
        pin_sha256 = _qp(qs, 'pinSHA256', 'pcs')
        name_cert_verify = qs.get('vcn', [''])[0]
        ech_config = qs.get('ech', [''])[0]
        alpn = qs.get('alpn', [''])[0]
        allow_insecure = qs.get('allowInsecure', ['0'])[0] in ('1', 'true') or qs.get('insecure', ['0'])[0] in ('1', 'true')

        proxy = {
            'type': 'trojan',
            'name': remark,
            'server': server,
            'port': port,
            'password': password,
            'udp': True
        }
        if sni:
            proxy['sni'] = sni
        if fp:
            proxy['client_fingerprint'] = fp
        if pin_sha256:
            proxy['fingerprint'] = pin_sha256
        if name_cert_verify:
            proxy['name_cert_verify'] = name_cert_verify
        if ech_config:
            proxy['ech_opts'] = {'enable': True, 'config': ech_config}
        if alpn:
            proxy['alpn'] = [a.strip() for a in alpn.split(',') if a.strip()]
        if allow_insecure:
            proxy['skip_cert_verify'] = True

        if network in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = _build_ws_opts_shared(path, host, network == 'httpupgrade', qs)
        elif network == 'grpc':
            proxy['network'] = 'grpc'
            if service_name or path:
                proxy['grpc_opts'] = {'grpc_service_name': service_name or path}
        elif network == 'xhttp':
            proxy['network'] = 'xhttp'
            proxy['xhttp_opts'] = {
                'path': path or '/',
                'host': host or server,
                'mode': qs.get('mode', ['stream-up'])[0]
            }
        elif network in ('http', 'h2'):
            proxy['network'] = 'h2'
            proxy['h2_opts'] = {'path': path or '/'}
            if host:
                proxy['h2_opts']['host'] = [h.strip() for h in host.split(',') if h.strip()]

        return proxy
    except Exception:
        return None

# --- 6. Shadowsocks Parser ---
def parse_shadowsocks(link: str) -> Optional[Dict[str, Any]]:
    try:
        body = link[5:]
        remark = ""
        if '#' in body:
            body, remark = body.split('#', 1)
            remark = unquote(remark)

        server = ""
        port = 8388
        cipher = ""
        password = ""
        plugin = ""
        plugin_opts = None
        udp_over_tcp = False

        if '@' in body:
            # SIP002: ss://base64(method:password)@host:port/?plugin=...
            creds_part, host_part = body.split('@', 1)
            creds = decode_b64(creds_part)
            if ':' in creds:
                cipher, password = creds.split(':', 1)
            hp_url = urlparse('http://' + host_part)
            server = hp_url.hostname or ''
            port = hp_url.port or 8388
            qs = parse_qs(hp_url.query)
            if qs.get('udp-over-tcp', [''])[0].lower() == 'true' or qs.get('uot', [''])[0] == '1':
                udp_over_tcp = True
            if 'plugin' in qs:
                p_raw = unquote(qs['plugin'][0])
                parts = p_raw.split(';')
                plugin = parts[0]
                plugin_opts = {}
                for opt in parts[1:]:
                    if '=' in opt:
                        k, v = opt.split('=', 1)
                        plugin_opts[k] = v
        else:
            decoded = decode_b64(body)
            if '@' in decoded:
                creds, hp = decoded.rsplit('@', 1)
                if ':' in creds:
                    cipher, password = creds.split(':', 1)
                if ':' in hp:
                    server, p_str = hp.rsplit(':', 1)
                    port = int(p_str) if p_str.isdigit() else 8388

        if server and cipher and password:
            proxy = {
                'type': 'ss',
                'name': remark or f"Shadowsocks {server}:{port}",
                'server': server,
                'port': port,
                'cipher': cipher,
                'password': password,
                'udp': True
            }
            if udp_over_tcp:
                proxy['udp_over_tcp'] = True
            if plugin:
                proxy['plugin'] = plugin
                if plugin_opts:
                    proxy['plugin_opts'] = plugin_opts
            return proxy
        return None
    except Exception:
        return None

# --- 6b. SSR Parser ---
def parse_ssr(link: str) -> Optional[Dict[str, Any]]:
    try:
        body = re.sub(r'(?i)^ssr://', '', link).strip()
        decoded = decode_b64(body)
        if not decoded:
            return None
        cut_idx = decoded.find('/?')
        before = decoded[:cut_idx] if cut_idx >= 0 else decoded
        after = decoded[cut_idx + 2:] if cut_idx >= 0 else ''
        parts = before.split(':')
        if len(parts) != 6:
            return None
        server, port_str, protocol, cipher, obfs, b64_pass = parts
        port = int(port_str) if port_str.isdigit() else 8388
        password = decode_b64(b64_pass) or ''
        qs = parse_qs(after)
        remarks = decode_b64(qs['remarks'][0]) if qs.get('remarks', [''])[0] else ''
        obfs_param = decode_b64(qs['obfsparam'][0]) if qs.get('obfsparam', [''])[0] else ''
        proto_param = decode_b64(qs['protoparam'][0]) if qs.get('protoparam', [''])[0] else ''
        proxy: Dict[str, Any] = {
            'type': 'ssr',
            'name': remarks or f"SSR {server}:{port}",
            'server': server,
            'port': port,
            'cipher': cipher,
            'password': password,
            'obfs': obfs,
            'protocol': protocol,
            'udp': True,
        }
        if obfs_param:
            proxy['obfs_param'] = obfs_param
        if proto_param:
            proxy['protocol_param'] = proto_param
        return proxy
    except Exception:
        return None


# --- 6c. Hysteria v1 Parser ---
def parse_hysteria_v1(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        server = u.hostname or ''
        port = u.port or 443
        if not server:
            return None
        remark = unquote(u.fragment) if u.fragment else f"Hysteria {server}:{port}"
        qs = parse_qs(u.query)
        proxy: Dict[str, Any] = {
            'type': 'hysteria',
            'name': remark,
            'server': server,
            'port': port,
            'auth_str': qs.get('auth', [''])[0],
            'protocol': qs.get('protocol', [''])[0],
            'up': _qp(qs, 'up', 'upmbps'),
            'down': _qp(qs, 'down', 'downmbps'),
        }
        sni = _qp(qs, 'peer', 'sni')
        if sni:
            proxy['sni'] = sni
        if qs.get('obfs', [''])[0]:
            proxy['obfs'] = qs['obfs'][0]
        if qs.get('alpn', [''])[0]:
            proxy['alpn'] = [a.strip() for a in qs['alpn'][0].split(',') if a.strip()]
        if qs.get('insecure', ['0'])[0] in ('1', 'true') or qs.get('allowInsecure', ['0'])[0] in ('1', 'true'):
            proxy['skip_cert_verify'] = True
        return proxy
    except Exception:
        return None


# --- 7. Hysteria 2 Parser (supports hy2://, hysteria2://, hy2+realm://, hysteria2+realm://, and port-hopping) ---
def parse_hysteria2(link: str) -> Optional[Dict[str, Any]]:
    try:
        realm_mode = bool(re.match(r'(?i)^(?:hysteria2|hy2)\+realm://', link))
        norm = re.sub(r'(?i)^(?:hysteria2|hy2)(?:\+realm)?://', 'hysteria2://', link)
        norm, split_ports = _split_hysteria2_ports(norm)
        u = urlparse(norm)
        user_token = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        remark = unquote(u.fragment) if u.fragment else f"Hysteria2 {server}:{port}"
        qs = parse_qs(u.query)
        password = qs.get('auth', [''])[0] if realm_mode else user_token

        sni = qs.get('sni', [''])[0]
        obfs = qs.get('obfs', [''])[0]
        obfs_pass = _qp(qs, 'obfs-password', 'obfs_password')
        insecure = qs.get('insecure', ['0'])[0] in ('1', 'true') or qs.get('allowInsecure', ['0'])[0] in ('1', 'true')
        mport = split_ports or qs.get('mport', [''])[0]
        pin_sha256 = _qp(qs, 'pinSHA256', 'pcs')
        name_cert_verify = qs.get('vcn', [''])[0]
        ech_config = qs.get('ech', [''])[0]
        alpn = qs.get('alpn', [''])[0]
        min_pkt = _qp(qs, 'minPacketSize', 'obfs-min-packet-size')
        max_pkt = _qp(qs, 'maxPacketSize', 'obfs-max-packet-size')

        proxy: Dict[str, Any] = {
            'type': 'hysteria2',
            'name': remark,
            'server': server,
            'port': port,
            'password': password
        }
        if qs.get('up', [''])[0]:
            proxy['up'] = qs['up'][0]
        if qs.get('down', [''])[0]:
            proxy['down'] = qs['down'][0]
        if realm_mode:
            proxy['realm_opts'] = {
                'enable': True,
                'server_url': f"https://{u.netloc.split('@')[-1]}",
                'token': user_token,
                'realm_id': unquote((u.path or '').lstrip('/')),
                'stun_servers': [s for s in qs.get('stun', []) if s],
            }
        if mport:
            proxy['ports'] = mport
        if sni:
            proxy['sni'] = sni
        if alpn:
            proxy['alpn'] = [a.strip() for a in alpn.split(',') if a.strip()]
        if pin_sha256:
            proxy['fingerprint'] = pin_sha256
        if name_cert_verify:
            proxy['name_cert_verify'] = name_cert_verify
        if ech_config:
            proxy['ech_opts'] = {'enable': True, 'config': ech_config}
        if obfs and obfs.lower() != 'none':
            proxy['obfs'] = obfs
            if obfs_pass:
                proxy['obfs_password'] = obfs_pass
            if obfs.lower() == 'gecko':
                if min_pkt.isdigit():
                    proxy['obfs_min_packet_size'] = int(min_pkt)
                if max_pkt.isdigit():
                    proxy['obfs_max_packet_size'] = int(max_pkt)
        if insecure:
            proxy['skip_cert_verify'] = True
        return proxy
    except Exception:
        return None

# --- 8. TUIC Parser ---
def parse_tuic(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        uuid = unquote(u.username or '')
        password = unquote(u.password or '')
        server = u.hostname or ''
        port = u.port or 8443
        remark = unquote(u.fragment) if u.fragment else f"TUIC {server}:{port}"
        qs = parse_qs(u.query)

        sni = qs.get('sni', [''])[0]
        alpn = [a.strip() for a in qs.get('alpn', ['h3'])[0].split(',') if a.strip()]
        cc = _qp(qs, 'congestion_control', 'cc', default='bbr')
        udp_mode = qs.get('udp_relay_mode', ['native'])[0]

        proxy: Dict[str, Any] = {
            'type': 'tuic',
            'name': remark,
            'server': server,
            'port': port,
            'uuid': uuid,
            'password': password,
            'sni': sni or None,
            'alpn': alpn,
            'congestion_controller': cc,
            'udp_relay_mode': udp_mode
        }
        if qs.get('disable_sni', ['0'])[0] in ('1', 'true'):
            proxy['disable_sni'] = True
        if (
            qs.get('allow_insecure', ['0'])[0] in ('1', 'true')
            or qs.get('allowInsecure', ['0'])[0] in ('1', 'true')
            or qs.get('insecure', ['0'])[0] in ('1', 'true')
        ):
            proxy['skip_cert_verify'] = True
        return proxy
    except Exception:
        return None


# --- 9. WireGuard URI Parser ---
def parse_wireguard_link(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        priv_key = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 51820
        remark = unquote(u.fragment) if u.fragment else f"WireGuard {server}:{port}"
        qs = parse_qs(u.query)
        pub_key = _qp(qs, 'publickey', 'public_key')
        if not server or not priv_key or not pub_key:
            return None
        raw_addr = qs.get('address', ['10.0.0.2/32'])[0]
        client_ip = (next((a.strip() for a in raw_addr.split(',') if a.strip() and ':' not in a), '10.0.0.2')).split('/')[0].strip()
        psk = _qp(qs, 'presharedkey', 'pre_shared_key') or None
        mtu = int(qs.get('mtu', ['1420'])[0] or 1420)
        dns_raw = qs.get('dns', [''])[0]
        dns_list = [d.strip() for d in dns_raw.split(',') if d.strip()] if dns_raw else ['1.1.1.1', '1.0.0.1']
        res_raw = qs.get('reserved', [''])[0]
        reserved = None
        if res_raw and res_raw.strip() != '0,0,0':
            parts = [s.strip() for s in res_raw.split(',')]
            if len(parts) == 3 and all(p.isdigit() and 0 <= int(p) <= 255 for p in parts):
                reserved = [int(p) for p in parts]
            else:
                reserved = res_raw
        return {
            'type': 'wireguard',
            'name': remark,
            'server': server,
            'port': port,
            'ip': client_ip,
            'private_key': priv_key,
            'public_key': pub_key,
            'preshared_key': psk,
            'reserved': reserved,
            'allowed_ips': ['0.0.0.0/0'],
            'dns': dns_list,
            'mtu': mtu,
            'amnezia_options': {}
        }
    except Exception:
        return None


# --- 10. MASQUE URI Parser ---
def parse_masque(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        priv_key = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        remark = unquote(u.fragment) if u.fragment else f"MASQUE {server}:{port}"
        qs = parse_qs(u.query)
        pub_key = _qp(qs, 'publickey', 'public_key')
        if not server or not priv_key or not pub_key:
            return None
        addrs = [a.strip() for a in qs.get('address', [''])[0].split(',') if a.strip()]
        ipv4 = next((a for a in addrs if ':' not in a), None)
        ipv6 = next((a for a in addrs if ':' in a), None)
        alpn = qs.get('alpn', ['h3'])[0].strip().lower()
        network = 'h2' if alpn == 'h2' else 'h3'
        sni = qs.get('sni', [''])[0] or None
        mtu_str = qs.get('mtu', [''])[0]
        mtu = int(mtu_str) if mtu_str.isdigit() else None
        dns_raw = qs.get('dns', [''])[0]
        dns_list = [d.strip() for d in dns_raw.split(',') if d.strip()] if dns_raw else None
        insecure = qs.get('insecure', ['0'])[0] in ('1', 'true') or qs.get('allowInsecure', ['0'])[0] in ('1', 'true')
        return {
            'type': 'masque',
            'name': remark,
            'server': server,
            'port': port,
            'private_key': priv_key,
            'public_key': pub_key,
            'ip': ipv4,
            'ipv6': ipv6,
            'network': network,
            'sni': sni,
            'mtu': mtu,
            'dns': dns_list,
            'skip_cert_verify': insecure or None,
            'udp': True
        }
    except Exception:
        return None


# --- 11. SOCKS URI Parser ---
def parse_socks(link: str) -> Optional[Dict[str, Any]]:
    try:
        norm = re.sub(r'(?i)^socks[45]?://', 'socks://', link)
        u = urlparse(norm)
        server = u.hostname or ''
        port = u.port or 1080
        if not server:
            return None
        remark = unquote(u.fragment) if u.fragment else f"SOCKS5 {server}:{port}"
        username = ''
        password = ''
        if u.username or u.password:
            if u.password is not None:
                username = unquote(u.username or '')
                password = unquote(u.password or '')
            else:
                decoded = decode_b64(unquote(u.username or ''))
                if ':' in decoded:
                    username, password = decoded.split(':', 1)
                else:
                    username = unquote(u.username or '')
        return {
            'type': 'socks5',
            'name': remark,
            'server': server,
            'port': port,
            'username': username,
            'password': password,
            'udp': True
        }
    except Exception:
        return None


# --- 12. AnyTLS URI Parser ---
def parse_anytls(link: str) -> Optional[Dict[str, Any]]:
    try:
        u = urlparse(link)
        password = unquote(u.username or '')
        server = u.hostname or ''
        port = u.port or 443
        if not server or not password:
            return None
        remark = unquote(u.fragment) if u.fragment else f"AnyTLS {server}:{port}"
        qs = parse_qs(u.query)
        proxy: Dict[str, Any] = {
            'type': 'anytls',
            'name': remark,
            'server': server,
            'port': port,
            'password': password,
            'udp': qs.get('udp', ['1'])[0] != '0'
        }
        if qs.get('sni', [''])[0]:
            proxy['sni'] = qs['sni'][0]
        if qs.get('fp', [''])[0]:
            proxy['client_fingerprint'] = qs['fp'][0]
        if qs.get('alpn', [''])[0]:
            proxy['alpn'] = [a.strip() for a in qs['alpn'][0].split(',') if a.strip()]
        pin_sha256 = _qp(qs, 'pinSHA256', 'pcs', 'hpkp')
        if pin_sha256:
            proxy['fingerprint'] = pin_sha256
        if qs.get('vcn', [''])[0]:
            proxy['name_cert_verify'] = qs['vcn'][0]
        if qs.get('ech', [''])[0]:
            proxy['ech_opts'] = {'enable': True, 'config': qs['ech'][0]}
        if qs.get('insecure', ['0'])[0] in ('1', 'true') or qs.get('allowInsecure', ['0'])[0] in ('1', 'true'):
            proxy['skip_cert_verify'] = True
        return proxy
    except Exception:
        return None


# --- 13. Mieru URI Parser ---
def parse_mieru(link: str) -> List[Dict[str, Any]]:
    try:
        u = urlparse(link)
        server = u.hostname or ''
        if not server:
            return []
        username = unquote(u.username or '')
        password = unquote(u.password or '')
        qs = parse_qs(u.query)
        remark = unquote(u.fragment) if u.fragment else ''
        base_name = remark or qs.get('profile', [''])[0] or server
        multiplexing = qs.get('multiplexing', [''])[0]
        handshake_mode = qs.get('handshake-mode', [''])[0]
        traffic_pattern = qs.get('traffic-pattern', [''])[0]
        port_list = qs.get('port', [])
        protocol_list = qs.get('protocol', [])
        if not port_list or len(port_list) != len(protocol_list):
            return []
        results: List[Dict[str, Any]] = []
        for raw_port, transport in zip(port_list, protocol_list):
            item: Dict[str, Any] = {
                'type': 'mieru',
                'name': f"{base_name}:{raw_port}/{transport}",
                'server': server,
                'transport': transport,
                'udp': True,
                'username': username,
                'password': password,
            }
            if '-' in raw_port:
                item['port_range'] = raw_port
            else:
                try:
                    item['port'] = int(raw_port)
                except ValueError:
                    continue
            if multiplexing:
                item['multiplexing'] = multiplexing
            if handshake_mode:
                item['handshake_mode'] = handshake_mode
            if traffic_pattern:
                item['traffic_pattern'] = traffic_pattern
            results.append(item)
        return results
    except Exception:
        return []

# --- JSON Proxy Normalizer ---
def normalize_json_proxy(item: Dict[str, Any], fallback_name: str = "") -> Optional[Dict[str, Any]]:
    if not isinstance(item, dict):
        return None
    raw_type = (item.get('type') or item.get('protocol') or '').lower()
    if not raw_type or raw_type in ('freedom', 'blackhole', 'dns', 'loopback'):
        return None

    settings = item.get('settings') or {}
    vnext_list = settings.get('vnext') or []
    vnext = vnext_list[0] if isinstance(vnext_list, list) and vnext_list else {}
    users_list = vnext.get('users') or []
    vnext_user = users_list[0] if isinstance(users_list, list) and users_list else {}
    srv_list = settings.get('servers') or []
    srv_obj = srv_list[0] if isinstance(srv_list, list) and srv_list else {}
    wg_peers = settings.get('peers') or []
    wg_peer = wg_peers[0] if isinstance(wg_peers, list) and wg_peers else {}
    wg_server = ''
    wg_port = 51820
    if wg_peer.get('endpoint'):
        ep = str(wg_peer['endpoint'])
        if ':' in ep:
            h_part, p_part = ep.rsplit(':', 1)
            wg_server = h_part.strip('[]')
            wg_port = int(p_part) if p_part.isdigit() else 51820
        else:
            wg_server = ep

    server = item.get('server') or item.get('add') or item.get('hostname') or vnext.get('address') or srv_obj.get('address') or wg_server or (settings.get('address') if raw_type != 'wireguard' else '') or ''
    port = int(item.get('server_port') or item.get('port') or vnext.get('port') or srv_obj.get('port') or settings.get('port') or (wg_port if wg_server else 0) or 443)
    if not server:
        return None

    stream = item.get('streamSettings') or {}
    tls_settings = stream.get('tlsSettings') or item.get('tlsSettings') or {}
    reality_settings = stream.get('realitySettings') or item.get('realitySettings') or {}
    xhttp_raw = stream.get('xhttpSettings') or stream.get('xHTTPSettings') or item.get('xhttpSettings') or item.get('xHTTPSettings') or {}
    ws_raw = stream.get('wsSettings') or item.get('wsSettings') or {}
    httpupgrade_raw = stream.get('httpupgradeSettings') or item.get('httpupgradeSettings') or {}
    grpc_raw = stream.get('grpcSettings') or item.get('grpcSettings') or {}
    http_raw = stream.get('httpSettings') or item.get('httpSettings') or {}
    trans = item.get('transport') or xhttp_raw or httpupgrade_raw or ws_raw or grpc_raw or http_raw or {}

    raw_tag = item.get('tag') if item.get('tag') and item.get('tag') != 'proxy' else ''
    name = item.get('name') or item.get('remarks') or item.get('ps') or raw_tag or fallback_name or item.get('tag') or f"{raw_type.upper()} {server}:{port}"
    raw_net = (trans.get('type') or stream.get('network') or item.get('network') or item.get('net') or 'tcp').lower()
    net = 'xhttp' if raw_net == 'splithttp' else raw_net
    security = (stream.get('security') or item.get('security') or '').lower()
    is_tls = item.get('tls') is True or security in ('tls', 'reality')

    resolved_sni = item.get('servername') or item.get('sni') or tls_settings.get('serverName') or reality_settings.get('serverName') or trans.get('host') or item.get('host') or server
    resolved_ncv = item.get('nameCertVerify') or item.get('name-cert-verify') or tls_settings.get('verifyPeerCertByName') or ''
    resolved_client_fp = item.get('client_fingerprint') or item.get('clientFingerprint') or item.get('fp') or tls_settings.get('fingerprint') or reality_settings.get('fingerprint') or ''
    resolved_cert_fp = item.get('pinSHA256') or item.get('pcs') or tls_settings.get('pinnedPeerCertSha256') or item.get('pinnedPeerCertSha256') or (item.get('fingerprint') if item.get('tls') is True else '') or ''
    resolved_ech_cfg = (item.get('ech_opts') or item.get('echOpts') or {}).get('config') or tls_settings.get('echConfigList') or item.get('echConfigList') or ''
    resolved_alpn = item.get('alpn') or tls_settings.get('alpn')
    skip_cert_verify = bool(item.get('skipCertVerify') or item.get('skip_cert_verify') or tls_settings.get('allowInsecure'))

    if raw_type == 'vless':
        uuid = item.get('uuid') or item.get('id') or vnext_user.get('id') or settings.get('id') or ''
        if not uuid:
            return None
        flow = item.get('flow') or vnext_user.get('flow') or settings.get('flow') or ''
        encryption = item.get('encryption') or vnext_user.get('encryption') or settings.get('encryption') or ''

        proxy = {
            'type': 'vless',
            'name': name,
            'server': server,
            'port': port,
            'uuid': uuid,
            'udp': item.get('udp', True) is not False
        }
        if flow:
            proxy['flow'] = flow
        if is_tls:
            proxy['tls'] = True
            proxy['servername'] = resolved_sni
            if resolved_ncv:
                proxy['name_cert_verify'] = resolved_ncv
            if resolved_client_fp:
                proxy['client_fingerprint'] = resolved_client_fp
            if resolved_cert_fp:
                proxy['fingerprint'] = resolved_cert_fp
            if resolved_ech_cfg:
                proxy['ech_opts'] = {'enable': True, 'config': resolved_ech_cfg}
            if skip_cert_verify:
                proxy['skip_cert_verify'] = True
        if item.get('reality_opts') or item.get('realityOpts') or security == 'reality':
            ro = item.get('reality_opts') or item.get('realityOpts') or reality_settings
            proxy['reality_opts'] = {
                'public_key': ro.get('public_key') or ro.get('publicKey') or item.get('pbk', ''),
                'short_id': ro.get('short_id') or ro.get('shortId') or item.get('sid', '')
            }
            spx = ro.get('spider_x') or ro.get('spiderX') or item.get('spx')
            if spx:
                proxy['reality_opts']['spider_x'] = spx
        if resolved_alpn:
            proxy['alpn'] = resolved_alpn if isinstance(resolved_alpn, list) else [resolved_alpn]

        if net == 'xhttp':
            proxy['network'] = 'xhttp'
            extra_obj = trans.get('extra') or item.get('extra') or {}
            proxy['xhttp_opts'] = _build_xhttp_opts(
                trans.get('path') or item.get('path') or '/',
                trans.get('host') or item.get('host') or server,
                trans.get('mode') or item.get('mode') or '',
                trans.get('x_padding_bytes') or trans.get('xPaddingBytes') or item.get('x_padding_bytes') or item.get('xPaddingBytes') or '',
                extra_obj,
                server
            )
            if is_tls and 'alpn' not in proxy:
                proxy['alpn'] = ['h2']
        elif net in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = {'path': trans.get('path') or item.get('path') or '/'}
            if net == 'httpupgrade':
                proxy['ws_opts']['v2ray_http_upgrade'] = True
            ws_host = trans.get('host') or (trans.get('headers') or {}).get('Host') or item.get('host')
            if ws_host:
                proxy['ws_opts']['headers'] = {'Host': ws_host}
        elif net == 'grpc':
            proxy['network'] = 'grpc'
            proxy['grpc_opts'] = {'grpc_service_name': trans.get('service_name') or trans.get('serviceName') or item.get('serviceName', '')}

        if encryption and encryption != 'none':
            proxy['encryption'] = encryption
        pkt_enc = item.get('packet_encoding') or item.get('packetEncoding') or ('xudp' if 'vision' in flow else '')
        if pkt_enc:
            proxy['packet_encoding'] = pkt_enc
        return proxy

    if raw_type == 'vmess':
        uuid = item.get('uuid') or item.get('id') or vnext_user.get('id') or settings.get('id') or ''
        if not uuid:
            return None
        proxy = {
            'type': 'vmess',
            'name': name,
            'server': server,
            'port': port,
            'uuid': uuid,
            'alter_id': int(item.get('alterId') or item.get('aid') or vnext_user.get('alterId') or 0),
            'cipher': item.get('cipher') or item.get('scy') or vnext_user.get('security') or 'auto',
            'udp': item.get('udp', True) is not False
        }
        if is_tls:
            proxy['tls'] = True
            proxy['servername'] = resolved_sni
            if resolved_ncv:
                proxy['name_cert_verify'] = resolved_ncv
            if resolved_client_fp:
                proxy['client_fingerprint'] = resolved_client_fp
            if resolved_cert_fp:
                proxy['fingerprint'] = resolved_cert_fp
            if resolved_ech_cfg:
                proxy['ech_opts'] = {'enable': True, 'config': resolved_ech_cfg}
            if skip_cert_verify:
                proxy['skip_cert_verify'] = True
        if resolved_alpn:
            proxy['alpn'] = resolved_alpn if isinstance(resolved_alpn, list) else [resolved_alpn]
        if net in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = {'path': trans.get('path') or item.get('path') or '/'}
            if net == 'httpupgrade':
                proxy['ws_opts']['v2ray_http_upgrade'] = True
            ws_host = trans.get('host') or (trans.get('headers') or {}).get('Host') or item.get('host')
            if ws_host:
                proxy['ws_opts']['headers'] = {'Host': ws_host}
        elif net == 'grpc':
            proxy['network'] = 'grpc'
            proxy['grpc_opts'] = {'grpc_service_name': trans.get('service_name') or trans.get('serviceName') or item.get('serviceName', '')}
        elif net == 'xhttp':
            proxy['network'] = 'xhttp'
            proxy['xhttp_opts'] = {
                'path': trans.get('path') or item.get('path') or '/',
                'host': trans.get('host') or item.get('host') or server,
                'mode': trans.get('mode') or item.get('mode') or 'stream-up'
            }
            padding = trans.get('x_padding_bytes') or trans.get('xPaddingBytes')
            if padding:
                proxy['xhttp_opts']['x_padding_bytes'] = padding
        return proxy

    if raw_type == 'trojan':
        password = item.get('password') or srv_obj.get('password') or settings.get('password') or ''
        if not password:
            return None
        proxy = {
            'type': 'trojan',
            'name': name,
            'server': server,
            'port': port,
            'password': password,
            'udp': item.get('udp', True) is not False
        }
        proxy['sni'] = resolved_sni
        if resolved_ncv:
            proxy['name_cert_verify'] = resolved_ncv
        if resolved_client_fp:
            proxy['client_fingerprint'] = resolved_client_fp
        if resolved_cert_fp:
            proxy['fingerprint'] = resolved_cert_fp
        if resolved_ech_cfg:
            proxy['ech_opts'] = {'enable': True, 'config': resolved_ech_cfg}
        if skip_cert_verify:
            proxy['skip_cert_verify'] = True
        if resolved_alpn:
            proxy['alpn'] = resolved_alpn if isinstance(resolved_alpn, list) else [resolved_alpn]
        if net in ('ws', 'httpupgrade'):
            proxy['network'] = 'ws'
            proxy['ws_opts'] = {'path': trans.get('path') or item.get('path') or '/'}
            if net == 'httpupgrade':
                proxy['ws_opts']['v2ray_http_upgrade'] = True
            ws_host = trans.get('host') or (trans.get('headers') or {}).get('Host') or item.get('host')
            if ws_host:
                proxy['ws_opts']['headers'] = {'Host': ws_host}
        elif net == 'grpc':
            proxy['network'] = 'grpc'
            proxy['grpc_opts'] = {'grpc_service_name': trans.get('service_name') or trans.get('serviceName') or item.get('serviceName', '')}
        return proxy

    if raw_type in ('shadowsocks', 'ss'):
        password = item.get('password') or srv_obj.get('password') or settings.get('password') or ''
        cipher = item.get('cipher') or item.get('method') or srv_obj.get('method') or settings.get('method') or ''
        if not password or not cipher:
            return None
        return {
            'type': 'ss',
            'name': name,
            'server': server,
            'port': port,
            'cipher': cipher,
            'password': password,
            'udp': item.get('udp', True) is not False
        }

    if raw_type in ('hysteria2', 'hysteria'):
        hy_settings = stream.get('hysteriaSettings') or {}
        auth = item.get('password') or settings.get('auth') or hy_settings.get('auth') or ''
        proxy = {
            'type': 'hysteria2',
            'name': name,
            'server': server,
            'port': port,
            'password': auth
        }
        if resolved_sni and resolved_sni != server:
            proxy['sni'] = resolved_sni
        if skip_cert_verify:
            proxy['skip_cert_verify'] = True
        return proxy

    if raw_type == 'wireguard':
        if not settings.get('secretKey') or not wg_peer or not wg_peer.get('publicKey'):
            return None
        raw_addr = settings.get('address')
        addr_val = raw_addr[0] if isinstance(raw_addr, list) and raw_addr else (raw_addr or '10.0.0.2')
        client_ip = str(addr_val).split('/')[0].strip()
        return {
            'type': 'wireguard',
            'name': name,
            'server': server,
            'port': port,
            'ip': client_ip,
            'private_key': settings['secretKey'],
            'public_key': wg_peer['publicKey'],
            'preshared_key': wg_peer.get('preSharedKey') or None,
            'reserved': settings.get('reserved') or None,
            'mtu': settings.get('mtu') or 1420
        }

    if raw_type in ('socks', 'socks5', 'http'):
        srv_users = srv_obj.get('users') or []
        srv_user = srv_users[0] if isinstance(srv_users, list) and srv_users else {}
        return {
            'type': 'http' if raw_type == 'http' else 'socks5',
            'name': name,
            'server': server,
            'port': port,
            'username': item.get('username') or srv_user.get('user') or '',
            'password': item.get('password') or srv_user.get('pass') or '',
            'tls': True if is_tls else False
        }

    if raw_type == 'masque':
        priv = item.get('privateKey') or item.get('private-key') or settings.get('secretKey') or ''
        pub = item.get('publicKey') or item.get('public-key') or settings.get('publicKey') or ''
        if not priv or not pub:
            return None
        return {
            'type': 'masque',
            'name': name,
            'server': server,
            'port': port,
            'private_key': priv,
            'public_key': pub,
            'ip': item.get('ip') or None,
            'ipv6': item.get('ipv6') or None,
            'network': item.get('network') or 'h3',
            'sni': item.get('sni') or None,
            'mtu': item.get('mtu') or None,
            'dns': item.get('dns') if isinstance(item.get('dns'), list) else None,
            'skip_cert_verify': skip_cert_verify or None,
            'udp': item.get('udp', True) is not False
        }

    if raw_type == 'anytls':
        password = item.get('password') or srv_obj.get('password') or settings.get('password') or ''
        if not password:
            return None
        proxy: Dict[str, Any] = {
            'type': 'anytls',
            'name': name,
            'server': server,
            'port': port,
            'password': password,
            'udp': item.get('udp', True) is not False
        }
        if resolved_sni and resolved_sni != server:
            proxy['sni'] = resolved_sni
        if resolved_client_fp:
            proxy['client_fingerprint'] = resolved_client_fp
        if resolved_cert_fp:
            proxy['fingerprint'] = resolved_cert_fp
        if resolved_ncv:
            proxy['name_cert_verify'] = resolved_ncv
        if resolved_ech_cfg:
            proxy['ech_opts'] = {'enable': True, 'config': resolved_ech_cfg}
        if resolved_alpn:
            proxy['alpn'] = resolved_alpn if isinstance(resolved_alpn, list) else [resolved_alpn]
        if skip_cert_verify:
            proxy['skip_cert_verify'] = True
        return proxy

    return None


def _extract_json_proxies(node: Any, fallback_name: str = "") -> List[Dict[str, Any]]:
    out: List[Dict[str, Any]] = []
    if isinstance(node, list):
        for el in node:
            out.extend(_extract_json_proxies(el, fallback_name))
        return out
    if isinstance(node, dict):
        if isinstance(node.get('outbounds'), list):
            item_name = node.get('remarks') or node.get('name') or fallback_name
            for ob in node['outbounds']:
                if isinstance(ob, dict):
                    norm = normalize_json_proxy(ob, item_name)
                    if norm:
                        out.append(norm)
            return out
        norm = normalize_json_proxy(node, fallback_name)
        if norm:
            out.append(norm)
    return out


# --- Universal Ingestion ---
def parse_universal_content(text: str) -> List[Dict[str, Any]]:
    results = []
    text = (text or '').lstrip('\ufeff')
    stripped = text.strip()

    # Auto-decode raw Base64 subscription text
    has_plain = (
        stripped.startswith(('{', '['))
        or '[interface]' in stripped.lower()
        or bool(re.search(r'(?im)^(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus)://', stripped))
        or '<ca>' in stripped
        or 'dev tun' in stripped
    )
    if not has_plain:
        compact = re.sub(r'\s+', '', stripped)
        if re.match(r'^[A-Za-z0-9+/_=-]{16,}$', compact):
            decoded = decode_b64(compact)
            if decoded and (
                decoded.strip().startswith(('{', '['))
                or '[interface]' in decoded.lower()
                or '<ca>' in decoded
                or 'dev tun' in decoded
                or bool(re.search(r'(?i)(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus)://', decoded))
            ):
                text = decoded.strip()
                stripped = text

    # JSON input detection
    json_candidate = re.sub(r'^(?:#[^\r\n]*[\r\n]+)+', '', stripped).strip()
    if json_candidate.startswith('{') or json_candidate.startswith('['):
        try:
            parsed_json = json.loads(json_candidate)
            results.extend(_extract_json_proxies(parsed_json))
            if results or isinstance(parsed_json, list) or (isinstance(parsed_json, dict) and isinstance(parsed_json.get('outbounds'), list)):
                return results
        except Exception:
            pass

    # WireGuard
    if '[Interface]' in text or '[interface]' in text:
        results.extend(parse_wireguard(text))

    # OpenVPN
    if '<ca>' in text or 'dev tun' in text or ('remote ' in text and 'client' in text):
        results.extend(parse_openvpn(text))

    # Line by line URI links
    for line in text.splitlines():
        trimmed = line.strip()
        if not trimmed or trimmed.startswith('#'):
            continue

        if trimmed.startswith('vless://'):
            p = parse_vless(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('vmess://'):
            p = parse_vmess(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('trojan://'):
            p = parse_trojan(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('ss://'):
            p = parse_shadowsocks(trimmed)
            if p: results.append(p)
        elif trimmed.lower().startswith('ssr://'):
            p = parse_ssr(trimmed)
            if p: results.append(p)
        elif trimmed.lower().startswith('hysteria://'):
            p = parse_hysteria_v1(trimmed)
            if p: results.append(p)
        elif re.match(r'^(?:hysteria2|hy2)(?:\+realm)?://', trimmed, re.I):
            p = parse_hysteria2(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('tuic://'):
            p = parse_tuic(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('wireguard://'):
            p = parse_wireguard_link(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('masque://'):
            p = parse_masque(trimmed)
            if p: results.append(p)
        elif re.match(r'^socks[45]?://', trimmed, re.I):
            p = parse_socks(trimmed)
            if p: results.append(p)
        elif trimmed.startswith('anytls://'):
            p = parse_anytls(trimmed)
            if p: results.append(p)
        elif trimmed.lower().startswith('mierus://'):
            results.extend(parse_mieru(trimmed))

    return results

# --- Clash Meta Serializer ---
def serialize_proxy_to_clash(p: Dict[str, Any]) -> str:
    ptype = p.get('type')
    name = p.get('name')
    server = p.get('server')
    port = p.get('port')

    if ptype == 'wireguard':
        awg = p.get('amnezia_options', {})
        allowed_ips = p.get('allowed_ips') or ['0.0.0.0/0']
        allowed_str = ', '.join([f"'{ip.strip(chr(39))}'" for ip in allowed_ips])
        res = f"""  - name: "{name}"
    type: wireguard
    server: {server}
    port: {port}
    ip: {str(p.get('ip', '10.0.0.2')).split('/')[0].strip()}
    private-key: "{p.get('private_key', '')}"
    public-key: "{p.get('public_key', '')}"
    allowed-ips: [{allowed_str}]
    udp: true"""
        if p.get('preshared_key'):
            res += f"""\n    pre-shared-key: "{p['preshared_key']}\""""
        if p.get('reserved'):
            r_val = ', '.join([str(x) for x in p['reserved']]) if isinstance(p['reserved'], list) else p['reserved']
            res += f"""\n    reserved: [{r_val}]"""
        if p.get('mtu'):
            res += f"""\n    mtu: {p['mtu']}"""
        res += "\n    remote-dns-resolve: true\n    dns: [1.1.1.1, 8.8.8.8]"

        # AmneziaWG obfuscation
        awg_num_keys = ('version', 'jc', 'jmin', 'jmax', 's1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4', 'itime', 'rekey-after-time', 'rekey-timeout', 'reject-after-time', 'keepalive-timeout', 'max-handshake-attempts')
        awg_str_keys = ('i1', 'i2', 'i3', 'i4', 'i5', 'j1', 'j2', 'j3', 'header-protection-key', 'content-padding-addition')
        awg_bool_keys = ('random-trailers', 'disable-cookies')
        if any(k in awg and awg[k] != '' for k in awg_num_keys + awg_str_keys + awg_bool_keys):
            res += "\n    amnezia-wg-option:"
            for k in awg_num_keys:
                if k in awg and awg[k] != '':
                    res += f"""\n      {k}: {awg[k]}"""
            for k in awg_str_keys:
                if k in awg and awg[k] != '':
                    clean_v = str(awg[k]).strip("'")
                    res += f"""\n      {k}: '{clean_v}'"""
            for k in awg_bool_keys:
                if k in awg and awg[k] != '':
                    res += f"""\n      {k}: {awg[k]}"""
        return res

    elif ptype == 'openvpn':
        res = f"""  - name: "{name}"
    type: openvpn
    server: {server}
    port: {port}
    proto: {normalize_ovpn_proto(p.get('proto', 'udp'))}"""
        if p.get('dev') and p['dev'] != 'tun':
            res += f"""\n    dev: {p['dev']}"""
        if p.get('username'):
            res += f"""\n    username: "{p['username']}\""""
        if p.get('password'):
            res += f"""\n    password: "{p['password']}\""""
        norm_cipher = normalize_ovpn_cipher(p.get('cipher', ''))
        if norm_cipher:
            res += f"""\n    cipher: {norm_cipher}"""
        if p.get('data_ciphers'):
            valid_dc = [c for c in (normalize_ovpn_cipher(x) for x in p['data_ciphers']) if c]
            if valid_dc:
                dc_items = ', '.join([f'"{c}"' for c in valid_dc])
                res += f"""\n    data-ciphers: [{dc_items}]"""
        norm_fb = normalize_ovpn_cipher(p.get('data_ciphers_fallback', ''))
        if norm_fb:
            res += f"""\n    data-ciphers-fallback: {norm_fb}"""
        norm_auth = normalize_ovpn_auth(p.get('auth', ''))
        if norm_auth:
            res += f"""\n    auth: {norm_auth}"""
        if not p.get('tls_crypt') and not p.get('tls_crypt_v2') and str(p.get('key_direction', '')) in ('0', '1'):
            res += f"""\n    key-direction: "{p['key_direction']}\""""
        if p.get('comp_lzo') in (True, 'yes', 'adaptive'):
            res += """\n    comp-lzo: "yes\""""
        if p.get('ping') and int(p['ping']) > 0:
            res += f"""\n    ping: {int(p['ping'])}"""
        if p.get('ping_restart') and int(p['ping_restart']) > 0:
            res += f"""\n    ping-restart: {int(p['ping_restart'])}"""
        if p.get('tran_window') is not None and int(p['tran_window']) >= 0:
            res += f"""\n    tran-window: {int(p['tran_window'])}"""
        if p.get('handshake_timeout') is not None and int(p['handshake_timeout']) >= 0:
            res += f"""\n    handshake-timeout: {int(p['handshake_timeout'])}"""
        if p.get('mtu'):
            res += f"""\n    mtu: {p['mtu']}"""

        def format_pem(pem: str, key_name: str) -> str:
            lines = ['      ' + l for l in pem.splitlines()]
            return f"\n    {key_name}: |\n" + '\n'.join(lines)

        for pem_key, yaml_key in [('ca', 'ca'), ('cert', 'cert'), ('key', 'key')]:
            if p.get(pem_key):
                res += format_pem(p[pem_key], yaml_key)
        if p.get('tls_crypt_v2'):
            res += format_pem(p['tls_crypt_v2'], 'tls-crypt-v2')
        elif p.get('tls_crypt'):
            res += format_pem(p['tls_crypt'], 'tls-crypt')
        elif p.get('tls_auth'):
            res += format_pem(p['tls_auth'], 'tls-auth')
        return res

    elif ptype == 'vless':
        res = f"""  - name: "{name}"
    type: vless
    server: {server}
    port: {port}
    uuid: {p.get('uuid')}
    udp: true"""
        if p.get('flow'):
            res += f"""\n    flow: {p['flow']}"""
        if p.get('tls'):
            res += f"""\n    tls: true"""
        if p.get('servername'):
            res += f"""\n    servername: {p['servername']}"""
        if p.get('name_cert_verify'):
            res += f"""\n    name-cert-verify: {p['name_cert_verify']}"""
        if p.get('fingerprint'):
            res += f"""\n    fingerprint: "{p['fingerprint']}\""""
        if p.get('client_fingerprint'):
            res += f"""\n    client-fingerprint: {p['client_fingerprint']}"""
        if p.get('skip_cert_verify'):
            res += f"""\n    skip-cert-verify: true"""
        if p.get('ech_opts') and p['ech_opts'].get('enable'):
            res += """\n    ech-opts:\n      enable: true"""
            if p['ech_opts'].get('config'):
                res += f"""\n      config: "{p['ech_opts']['config']}\""""

        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""

        if p.get('reality_opts'):
            res += f"""\n    reality-opts:\n      public-key: {p['reality_opts']['public_key']}"""
            if p['reality_opts'].get('short_id'):
                res += f"""\n      short-id: {p['reality_opts']['short_id']}"""
            if p['reality_opts'].get('spider_x'):
                res += f"""\n      spider-x: "{p['reality_opts']['spider_x']}\""""
            if p['reality_opts'].get('support_x25519mlkem768'):
                res += """\n      support-x25519mlkem768: true"""

        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""

        vless_net = p.get('network') or 'tcp'
        res += f"""\n    network: {vless_net}"""
        if p.get('network'):
            if p['network'] == 'ws' and p.get('ws_opts'):
                res += _serialize_ws_opts(p['ws_opts'])
            elif p['network'] == 'grpc' and p.get('grpc_opts'):
                res += f"""\n    grpc-opts:\n      grpc-service-name: "{p['grpc_opts'].get('grpc_service_name', '')}\""""
            elif p['network'] == 'xhttp' and p.get('xhttp_opts'):
                res += _serialize_xhttp_opts(p['xhttp_opts'])
            elif p['network'] == 'h2' and p.get('h2_opts'):
                res += f"""\n    h2-opts:\n      path: "{p['h2_opts'].get('path', '/')}\""""
                if p['h2_opts'].get('host'):
                    hosts_str = ', '.join([f'"{h}"' for h in p['h2_opts']['host']])
                    res += f"""\n      host: [{hosts_str}]"""
            elif p['network'] == 'http' and p.get('http_opts'):
                ho = p['http_opts']
                paths_str = ', '.join([f'"{hp}"' for hp in (ho.get('path') or ['/'])])
                res += """\n    http-opts:"""
                if ho.get('method'):
                    res += f"""\n      method: {ho['method']}"""
                res += f"""\n      path: [{paths_str}]"""
                if ho.get('headers') and ho['headers'].get('Host'):
                    h_hosts = ', '.join([f'"{hh}"' for hh in ho['headers']['Host']])
                    res += f"""\n      headers:\n        Host: [{h_hosts}]"""

        if p.get('encryption'):
            res += f"""\n    encryption: "{p['encryption']}\""""

        if p.get('packet_encoding'):
            res += f"""\n    packet-encoding: {p['packet_encoding']}"""

        return res

    elif ptype == 'vmess':
        res = f"""  - name: "{name}"
    type: vmess
    server: {server}
    port: {port}
    uuid: {p.get('uuid')}
    alterId: {p.get('alter_id', 0)}
    cipher: {p.get('cipher', 'auto')}
    udp: true"""
        if p.get('tls'):
            res += f"""\n    tls: true"""
        if p.get('servername'):
            res += f"""\n    servername: {p['servername']}"""
        if p.get('name_cert_verify'):
            res += f"""\n    name-cert-verify: {p['name_cert_verify']}"""
        if p.get('fingerprint'):
            res += f"""\n    fingerprint: "{p['fingerprint']}\""""
        if p.get('client_fingerprint'):
            res += f"""\n    client-fingerprint: {p['client_fingerprint']}"""
        if p.get('skip_cert_verify'):
            res += f"""\n    skip-cert-verify: true"""
        if p.get('ech_opts') and p['ech_opts'].get('enable'):
            res += """\n    ech-opts:\n      enable: true"""
            if p['ech_opts'].get('config'):
                res += f"""\n      config: "{p['ech_opts']['config']}\""""

        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""
        if p.get('reality_opts'):
            res += f"""\n    reality-opts:\n      public-key: {p['reality_opts']['public_key']}"""
            if p['reality_opts'].get('short_id'):
                res += f"""\n      short-id: {p['reality_opts']['short_id']}"""
            if p['reality_opts'].get('spider_x'):
                res += f"""\n      spider-x: "{p['reality_opts']['spider_x']}\""""
            if p['reality_opts'].get('support_x25519mlkem768'):
                res += """\n      support-x25519mlkem768: true"""

        if p.get('network'):
            res += f"""\n    network: {p['network']}"""
            if p['network'] == 'ws' and p.get('ws_opts'):
                res += _serialize_ws_opts(p['ws_opts'])
            elif p['network'] == 'grpc' and p.get('grpc_opts'):
                res += f"""\n    grpc-opts:\n      grpc-service-name: "{p['grpc_opts'].get('grpc_service_name', '')}\""""
            elif p['network'] == 'xhttp' and p.get('xhttp_opts'):
                res += _serialize_xhttp_opts(p['xhttp_opts'])
            elif p['network'] == 'h2' and p.get('h2_opts'):
                res += f"""\n    h2-opts:\n      path: "{p['h2_opts'].get('path', '/')}\""""
                if p['h2_opts'].get('host'):
                    hosts_str = ', '.join([f'"{h}"' for h in p['h2_opts']['host']])
                    res += f"""\n      host: [{hosts_str}]"""
            elif p['network'] == 'http' and p.get('http_opts'):
                ho = p['http_opts']
                paths_str = ', '.join([f'"{hp}"' for hp in (ho.get('path') or ['/'])])
                res += """\n    http-opts:"""
                if ho.get('method'):
                    res += f"""\n      method: {ho['method']}"""
                res += f"""\n      path: [{paths_str}]"""
                if ho.get('headers') and ho['headers'].get('Host'):
                    h_hosts = ', '.join([f'"{hh}"' for hh in ho['headers']['Host']])
                    res += f"""\n      headers:\n        Host: [{h_hosts}]"""

        if p.get('packet_encoding'):
            res += f"""\n    packet-encoding: {p['packet_encoding']}"""

        return res

    elif ptype == 'trojan':
        res = f"""  - name: "{name}"
    type: trojan
    server: {server}
    port: {port}
    password: {p.get('password')}
    udp: true"""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        if p.get('name_cert_verify'):
            res += f"""\n    name-cert-verify: {p['name_cert_verify']}"""
        if p.get('skip_cert_verify'):
            res += f"""\n    skip-cert-verify: true"""
        if p.get('fingerprint'):
            res += f"""\n    fingerprint: "{p['fingerprint']}\""""
        if p.get('client_fingerprint'):
            res += f"""\n    client-fingerprint: {p['client_fingerprint']}"""
        if p.get('ech_opts') and p['ech_opts'].get('enable'):
            res += """\n    ech-opts:\n      enable: true"""
            if p['ech_opts'].get('config'):
                res += f"""\n      config: "{p['ech_opts']['config']}\""""
        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""

        if p.get('network'):
            res += f"""\n    network: {p['network']}"""
            if p['network'] == 'ws' and p.get('ws_opts'):
                res += _serialize_ws_opts(p['ws_opts'])
            elif p['network'] == 'grpc' and p.get('grpc_opts'):
                res += f"""\n    grpc-opts:\n      grpc-service-name: "{p['grpc_opts'].get('grpc_service_name', '')}\""""
            elif p['network'] == 'xhttp' and p.get('xhttp_opts'):
                res += _serialize_xhttp_opts(p['xhttp_opts'])
            elif p['network'] == 'h2' and p.get('h2_opts'):
                res += f"""\n    h2-opts:\n      path: "{p['h2_opts'].get('path', '/')}\""""
                if p['h2_opts'].get('host'):
                    hosts_str = ', '.join([f'"{h}"' for h in p['h2_opts']['host']])
                    res += f"""\n      host: [{hosts_str}]"""
            elif p['network'] == 'http' and p.get('http_opts'):
                ho = p['http_opts']
                paths_str = ', '.join([f'"{hp}"' for hp in (ho.get('path') or ['/'])])
                res += """\n    http-opts:"""
                if ho.get('method'):
                    res += f"""\n      method: {ho['method']}"""
                res += f"""\n      path: [{paths_str}]"""
                if ho.get('headers') and ho['headers'].get('Host'):
                    h_hosts = ', '.join([f'"{hh}"' for hh in ho['headers']['Host']])
                    res += f"""\n      headers:\n        Host: [{h_hosts}]"""

        return res

    elif ptype == 'ss':
        res = f"""  - name: "{name}"
    type: ss
    server: {server}
    port: {port}
    cipher: {p.get('cipher')}
    password: "{p.get('password')}"
    udp: true"""
        if p.get('udp_over_tcp'):
            res += """\n    udp-over-tcp: true"""
        if p.get('plugin'):
            res += f"""\n    plugin: {p['plugin']}"""
            if p.get('plugin_opts'):
                res += f"""\n    plugin-opts:"""
                for k, v in p['plugin_opts'].items():
                    res += f"""\n      {k}: {v}"""
        return res

    elif ptype == 'ssr':
        res = f"""  - name: "{name}"
    type: ssr
    server: {server}
    port: {port}
    cipher: {p.get('cipher')}
    password: "{p.get('password', '')}"
    obfs: {p.get('obfs')}
    protocol: {p.get('protocol')}
    udp: true"""
        if p.get('obfs_param'):
            res += f"""\n    obfs-param: "{p['obfs_param']}\""""
        if p.get('protocol_param'):
            res += f"""\n    protocol-param: "{p['protocol_param']}\""""
        return res

    elif ptype == 'hysteria':
        res = f"""  - name: "{name}"
    type: hysteria
    server: {server}
    port: {port}"""
        if p.get('auth_str'):
            res += f"""\n    auth-str: "{p['auth_str']}\""""
        if p.get('protocol'):
            res += f"""\n    protocol: {p['protocol']}"""
        if p.get('up'):
            res += f"""\n    up: "{p['up']}\""""
        if p.get('down'):
            res += f"""\n    down: "{p['down']}\""""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        if p.get('obfs'):
            res += f"""\n    obfs: "{p['obfs']}\""""
        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""
        if p.get('skip_cert_verify'):
            res += """\n    skip-cert-verify: true"""
        return res

    elif ptype == 'hysteria2':
        res = f"""  - name: "{name}"
    type: hysteria2
    server: {server}
    port: {port}"""
        if p.get('password'):
            res += f"""\n    password: {p['password']}"""
        if p.get('up'):
            res += f"""\n    up: "{p['up']}\""""
        if p.get('down'):
            res += f"""\n    down: "{p['down']}\""""
        if p.get('ports'):
            res += f"""\n    ports: {p['ports']}"""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        if p.get('name_cert_verify'):
            res += f"""\n    name-cert-verify: {p['name_cert_verify']}"""
        if p.get('fingerprint'):
            res += f"""\n    fingerprint: "{p['fingerprint']}\""""
        if p.get('skip_cert_verify'):
            res += f"""\n    skip-cert-verify: true"""
        if p.get('ech_opts') and p['ech_opts'].get('enable'):
            res += """\n    ech-opts:\n      enable: true"""
            if p['ech_opts'].get('config'):
                res += f"""\n      config: "{p['ech_opts']['config']}\""""
        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""
        if p.get('obfs'):
            res += f"""\n    obfs: {p['obfs']}"""
            if p.get('obfs_password'):
                res += f"""\n    obfs-password: {p['obfs_password']}"""
            if p.get('obfs_min_packet_size') is not None:
                res += f"""\n    obfs-min-packet-size: {p['obfs_min_packet_size']}"""
            if p.get('obfs_max_packet_size') is not None:
                res += f"""\n    obfs-max-packet-size: {p['obfs_max_packet_size']}"""
        if p.get('realm_opts') and p['realm_opts'].get('enable'):
            ro = p['realm_opts']
            res += """\n    realm-opts:\n      enable: true"""
            if ro.get('server_url'):
                res += f"""\n      server-url: "{ro['server_url']}\""""
            if ro.get('token'):
                res += f"""\n      token: "{ro['token']}\""""
            if ro.get('realm_id'):
                res += f"""\n      realm-id: "{ro['realm_id']}\""""
            if ro.get('stun_servers'):
                stuns = ', '.join([f'"{s}"' for s in ro['stun_servers']])
                res += f"""\n      stun-servers: [{stuns}]"""
        return res

    elif ptype == 'tuic':
        alpn_str = ', '.join([f'"{a}"' for a in p.get('alpn', ['h3'])])
        res = f"""  - name: "{name}"
    type: tuic
    server: {server}
    port: {port}
    uuid: {p.get('uuid')}
    password: {p.get('password')}"""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        res += f"""\n    alpn: [{alpn_str}]"""
        if p.get('congestion_controller'):
            res += f"""\n    congestion-controller: {p['congestion_controller']}"""
        if p.get('udp_relay_mode'):
            res += f"""\n    udp-relay-mode: {p['udp_relay_mode']}"""
        if p.get('disable_sni'):
            res += """\n    disable-sni: true"""
        if p.get('skip_cert_verify'):
            res += """\n    skip-cert-verify: true"""
        return res

    elif ptype in ('socks5', 'http'):
        res = f"""  - name: "{name}"
    type: {ptype}
    server: {server}
    port: {port}"""
        if p.get('username'):
            res += f"""\n    username: "{p['username']}\""""
        if p.get('password'):
            res += f"""\n    password: "{p['password']}\""""
        if p.get('tls'):
            res += """\n    tls: true"""
        if ptype == 'socks5':
            res += """\n    udp: true"""
        return res

    elif ptype == 'masque':
        res = f"""  - name: "{name}"
    type: masque
    server: {server}
    port: {port}
    private-key: "{p.get('private_key', '')}"
    public-key: "{p.get('public_key', '')}\""""
        if p.get('ip'):
            res += f"""\n    ip: {p['ip']}"""
        if p.get('ipv6'):
            res += f"""\n    ipv6: {p['ipv6']}"""
        if p.get('network'):
            res += f"""\n    network: {p['network']}"""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        if p.get('mtu'):
            res += f"""\n    mtu: {p['mtu']}"""
        if p.get('skip_cert_verify'):
            res += """\n    skip-cert-verify: true"""
        if p.get('dns'):
            dns_str = ', '.join(p['dns'])
            res += f"""\n    remote-dns-resolve: true\n    dns: [{dns_str}]"""
        res += f"""\n    udp: {str(p.get('udp', True)).lower()}"""
        return res

    elif ptype == 'anytls':
        res = f"""  - name: "{name}"
    type: anytls
    server: {server}
    port: {port}
    password: "{p.get('password', '')}"
    udp: {str(p.get('udp', True)).lower()}"""
        if p.get('sni'):
            res += f"""\n    sni: {p['sni']}"""
        if p.get('client_fingerprint'):
            res += f"""\n    client-fingerprint: {p['client_fingerprint']}"""
        if p.get('fingerprint'):
            res += f"""\n    fingerprint: "{p['fingerprint']}\""""
        if p.get('name_cert_verify'):
            res += f"""\n    name-cert-verify: {p['name_cert_verify']}"""
        if p.get('skip_cert_verify'):
            res += """\n    skip-cert-verify: true"""
        if p.get('ech_opts') and p['ech_opts'].get('enable'):
            res += """\n    ech-opts:\n      enable: true"""
            if p['ech_opts'].get('config'):
                res += f"""\n      config: "{p['ech_opts']['config']}\""""
        if p.get('alpn'):
            alpn_items = ', '.join([f'"{a}"' for a in p['alpn']])
            res += f"""\n    alpn: [{alpn_items}]"""
        return res

    elif ptype == 'mieru':
        res = f"""  - name: "{name}"
    type: mieru
    server: {server}"""
        if p.get('port'):
            res += f"""\n    port: {p['port']}"""
        if p.get('port_range'):
            res += f"""\n    port-range: "{p['port_range']}\""""
        res += f"""\n    transport: {p.get('transport', 'TCP')}
    udp: true
    username: "{p.get('username', '')}"
    password: "{p.get('password', '')}\""""
        if p.get('multiplexing'):
            res += f"""\n    multiplexing: {p['multiplexing']}"""
        if p.get('handshake_mode'):
            res += f"""\n    handshake-mode: {p['handshake_mode']}"""
        if p.get('traffic_pattern'):
            res += f"""\n    traffic-pattern: {p['traffic_pattern']}"""
        return res

    return f"# Unsupported type: {ptype}"

# --- Clash Meta YAML Generator ---
def _is_valid_hostname(host: str) -> bool:
    if not host or len(host) > 253 or '.' not in host:
        return False
    labels = host.split('.')
    for lbl in labels:
        if not lbl or len(lbl) > 63 or not re.match(r'^[a-zA-Z0-9-]+$', lbl) or lbl.startswith('-') or lbl.endswith('-'):
            return False
    tld = labels[-1]
    return bool(re.match(r'^[a-zA-Z0-9]{2,}$', tld)) and not tld.isdigit()


def parse_bypass_entry(raw: str) -> Dict[str, Any]:
    trimmed = (raw or '').strip()
    if not trimmed:
        return {'empty': True}
    if re.search(r'[\s,]', trimmed):
        return {'error': 'Enter a single IP, CIDR, domain, or URL'}

    if re.match(r'^https?://', trimmed, re.IGNORECASE):
        try:
            u = urlparse(trimmed)
            host = (u.hostname or '').rstrip('.').lower()
            try:
                ipaddress.IPv4Address(host)
                return {'rule': f'IP-CIDR,{host}/32,DIRECT,no-resolve', 'fake_ip_filter': None}
            except ValueError:
                pass
            if _is_valid_hostname(host):
                return {'rule': f'DOMAIN-SUFFIX,{host},DIRECT', 'fake_ip_filter': f'+.{host}'}
            return {'error': 'URL does not contain a valid hostname or IP'}
        except Exception:
            return {'error': 'Invalid URL format'}

    if re.match(r'^\d{1,3}(\.\d{1,3}){3}(/\d{1,2})?$', trimmed):
        try:
            if '/' in trimmed:
                net = ipaddress.IPv4Network(trimmed, strict=False)
                return {'rule': f'IP-CIDR,{trimmed},DIRECT,no-resolve', 'fake_ip_filter': None}
            ip = ipaddress.IPv4Address(trimmed)
            return {'rule': f'IP-CIDR,{ip}/32,DIRECT,no-resolve', 'fake_ip_filter': None}
        except ValueError:
            return {'error': 'Invalid IPv4 or CIDR'}

    if ':' in trimmed:
        try:
            if '/' in trimmed:
                ipaddress.IPv6Network(trimmed, strict=False)
                return {'rule': f'IP-CIDR6,{trimmed},DIRECT,no-resolve', 'fake_ip_filter': None}
            ip = ipaddress.IPv6Address(trimmed)
            return {'rule': f'IP-CIDR6,{ip}/128,DIRECT,no-resolve', 'fake_ip_filter': None}
        except ValueError:
            return {'error': 'Invalid IPv6 or CIDR'}

    if trimmed.startswith('='):
        host = trimmed[1:].rstrip('.').lower()
        if not _is_valid_hostname(host):
            return {'error': 'Invalid domain after "="'}
        return {'rule': f'DOMAIN,{host},DIRECT', 'fake_ip_filter': host}

    if '*' in trimmed or '?' in trimmed:
        wc = trimmed.rstrip('.').lower()
        if '.' not in wc or re.search(r'[^a-z0-9.*?_-]', wc):
            return {'error': 'Invalid wildcard domain pattern'}
        return {'rule': f'DOMAIN-WILDCARD,{wc},DIRECT', 'fake_ip_filter': wc}

    clean_host = re.sub(r'^\+\.', '', trimmed).rstrip('.').lower()
    if _is_valid_hostname(clean_host):
        return {'rule': f'DOMAIN-SUFFIX,{clean_host},DIRECT', 'fake_ip_filter': f'+.{clean_host}'}

    return {'error': 'Invalid IP, CIDR, domain, or URL'}


def collect_custom_bypass(raw_items: Optional[List[str]]) -> Dict[str, List[str]]:
    rules: List[str] = []
    fake_ip_filters: List[str] = []
    seen_rules = set()
    seen_filters = set()
    for item in (raw_items or []):
        res = parse_bypass_entry(item)
        if res.get('rule') and res['rule'] not in seen_rules:
            seen_rules.add(res['rule'])
            rules.append(res['rule'])
            flt = res.get('fake_ip_filter')
            if flt and flt not in seen_filters:
                seen_filters.add(flt)
                fake_ip_filters.append(flt)
    return {'rules': rules, 'fake_ip_filters': fake_ip_filters}


def generate_clash_yaml(
    raw_proxies: List[Dict[str, Any]],
    enable_iran: bool = True,
    dns_mode: str = "redir-host-proxy",
    main_dns: str = "https://my.ublockdns.com/b6xylfcw",
    proxy_server_dns: str = "1.1.1.1, 8.8.8.8",
    bootstrap_dns: str = "1.1.1.1, 1.0.0.1",
    direct_dns: str = "system",
    custom_bypass: Optional[List[str]] = None
) -> str:
    bypass_data = collect_custom_bypass(custom_bypass)
    custom_bypass_rules = bypass_data['rules']
    custom_fake_ip_filters = bypass_data['fake_ip_filters']
    reserved_clash_names = {"DIRECT", "REJECT", "REJECT-DROP", "PASS", "COMPATIBLE", "PROXY", "AUTO"}
    used_names = set()
    name_counts = {}
    proxies = []

    for p in raw_proxies:
        base_name = detect_country_and_name(p.get('name', ''), f"{p.get('server')}:{p.get('port')}").strip() or "Proxy"
        if base_name.upper() in reserved_clash_names:
            base_name = f"{base_name} Node"

        candidate = base_name
        if candidate.lower() in used_names:
            n = name_counts.get(base_name, 1) + 1
            while f"{base_name} {n}".lower() in used_names:
                n += 1
            name_counts[base_name] = n
            candidate = f"{base_name} {n}"
        elif base_name not in name_counts:
            name_counts[base_name] = 1
        used_names.add(candidate.lower())
        node_name = candidate

        p_copy = dict(p)
        p_copy['name'] = node_name
        proxies.append(p_copy)

    proxies_yaml = "\n\n".join([serialize_proxy_to_clash(p) for p in proxies])
    proxy_names = [p['name'] for p in proxies]
    group_items = "\n".join([f'      - "{n}"' for n in proxy_names])

    # Proxy server DNS items
    proxy_server_items = "\n".join([f"    - {d.strip()}" for d in proxy_server_dns.split(',') if d.strip()])
    # Bootstrap DNS items
    bootstrap_items = "\n".join([f"    - {d.strip()}" for d in bootstrap_dns.split(',') if d.strip()])
    # Direct DNS items
    direct_items = "\n".join([f"    - {d.strip()}" for d in direct_dns.split(',') if d.strip()])

    # Main DNS handling
    main_list = [d.strip() for d in main_dns.split(',') if d.strip()]
    if not main_list:
        main_list = ["https://my.ublockdns.com/b6xylfcw"]

    if dns_mode == "redir-host-proxy":
        main_dns_formatted = "\n".join([f"    - '{d}'" if '#' in d else f"    - '{d}#PROXY'" for d in main_list])
    else:
        main_dns_formatted = "\n".join([f"    - {d}" for d in main_list])

    if dns_mode == "fake-ip":
        dns_block = f"""dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
{bootstrap_items}

  # Upstream encrypted DNS queries
  nameserver:
{main_dns_formatted}

  # Proxy server domain resolution (avoids chicken-and-egg lockups)
  proxy-server-nameserver:
{proxy_server_items}

  # Direct traffic uses local device DNS
  direct-nameserver:
{direct_items}

  # Split-DNS: Ensure Iranian domestic domains resolve via direct DNS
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
    - 'speedtest.net'{chr(10) + chr(10).join([f"    - '{f}'" for f in custom_fake_ip_filters]) if custom_fake_ip_filters else ''}"""
    elif dns_mode == "redir-host-proxy":
        dns_block = f"""dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: redir-host

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
{bootstrap_items}

  # All international DNS queries routed through the PROXY tunnel
  nameserver:
{main_dns_formatted}

  # Proxy server domain resolution (avoids chicken-and-egg lockups)
  proxy-server-nameserver:
{proxy_server_items}

  # Direct traffic uses local device DNS
  direct-nameserver:
{direct_items}

  # Split-DNS: Ensure Iranian domestic domains resolve via direct DNS
  nameserver-policy:
    '+.ir':
      - system"""
    else:
        dns_block = f"""dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: redir-host

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
{bootstrap_items}

  # Upstream encrypted DNS queries
  nameserver:
{main_dns_formatted}

  # Proxy server domain resolution
  proxy-server-nameserver:
{proxy_server_items}

  # Direct traffic uses local device DNS
  direct-nameserver:
{direct_items}

  # Split-DNS: Ensure Iranian domestic domains resolve via direct DNS
  nameserver-policy:
    '+.ir':
      - system"""

    rule_providers_yaml = ""
    rules_yaml = ""

    custom_bypass_block = ("\n" + "\n".join([f"  - {r}" for r in custom_bypass_rules])) if custom_bypass_rules else ""

    if enable_iran:
        rule_providers_yaml = """rule-providers:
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
    interval: 86400"""

        rules_yaml = f"""rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve
  - RULE-SET,ads-persian,REJECT
  - RULE-SET,ads-all,REJECT
  - RULE-SET,malware,REJECT
  - RULE-SET,phishing,REJECT
  - RULE-SET,cryptominers,REJECT{custom_bypass_block}
  - RULE-SET,apps,DIRECT
  - RULE-SET,ir,DIRECT
  - RULE-SET,arvancloud,DIRECT
  - RULE-SET,derakcloud,DIRECT
  - RULE-SET,iranserver,DIRECT
  - RULE-SET,parspack,DIRECT
  - RULE-SET,ircidr,DIRECT
  - GEOIP,IR,DIRECT,no-resolve
  - RULE-SET,irasn,DIRECT
  - MATCH,PROXY"""
    else:
        rules_yaml = f"""rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,100.64.0.0/10,DIRECT,no-resolve{custom_bypass_block}
  - MATCH,PROXY"""

    auto_group_yaml = ""
    if len(proxies) > 1:
        auto_group_yaml = f"""
  - name: "AUTO"
    type: url-test
    url: http://cp.cloudflare.com/generate_204
    interval: 300
    tolerance: 50
    proxies:
{group_items}"""

    output = f"""# Universal Clash / Mihomo Configuration
# Generated with Iran routing + Ad blocking: {'Enabled' if enable_iran else 'Disabled'}
# DNS Resolution Mode: {dns_mode}

mixed-port: 7890
allow-lan: false
bind-address: '*'
mode: rule
log-level: info
unified-delay: true
tcp-concurrent: true
ipv6: false

{dns_block}

profile:
  store-selected: true
  store-fake-ip: {str(dns_mode == 'fake-ip').lower()}

proxies:
{proxies_yaml}

proxy-groups:
  - name: "PROXY"
    type: select
    proxies:
{group_items}
      - DIRECT{auto_group_yaml}

{rule_providers_yaml + chr(10) + chr(10) if rule_providers_yaml else ''}{rules_yaml}
"""
    return output

def main():
    parser = argparse.ArgumentParser(description="Universal Proxy Converter to Clash Meta (Mihomo Core). Supports WireGuard, OpenVPN, VLESS, VMess, Trojan, SS, Hy2, TUIC.")
    parser.add_argument("-i", "--input", required=True, help="Path to config file (.conf, .ovpn, .txt), proxy links file, or directory")
    parser.add_argument("-o", "--output", default="clash_config.yaml", help="Output YAML file path (default: clash_config.yaml)")
    parser.add_argument("--no-iran", action="store_true", help="Disable Iran routing & Adblock rules")
    parser.add_argument("--dns-mode", choices=['fake-ip', 'redir-host-proxy', 'redir-host-direct'], default="redir-host-proxy", help="DNS mode: redir-host-proxy (default, tunnel-routed DoH), fake-ip (zero-leak remote DNS), redir-host-direct")
    parser.add_argument("--dns", default="https://my.ublockdns.com/b6xylfcw", help="Main DNS URL or comma-separated list")
    parser.add_argument("--proxy-dns", default="1.1.1.1, 8.8.8.8", help="Proxy server DNS for resolving proxy endpoints")
    parser.add_argument("--bootstrap", default="1.1.1.1, 1.0.0.1", help="Bootstrap DNS servers")
    parser.add_argument("--direct-dns", default="system", help="Direct DNS server for domestic Iranian traffic")
    parser.add_argument("--bypass", action="append", default=[], help="Custom IP, CIDR, domain, or URL to route DIRECT (repeatable)")
    parser.add_argument("--awg-profile", choices=['auto', 'light', 'heavy', 'v2', 'v3'], default="auto", help="AmneziaWG DPI profile for WireGuard nodes (default: auto)")
    parser.add_argument("--ovpn-user", default="", help="Fallback OpenVPN username if not embedded in .ovpn")
    parser.add_argument("--ovpn-pass", default="", help="Fallback OpenVPN password if not embedded in .ovpn")

    args = parser.parse_args()

    contents = []
    if os.path.isfile(args.input):
        with open(args.input, 'r', encoding='utf-8-sig') as f:
            base = os.path.basename(args.input)
            contents.append(f"#{base}\n" + f.read())
    elif os.path.isdir(args.input):
        for fname in os.listdir(args.input):
            if fname.endswith(('.conf', '.ovpn', '.txt', '.json')):
                fpath = os.path.join(args.input, fname)
                with open(fpath, 'r', encoding='utf-8-sig') as f:
                    contents.append(f"#{fname}\n" + f.read())

    if not contents:
        print("Error: No valid configuration files found.", file=sys.stderr)
        sys.exit(1)

    all_proxies = []
    for c in contents:
        all_proxies.extend(parse_universal_content(c))

    if args.ovpn_user or args.ovpn_pass:
        for p in all_proxies:
            if p.get('type') == 'openvpn':
                if not p.get('username') and args.ovpn_user:
                    p['username'] = args.ovpn_user
                if not p.get('password') and args.ovpn_pass:
                    p['password'] = args.ovpn_pass

    awg_presets = {
        'light': {'jc': 3, 'jmin': 1, 'jmax': 3, 's1': 0, 's2': 0, 'h1': 1, 'h2': 2, 'h3': 3, 'h4': 4, 'i1': DEFAULT_I1},
        'heavy': {'jc': 5, 'jmin': 10, 'jmax': 40, 's1': 0, 's2': 0, 'h1': 1, 'h2': 2, 'h3': 3, 'h4': 4, 'i1': DEFAULT_I1},
        'v2': {'jc': 5, 'jmin': 10, 'jmax': 50, 's1': 0, 's2': 0, 'h1': 1, 'h2': 2, 'h3': 3, 'h4': 4, 'i1': DEFAULT_I1},
        'v3': {'version': 3, 'jc': 4, 'jmin': 5, 'jmax': 35, 's1': 0, 's2': 0, 'h1': 1, 'h2': 2, 'h3': 3, 'h4': 4, 'content-padding-addition': '0-32', 'random-trailers': 'true', 'i1': DEFAULT_I1},
    }
    if args.awg_profile != 'auto':
        preset_opts = awg_presets[args.awg_profile]
        for p in all_proxies:
            if p.get('type') == 'wireguard':
                merged = dict(preset_opts)
                merged.update({k: v for k, v in (p.get('amnezia_options') or {}).items() if k not in ('jc', 'jmin', 'jmax') and v != ''})
                p['amnezia_options'] = merged

    if not all_proxies:
        print("Error: No valid proxies found in input files.", file=sys.stderr)
        sys.exit(1)

    print(f"Loaded {len(all_proxies)} proxy node(s).")
    for idx, p in enumerate(all_proxies):
        print(f"  [{idx+1}] {p.get('type', 'proxy').upper()}: {p.get('name', 'node')} ({p.get('server')}:{p.get('port')})")

    yaml_res = generate_clash_yaml(
        all_proxies,
        enable_iran=not args.no_iran,
        dns_mode=args.dns_mode,
        main_dns=args.dns,
        proxy_server_dns=args.proxy_dns,
        bootstrap_dns=args.bootstrap,
        direct_dns=args.direct_dns,
        custom_bypass=args.bypass
    )

    with open(args.output, 'w', encoding='utf-8') as f:
        f.write(yaml_res)

    print(f"\nSuccessfully generated Clash Meta config: {args.output}")

if __name__ == '__main__':
    main()
