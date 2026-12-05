# Universal Proxy Converter to Clash Meta (Mihomo Core)
## Comprehensive Technical Documentation & Architecture Reference

Welcome to the technical documentation of the **Universal Proxy Converter to Clash Meta / Mihomo Core** suite. This repository houses an advanced, client-side, zero-telemetry conversion engine designed to transform **WireGuard**, **AmneziaWG**, **OpenVPN (.ovpn)**, and modern **V2Ray URI links** (**VLESS Reality/WS/gRPC**, **VMess**, **Trojan**, **Shadowsocks**, **Hysteria 2**, **TUIC**) into enterprise-grade Clash Meta (Mihomo Core) YAML configurations, native AmneziaWG `.conf` files, and WireSock client configurations.

The system is purpose-built to circumvent modern Deep Packet Inspection (DPI) censorship systems (such as those deployed in Iran, Russia, and China) while optimizing routing, split-tunneling, ad-blocking, and DNS privacy.

---

## 📑 Documentation Index

| Document | Topic | Key Contents |
| :--- | :--- | :--- |
| [**01. Architecture Overview**](01-architecture.md) | System Design & Workflow | Client-side execution model, zero-knowledge security, event lifecycle, and multi-protocol dataflow. |
| [**02. WireGuard Parser Specification**](02-wireguard-parsing.md) | INI Grammar & Extraction | Lexing, section state machines, multi-config segmentation, metadata extraction, and comment parsing. |
| [**03. DPI Circumvention & AmneziaWG**](03-dpi-circumvention-amneziawg.md) | Protocol Obfuscation Mechanics | WireGuard DPI fingerprinting vulnerabilities, `Jc`/`Jmin`/`Jmax` junk packets, `S1`/`S2`/`H1`-`H4` headers, and `I1` init payload injection. |
| [**04. Clash Mihomo Generation**](04-clash-mihomo-generation.md) | Clash Meta / Mihomo Core Schema | Complete multi-protocol schema generation (WireGuard, OpenVPN, VLESS Reality, VMess, Trojan, SS, Hy2, TUIC), encrypted DNS hierarchy (NextDNS/DoH), `PROXY` & `AUTO` groups, Chocolate4U Iran routing rulesets. |
| [**05. Native AWG & WireSock Builders**](05-amneziawg-and-wiresock-generation.md) | Alternative Output Formats | Native AmneziaWG `.conf` formatting (v4.8+), WireSock Windows service schema, tabbed UI rendering, and client-side ZIP packaging. |
| [**06. Geo-Detection & Naming Engine**](06-geo-detection-naming.md) | Node Identification & De-duping | Privado VPN naming grammar, IATA airport code translation (e.g., `rix` → Latvia 🇱🇻), ISO country flags, and collision handling. |
| [**07. UI/UX & Design System**](07-ui-ux-and-theme-system.md) | Frontend Engineering & Theme | `#53EAFD` Electric Cyan design language, CSS custom property theming, `Josefin Sans` typography, responsive two-column grid, and protocol badge indicators. |

---

## ⚡ Key Highlights & Capabilities

```mermaid
flowchart LR
    A["Raw WireGuard / AWG<br>(.conf, text, .zip)"] --> B["Lexer & Parser Engine"]
    B --> C["IATA Geo-Resolver & Brand Tagger"]
    C --> D["AmneziaWG Obfuscator Engine"]
    D --> E1["Clash / Mihomo Core YAML<br>(Iran Routing + NextDNS)"]
    D --> E2["Native AmneziaWG .conf<br>(v4.8.11+ Syntax)"]
    D --> E3["WireSock Windows .conf"]
```

### 1. High-Performance Client-Side Conversion
- **Zero-Knowledge Privacy:** 100% in-browser processing. Cryptographic private keys and server endpoints never leave the user's browser runtime.
- **Batch Archive Processing:** Seamlessly ingests multi-config `.zip` archives directly in memory using offline bundled `JSZip`.
- **Hybrid Platform Support:** Provides both an interactive web application (`index.html`, `script.js`, `styles.css`) and a standalone headless Python CLI tool (`converter.py`).

### 2. Robust DPI Circumvention
- Implements full support for **AmneziaWG v1.5 obfuscation protocol** (including the massive 1,500+ character `I1` handshake init payload).
- Provides instant presets (**Light**, **Heavy**, **Custom Parameters**) to inject arbitrary junk packets (`Jc`, `Jmin`, `Jmax`) and randomize handshake packet sizes (`S1`, `S2`, `H1`-`H4`).

