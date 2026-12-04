# Universal Proxy Converter to Clash Meta (Mihomo Core)

A modern, standalone, zero-telemetry client-side web application and CLI suite designed to convert **WireGuard**, **AmneziaWG**, **OpenVPN (.ovpn)**, and modern **V2Ray URI links** (**VLESS Reality/WS/gRPC**, **VMess**, **Trojan**, **Shadowsocks**, **Hysteria 2**, **TUIC**) into full **Clash Meta (Mihomo Core)** format with Iran split-tunneling, NextDNS profile integration, and advanced DPI circumvention options.

The user interface adopts an **Electric Cyan (`#53EAFD`)** design language with geometric **Josefin Sans** typography, matching the structural elegance of [fevid/wireguard-dpi-circumvention-converter](https://github.com/fevid/wireguard-dpi-circumvention-converter).

---

## 📚 Technical Documentation Suite

Comprehensive architectural, cryptographic, and protocol documentation is available in the [`docs/`](docs/) directory:

- [**Documentation Overview & Index**](docs/README.md)
- [**01. Architecture & System Design**](docs/01-architecture.md) — Zero-knowledge offline architecture, multi-protocol dataflow, and execution lifecycle.
- [**02. WireGuard & AmneziaWG Parser**](docs/02-wireguard-parsing.md) — Lexer mechanics, stream segmentation, and key-value extraction.
- [**03. DPI Circumvention & AmneziaWG Mechanics**](docs/03-dpi-circumvention-amneziawg.md) — Protocol obfuscation, `Jc`/`Jmin`/`Jmax` junk packets, `S1`/`S2`/`H1`-`H4` headers, and `I1` init payload injection.
- [**04. Clash Meta (Mihomo Core) Schema**](docs/04-clash-mihomo-generation.md) — Universal multi-protocol schema generation (WG, OpenVPN, VLESS Reality, VMess, Trojan, SS, Hy2, TUIC), encrypted DoH resolver hierarchy, `PROXY`/`AUTO` groups, and Chocolate4U rulesets.
- [**05. Native AWG & WireSock Builders**](docs/05-amneziawg-and-wiresock-generation.md) — Native `.conf` generation, proper parameter casing, and in-memory ZIP packaging.
- [**06. Geo-Detection & Naming Engine**](docs/06-geo-detection-naming.md) — Privado VPN IATA airport resolver, flag mapping, and collision de-duplication.
- [**07. UI/UX Design System & Theme Engine**](docs/07-ui-ux-and-theme-system.md) — `#53EAFD` theme tokens, WCAG AAA accessibility, responsive two-column grid, and protocol badge indicators.

---

## ⚡ Key Highlights

1. **Flexible Multi-Protocol Ingestion:**
   - Supports **WireGuard**, **AmneziaWG**, **OpenVPN (.ovpn)**, **VLESS**, **VMess**, **Trojan**, **Shadowsocks**, **Hysteria 2**, and **TUIC**.
   - Single or batch `.conf`, `.ovpn`, and `.txt` files.
   - Direct drag-and-drop and in-memory decompression of `.zip` archives.
   - Textarea for pasting mixed multi-config text streams or proxy links.
   - Quick **Load Sample** button preloaded with real-world examples across all 7 protocols.

2. **Full Clash / Mihomo Compatibility:**
   - Generates production-ready schema (`mixed-port: 7890`, `allow-lan: false`, `mode: rule`, `unified-delay: true`, `tcp-concurrent: true`).
   - Configurable `dns:` block (NextDNS profile, Cloudflare DoH, Quad9, WireGuard internal DNS, or custom DoH).
   - `proxies:` block supporting native Mihomo parameters for all 7 protocols (including inline PEM blocks for OpenVPN, VLESS Reality with flow & fingerprints, VMess, Trojan, SS, Hysteria 2 with Salamander obfs, and TUIC).
   - `proxy-groups:` featuring manual `PROXY` selection and automated latency-tested `AUTO` failover.
   - `rule-providers:` & `rules:` using Chocolate4U Iran direct rules and comprehensive ad/malware blocking.

3. **Intelligent Country & Flag Detection:**
   - Resolves 3-letter IATA airport codes (e.g. Privado VPN: `rix` → 🇱🇻 Latvia, `tia` → 🇦🇱 Albania, `ams` → 🇳🇱 Netherlands, `fra` → 🇩🇪 Germany).
   - Resolves ISO 3166-1 alpha-2 country codes.
   - Automatically prevents duplicate node name collisions inside Clash.

4. **AmneziaWG & WireSock Formats:**
   - Supports AmneziaWG (`.conf`) and WireSock formats with individual downloads or bulk ZIP export.

---

## 🚀 How to Run

### Web Application
Simply open [**`index.html`**](index.html) in any modern web browser (Chrome, Edge, Brave, Firefox, Safari).
No installation, Python, or Node.js required. Runs 100% offline in your browser.

### Headless Python CLI
```bash
python converter.py --input ./configs --output clash_config.yaml --iran-bypass
```
