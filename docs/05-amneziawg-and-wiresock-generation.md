# 05. Native AmneziaWG & WireSock Generation Engines

In addition to Clash Meta (Mihomo Core) YAML export, the converter features specialized format serializes for **Native AmneziaWG Client (v4.8+)** and **WireSock Windows Client**.

---

## ⚡ 1. Native AmneziaWG (`.conf`) Generation

The `buildSingleAwgConf(proxy)` function formats configurations for use with the official AmneziaWG Desktop/Android client and WG Tunnel.

### 1.1 Strict INI Capitalization Mapping
While the internal parser handles keys case-insensitively, AmneziaWG's underlying Go/C codebase expects specific parameter casing. To ensure 100% interoperability without syntax warnings, a dictionary lookup (`AWG_PARAM_DISPLAY`) is enforced:

```javascript
const AWG_PARAM_DISPLAY = {
    version: 'Version',
    jc: 'Jc',
    jmin: 'Jmin',
    jmax: 'Jmax',
    s1: 'S1',
    s2: 'S2',
    s3: 'S3',
    s4: 'S4',
    h1: 'H1',
    h2: 'H2',
    h3: 'H3',
    h4: 'H4',
    i1: 'I1',
    i2: 'I2',
    i3: 'I3',
    i4: 'I4',
    i5: 'I5',
    j1: 'J1',
    j2: 'J2',
    j3: 'J3',
    itime: 'Itime',
    'header-protection-key': 'HeaderProtectionKey',
    'content-padding-addition': 'ContentPaddingAddition',
    'rekey-after-time': 'RekeyAfterTime',
    'rekey-timeout': 'RekeyTimeout',
    'reject-after-time': 'RejectAfterTime',
    'keepalive-timeout': 'KeepaliveTimeout',
    'max-handshake-attempts': 'MaxHandshakeAttempts',
    'random-trailers': 'RandomTrailers',
    'disable-cookies': 'DisableCookies'
};
```

### 1.2 Output Structure
```ini
# 🇱🇻 Privado Latvia
[Interface]
PrivateKey = +MoCdc0B3jvrghrSiHsmKSxPYQdLHVRXyehYcSDWJG4=
Address = 100.64.61.144/32
DNS = 198.18.0.1, 198.18.0.2
MTU = 1420
Jc = 3
Jmin = 1
Jmax = 3
S1 = 0
S2 = 0
H1 = 1
H2 = 2
H3 = 3
H4 = 4
I1 = <b 0xc70000000108ce1bf31eec7d9336...[1,500+ hex bytes]...>

[Peer]
PublicKey = KgTUh3KLijVluDvNpzDCJJfrJ7EyLzYLmdHCksG4sRg=
AllowedIPs = 0.0.0.0/0
Endpoint = 91.148.248.16:51820
```

---

## 🔌 2. WireSock (`.conf`) Generation

WireSock is a high-performance Windows-native WireGuard implementation designed for selective application tunneling and split-tunneling. The `buildSingleWiresockConf(proxy)` serializer outputs configurations tailored for the WireSock Windows service and GUI client:

```ini
# 🇱🇻 Privado Latvia - WireSock Configuration
[Interface]
PrivateKey = +MoCdc0B3jvrghrSiHsmKSxPYQdLHVRXyehYcSDWJG4=
Address = 100.64.61.144/32
DNS = 1.1.1.1, 1.0.0.1
MTU = 1420

[Peer]
PublicKey = KgTUh3KLijVluDvNpzDCJJfrJ7EyLzYLmdHCksG4sRg=
Endpoint = 91.148.248.16:51820
AllowedIPs = 0.0.0.0/0
```

---

## 🗂 3. Interactive Tabbed Interface Rendering

When multiple configurations are converted, displaying them in a single massive text box harms usability. The application dynamically constructs a multi-tabbed interface via `buildTabsUI()`:

```mermaid
flowchart TD
    BuildUI[buildTabsUI called] --> HeaderGen[Create Tab Headers: Combined + Node 1..N]
    BuildUI --> BodyGen[Create Tab Panes: Combined Textarea + Node 1..N Textareas]
    BuildUI --> ActionGen[Mount Copy & Download Action Bars]
    
    HeaderGen --> ClickEvent[User Clicks Node Tab]
    ClickEvent --> TabSwitch[Deactivate Current Tab & Activate Target Tab]
    TabSwitch --> UpdateActions[Update Tab Action Callbacks]
```

### Tab Features:
1. **Combined View:** Contains the unified master document (e.g., all proxies inside the Clash YAML schema, or concatenated `.conf` blocks).
2. **Individual Node Views:** Clean isolated snippet of each proxy node.
3. **Per-Tab Action Bar:**
   - **Download Single Config:** Instant file download with sanitized filename (`🇱🇻 Privado Latvia.conf`).
   - **Copy Snippet:** Copies only the active tab's configuration to clipboard.
4. **Bulk Action Bar:**
   - **Download All (ZIP):** Bundles all converted configs into an archive.
   - **Download YAML:** Downloads the master Clash YAML.
   - **Copy All:** Copies the full combined output.

---

## 📦 4. In-Memory Client-Side ZIP Packaging (JSZip)

To provide instant bulk downloads without sending data to any backend server, the application utilizes an offline-bundled build of `JSZip`:

```javascript
async function downloadAllConfigs(configsList, proxies, format) {
    if (typeof JSZip === 'undefined') {
        showNotification('JSZip library is not loaded', 'error');
        return;
    }

    const zip = new JSZip();
    const extension = format === 'clash' ? 'yaml' : 'conf';

    proxies.forEach((proxy, idx) => {
        const safeName = sanitizeFileName(proxy.name);
        const fileName = `${safeName}.${extension}`;
        const content = configsList[idx];
        zip.file(fileName, content);
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wireguard-${format}-configs.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
```

### Filename Sanitization
Proxy names often contain Unicode flags (🇱🇻), slashes, and spaces. The `sanitizeFileName(name)` helper ensures Windows/Linux/macOS filesystem safety:
```javascript
function sanitizeFileName(name) {
    return name
        .replace(/[\/\\:*?"<>|]/g, '_')  // Replace invalid filesystem characters
        .replace(/\s+/g, '_')             // Normalize whitespace to underscores
        .trim();
}
```