### 3. Enterprise Clash Meta (Mihomo Core) Configuration
- Standardized port layout (`mixed-port: 7890`).
- Multi-tier DNS resolver architecture featuring:
  - System bootstrap DNS (`default-nameserver`).
  - Encrypted DNS-over-HTTPS (`nameserver`: NextDNS, Cloudflare, Quad9, WireGuard internal DNS, or Custom).
  - Split-horizon direct resolver (`direct-nameserver: system`).
- Complete integration with **Chocolate4U Iran Routing Rulesets** (`format: yaml`):
  - Automatically isolates domestic Iranian apps, domains, cloud CDNs, IP ranges, and ASNs (`apps.yaml`, `ir.yaml`, `arvancloud.yaml`, `derakcloud.yaml`, `iranserver.yaml`, `parspack.yaml`, `ircidr.yaml`, `irasn.yaml`) and routes them `DIRECT`.
  - Proactively blocks Persian & global ads, malware, phishing, and cryptominers (`ads.yaml`, `category-ads-all.yaml`, `malware.yaml`, `phishing.yaml`, `cryptominers.yaml`).
  - Supports dynamic **Custom Bypass Rules** (IPv4, CIDR, IPv6, domains, wildcards, URLs) with real-time validation.
- Intelligent proxy group orchestration:
  - Interactive manual selection group (`PROXY`).
  - Automated low-latency failover group (`AUTO` URL-Test with Cloudflare health-checks).

### 4. Intelligent Geo-Detection
- Proprietary Privado VPN parser recognizing IATA airport codes in hostnames (e.g., `privado.rix-003` → `🇱🇻 Privado Latvia`).
- Built-in disambiguation engine preventing duplicate proxy naming collisions inside Clash (`🇱🇻 Privado Latvia`, `🇱🇻 Privado Latvia 2`, etc.).

---

## 🚀 Quick Start Guide

### Web Application
1. Open `index.html` in any modern web browser (Chrome, Firefox, Brave, Safari, Edge).
2. Drag and drop `.conf` files or a `.zip` archive onto the upload zone, or paste raw WireGuard text into the input field.
3. Configure your desired **Output Format** (Clash, AmneziaWG, or WireSock) and customize your **DNS** and **DPI Circumvention** settings.
4. Click **⚡ Convert**.
5. Inspect generated configs across interactive tabs, copy snippets, or click **Download YAML** / **Download ZIP**.

### Python CLI Tool
```bash
# Convert a single file or directory to Clash YAML with Iran bypass and custom bypass rules
python converter.py --input ./configs/privado.rix-003.conf --output clash.yaml --bypass 1.2.3.4 --bypass https://example.com

# Convert with Fake-IP DNS mode and custom DNS
python converter.py --input ./configs --output clash_fakeip.yaml --dns-mode fake-ip --dns https://freedns.controld.com/x-hagezi-ultimate
```

---

## 🛠 Project Structure

```text
Clash Generator RZ/
├── assets/
│   ├── AWG.webp             # AmneziaWG visual badge
│   ├── Clash.webp           # Clash Meta logo
│   ├── Wiresock.webp        # WireSock visual badge
│   ├── WGtunnel.webp        # WG Tunnel visual badge
│   ├── wg.svg               # WireGuard vector icon
│   └── jszip.min.js         # Offline bundled JSZip library
├── docs/                    # Technical documentation suite
│   ├── README.md            # Documentation index (this file)
│   ├── 01-architecture.md   # Architectural overview & dataflow
│   ├── 02-wireguard-parsing.md # Parser specifications
│   ├── 03-dpi-circumvention-amneziawg.md # DPI mechanics & AmneziaWG
│   ├── 04-clash-mihomo-generation.md # Clash Mihomo schema
│   ├── 05-amneziawg-and-wiresock-generation.md # AWG & WireSock
│   ├── 06-geo-detection-naming.md # IATA resolver & geo-engine
│   └── 07-ui-ux-and-theme-system.md # UI/UX & Design system
├── converter.py             # Standalone Python CLI conversion engine
├── index.html               # Main Web UI markup
├── script.js                # Core JS conversion engine & state machine
└── styles.css               # Electric Cyan (#53EAFD) stylesheet
```
