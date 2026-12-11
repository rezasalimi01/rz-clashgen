# 01. Architecture & System Design

This document details the architectural principles, component interactions, and execution lifecycle of the **WireGuard & AmneziaWG to Clash/Mihomo Converter**.

---

## 🏛 1. Core Architectural Principles

```mermaid
flowchart TD
    User([User]) -->|Drop .conf / .zip / Text| DropZone[Input Handlers]
    DropZone --> ArchiveEngine{Is ZIP File?}
    ArchiveEngine -->|Yes| JSZipExtractor[Offline JSZip Unpacker]
    ArchiveEngine -->|No| RawReader[UTF-8 File Reader]
    JSZipExtractor --> TextAggregator[Normalized INI Stream]
    RawReader --> TextAggregator
    
    TextAggregator --> Lexer[WireGuard INI Lexer & Parser]
    Lexer --> ValidationLayer{Valid [Interface] & [Peer]?}
    ValidationLayer -->|No| ErrorBoundary[Validation Notification & Error Panel]
    ValidationLayer -->|Yes| ConfigObjects[Structured Config AST]

    ConfigObjects --> GeoEngine[IATA Geo-Detection & De-duplication]
    ConfigObjects --> DPIEngine[AmneziaWG Obfuscator & DPI Enricher]
    
    GeoEngine & DPIEngine --> FormatterRouter{Selected Output Format}
    FormatterRouter -->|clash| ClashBuilder[Clash Meta / Mihomo Core YAML Generator]
    FormatterRouter -->|awg| AWGBuilder[Native AmneziaWG .conf Generator]
    FormatterRouter -->|wiresocket| WireSockBuilder[WireSock Configuration Generator]

    ClashBuilder & AWGBuilder & WireSockBuilder --> TabRenderer[Interactive Tab UI & Output Panes]
    TabRenderer --> Exporters[Single File Download / YAML Download / Bulk ZIP Export]
```

### 1.1 Zero-Knowledge & Offline-First Design
Cryptographic configurations (especially WireGuard and AmneziaWG `.conf` files) contain highly sensitive material:
- Client private keys (`PrivateKey`)
- Preshared keys (`PresharedKey`)
- Client internal network IPs (`Address`)
- Remote endpoint IP addresses and UDP ports (`Endpoint`)

To provide absolute security:
1. **Zero External Requests for Secrets:** The core web application runs 100% locally in the browser runtime. No credentials or server endpoints are ever transmitted to any remote API or server.
2. **Bundled Dependencies:** All critical runtime libraries (such as `JSZip` at `assets/jszip.min.js`) are bundled locally within the repository, ensuring complete functional autonomy even in air-gapped or disconnected environments.
3. **Local Storage Scoping:** `localStorage` is strictly restricted to non-sensitive UI preferences (such as the active theme `theme: "dark"`).

---

## 🔄 2. Component Dataflow Lifecycle

The dataflow transitions through seven distinct phases:

### Phase 1: Ingestion & Decompression
Users can provide configuration input through three mechanisms:
- Direct textarea entry (`#confInput`)
- Individual `.conf` / `.txt` file drag-and-drop
- Compressed `.zip` archive drag-and-drop

When an archive is detected, `handleFiles(files)` intercepts the binary payload and uses `JSZip.loadAsync()`:
```javascript
const zip = await JSZip.loadAsync(file);
const confPromises = [];
zip.forEach((relativePath, zipEntry) => {
    if (!zipEntry.dir && (zipEntry.name.endsWith('.conf') || zipEntry.name.endsWith('.txt'))) {
        confPromises.push(zipEntry.async('string'));
    }
});
const contents = await Promise.all(confPromises);
```
All extracted text streams are concatenated into a unified text buffer separated by standardized newlines.

### Phase 2: Lexical Analysis & AST Generation
The `parseUniversalConfigs(rawText)` engine (and `parseWireGuardConfigs`) processes the raw text stream:
- Strips leading UTF-8 BOM (`\uFEFF`) and normalizes carriage returns (`\r\n` → `\n`).
- Automatically Base64-decodes raw pasted subscription payloads when no plain-text headers or URI schemes are present.
- Extracts JSON/Xray arrays (filtering `blackhole`/`freedom`/`dns`/`loopback`), WireGuard INI/URIs (`wireguard://`), OpenVPN `.ovpn`, and URI schemes (`vless://`, `vmess://` Base64 & Standard URI, `trojan://`, `ss://`, `hy2://`/`hysteria2://`, `tuic://`, `masque://`, `socks://`/`socks4://`/`socks5://`, `anytls://`).

