# Universal Proxy Converter to Clash Meta (Mihomo Core)

A modern, standalone, zero-telemetry client-side web application and Python CLI suite designed to convert **WireGuard**, **AmneziaWG**, **OpenVPN (.ovpn)**, **V2Ray / Xray URI links** (**VLESS Reality / XHTTP / WS / gRPC**, **VMess**, **Trojan**, **Shadowsocks**, **Hysteria 2**, **TUIC**), and **Xray JSON `outbounds`** into production-ready **Clash Meta (Mihomo Core)** YAML configurations, native **AmneziaWG / WG Tunnel**, and **WireSock** profiles.

The user interface adopts an **Electric Cyan (`#53EAFD`)** design language with geometric **Josefin Sans** typography, dark/light theme support, and 100% offline in-browser processing — ideal for hosting directly on **GitHub Pages**.

---

## 📚 Technical Documentation Suite

Comprehensive architectural, cryptographic, and protocol documentation is available in the [`docs/`](docs/) directory:

- [**Documentation Overview & Index**](docs/README.md)
- [**01. Architecture & System Design**](docs/01-architecture.md) — Zero-knowledge offline architecture, multi-protocol dataflow, and execution lifecycle.
- [**02. WireGuard & AmneziaWG Parser**](docs/02-wireguard-parsing.md) — Lexer mechanics, stream segmentation, and key-value extraction.
- [**03. DPI Circumvention & AmneziaWG Mechanics**](docs/03-dpi-circumvention-amneziawg.md) — Protocol obfuscation, `Jc`/`Jmin`/`Jmax` junk packets, `S1`/`S2`/`H1`-`H4` headers, and `I1` init payload injection.
- [**04. Clash Meta (Mihomo Core) Schema**](docs/04-clash-mihomo-generation.md) — Multi-protocol schema generation (WG, OpenVPN, VLESS Reality/XHTTP + ML-KEM, `pinSHA256`, VMess, Trojan, SS, Hy2, TUIC), DNS leak-proof hierarchy, `PROXY`/`AUTO` groups, and Chocolate4U YAML rulesets.
- [**05. Native AWG & WireSock Builders**](docs/05-amneziawg-and-wiresock-generation.md) — Native `.conf` generation, IPv4 DNS validation, and in-memory ZIP packaging.
- [**06. Geo-Detection & Naming Engine**](docs/06-geo-detection-naming.md) — Privado VPN IATA airport resolver, flag mapping, and collision de-duplication.
- [**07. UI/UX Design System & Theme Engine**](docs/07-ui-ux-and-theme-system.md) — `#53EAFD` theme tokens, WCAG AAA accessibility, responsive two-column grid, and collapsible DPI accordion.

---

## ⚡ Key Highlights

1. **Universal Multi-Protocol Ingestion:**
   - Supports **WireGuard**, **AmneziaWG (1.0 & 1.5)**, **OpenVPN (.ovpn)**, **VLESS** (Reality, **XHTTP / SplitHTTP**, WebSocket, gRPC, HTTP/2, **ML-KEM-768 Post-Quantum Encryption**, **`pinSHA256`/`pcs` Certificate Pinning**), **VMess**, **Trojan**, **Shadowsocks**, **Hysteria 2**, **TUIC**, and **Xray JSON `outbounds`**.
   - Single or batch `.conf`, `.ovpn`, `.txt`, `.json`, and in-memory `.zip` decompression (`JSZip`).
   - Smart **Append vs. Replace** modal when adding new configs to existing editor content.

2. **Clash / Mihomo Routing, DNS & Custom Bypass:**
   - **DNS & Anti-Leak:** Supports `Redir-Host via Proxy Tunnel (#PROXY)` (default), `Fake-IP`, and `Redir-Host Direct` with presets for **NextDNS**, **Control D + Hagezi Ultimate**, **Cloudflare (DoH/DoT)**, **Quad9**, **Google**, **AdGuard (DoH/DoQ)**, and automatic `localStorage` persistence.
   - **Full Chocolate4U YAML Rulesets (13 Providers):** Blocks Persian & global ads (`ads.yaml`, `category-ads-all.yaml`), malware, phishing, and cryptominers; bypasses Iranian apps (`apps.yaml`), domains (`ir.yaml`), cloud CDNs (`arvancloud.yaml`, `derakcloud.yaml`, `iranserver.yaml`, `parspack.yaml`), IP ranges (`ircidr.yaml`), and ASNs (`irasn.yaml`).
   - **Dynamic Custom Bypass Rules (`+` / `−`):** Add specific IPs, CIDRs, IPv6, domains, wildcards (`*.example.com`), or URLs to route `DIRECT` with strict real-time validation and automatic `fake-ip-filter` sync.

3. **Smart Context-Aware UI/UX:**
   - **Collapsible DPI Circumvention Accordion:** Remains collapsed by default and automatically expands when WireGuard / AmneziaWG configs are detected or when AmneziaWG / WireSock format is selected.
   - **Protocol-Aware Format Switching:** Automatically disables AmneziaWG / WireSock output modes when only non-WireGuard configs are loaded, and provides a dedicated **IPv4 DNS (`0.0.0.0`)** selector for native WireGuard clients.

4. **Intelligent Country & Flag Detection:**
   - Resolves 3-letter IATA airport codes (`rix` → 🇱🇻 Latvia, `fra` → 🇩🇪 Germany, etc.) and ISO 3166-1 alpha-2 country codes, with automatic node name de-duplication.

---

## 🚀 How to Run

### Web Application / GitHub Pages
Open [**`index.html`**](index.html) directly in any modern browser, or deploy the repository root to **GitHub Pages** (`Settings → Pages → Deploy from a branch → main / (root)`). No build step or backend server is required.

### Headless Python CLI
```bash
# Convert configs to Clash Meta YAML (default: redir-host-proxy DNS + Iran bypass)
python converter.py --input ./configs --output clash_config.yaml

# Add custom bypass rules (IP, CIDR, domain, or URL)
python converter.py --input links.txt --output clash_config.yaml --bypass 1.2.3.4 --bypass https://panel.example.com
```