### Phase 3: Geo-Location & Endpoint Disambiguation
For each parsed configuration:
- The endpoint IP/host and original configuration name are analyzed by `detectCountryAndName(rawName, endpoint)`.
- If an IATA airport code (e.g., `rix`, `ams`, `fra`) or ISO 3166-1 alpha-2 code is identified, it maps the node to a recognizable country name with an official Unicode emoji flag (e.g., `🇱🇻 Privado Latvia`).
- A hash table tracks naming occurrences (`nameCountMap`) to prevent name collisions in Clash proxy lists. Colliding names are suffixed with a sequential counter (`🇱🇻 Privado Latvia 2`).

### Phase 4: DPI Obfuscation Parameter Enrichment
The `getAmneziaOptions(cfg)` engine inspects UI settings and incoming configuration data:
- **Auto / From Config:** Preserves existing AmneziaWG parameters if present in the input; otherwise falls back to **Light**.
- **Light:** `jc: 3, jmin: 1, jmax: 3, s1: 0, s2: 0, h1..h4: 1..4`.
- **Heavy:** `jc: 5, jmin: 10, jmax: 40, s1: 0, s2: 0, h1..h4: 1..4`.
- **AWG 1.5+ / v2:** `jc: 5, jmin: 10, jmax: 50, s1: 0, s2: 0, h1..h4: 1..4`.
- **AWG v3 / v3.1:** `version: 3, jc: 4, jmin: 5, jmax: 35, content-padding-addition: "0-32", random-trailers: true`.
- **Custom:** Parses `#jc1`, `#jmin1`, `#jmax1`, `s1`–`s4`, `h1`–`h4`, `i2`–`i5`, `j1`–`j3`, `itime`, and v3 fields (`#awgVersion`, `#awgHeaderProtectionKey`, `#awgContentPadding`, `#awgRandomTrailers`, `#awgDisableCookies`, timers).
- **Amnezia 1.5 (`I1`):** Attaches `i1` from `#i1_1` or `DEFAULT_I1` when enabled.
- Preserves any server-specific v1.5 / v2 / v3 parameters present in the input file when using non-custom presets.

### Phase 5: Output Generation & Schema Serialization
Depending on the selected output mode (`clash`, `awg`, or `wiresocket`):
- **Clash Mode:** Generates a unified, self-contained Mihomo YAML document complete with port mappings, encrypted DNS blocks, proxy node definitions with `amnezia-wg-option:`, proxy groups (`PROXY` and `AUTO`), rule-providers, and traffic rules.
- **AmneziaWG Mode:** Serializes individual `.conf` files adhering strictly to the official AmneziaWG v4.8+ syntax rules with proper parameter casing (`Jc`, `Jmin`, `Jmax`, `S1`, `S2`, `H1`-`H4`, `I1`).
- **WireSock Mode:** Generates specialized WireSock client configurations with Windows service flags and tunnel parameters.

### Phase 6: Tabbed UI Presentation
The UI renders a dynamic tab control:
- **Combined Tab:** Displays the master output (Full Clash YAML or concatenated configs).
- **Node Tabs:** Individual tabs for each proxy node, enabling granular inspection, per-node copying, and single-file downloads.

### Phase 7: Export & Bulk Archiving
- **Download YAML:** Triggers a clean blob download of `clash_config.yaml`.
- **Download All (ZIP):** Bundles all converted files into an in-memory ZIP archive using `JSZip` and downloads `all-configs.zip`.
- **Copy to Clipboard:** Copies active tab or bulk outputs with visual feedback.

---

## 🛡 3. Validation & Error Handling Architecture

The application includes multi-tier error boundaries:

| Failure Mode | Trigger Condition | System Response |
| :--- | :--- | :--- |
| **Empty Input** | User clicks Convert with blank input field | Toast notification: `"Please enter or upload WireGuard configuration(s)"` (Level: `Error`). |
| **Malformed INI** | Missing `[Interface]` or missing `PrivateKey` | Configuration is rejected during AST validation. Error toast: `"No valid WireGuard configs with [Interface] and [Peer] found"`. |
| **Endpoint Missing** | Peer section exists but lacks `Endpoint = host:port` | Peer is skipped or flagged; graceful fallback to default port if port is missing. |
| **Invalid MTU** | User inputs non-numeric MTU or values outside `1280-1500` | Sanitizer forces default `1420` or falls back to interface MTU. |
| **Duplicate Proxy Names** | Multiple configs share the same country or brand name | Disambiguation hash table auto-increments suffix (`Name 2`, `Name 3`) ensuring valid Clash YAML key uniqueness. |
