# 06. Geo-Detection & Node Naming Engine

This document details the heuristic and lookup mechanisms used by `detectCountryAndName(rawName, endpoint)` to transform cryptic server filenames into user-friendly, descriptive node names complete with official Unicode country flags.

---

## 🧭 1. Problem Statement

Commercial VPN providers typically export WireGuard configuration files with cryptic internal hostnames, IATA airport codes, or machine IDs:
```text
privado.rix-003.conf
privado.tia-005.conf
ams-wg-01.conf
wireguard-us-nyc-101.conf
```
If imported directly into Clash Meta, users are presented with ambiguous labels that fail to convey geographic location or jurisdiction. Furthermore, if two configs share the same name (e.g. `privado.rix-001` and `privado.rix-002` both being labeled `Privado Latvia`), Clash Meta throws a fatal configuration parse error due to duplicate proxy keys.

---

## 🗺 2. The Multi-Tier Geo-Detection Pipeline

```mermaid
flowchart TD
    InputName[Raw Configuration Filename / Header Comment] --> Normalize[Clean Non-alphanumeric Characters & Lowercase]
    Normalize --> RegexIATA{Check IATA Airport Code<br>e.g. rix, tia, ams, fra}
    
    RegexIATA -->|Match Found| MapIATA[Assign Country Name & Unicode Flag<br>e.g. rix -> Latvia 🇱🇻]
    RegexIATA -->|No Match| RegexISO{Check ISO 3166-1 Alpha-2 Code<br>e.g. DE, US, FR, NL}
    
    RegexISO -->|Match Found| MapISO[Assign Country Name & Unicode Flag]
    RegexISO -->|No Match| Fallback[Fallback to Raw Clean Name or Generic Label]
    
    MapIATA & MapISO & Fallback --> BrandCheck{Detect Brand Token<br>e.g. 'privado' in name}
    BrandCheck -->|Yes| PrependBrand[Prefix Flag + Brand + Country<br>e.g. 🇱🇻 Privado Latvia]
    BrandCheck -->|No| PrependFlag[Prefix Flag + Country<br>e.g. 🇱🇻 Latvia]
    
    PrependBrand & PrependFlag --> Deduplication{Seen this exact name before in active session?}
    Deduplication -->|No| StoreMap[Store count = 1 in nameCountMap]
    Deduplication -->|Yes| IncrementMap[Increment count & Append Suffix<br>e.g. 🇱🇻 Privado Latvia 2]
    StoreMap & IncrementMap --> FinalNodeName[Final Unique Node Name]
```

---

## ✈️ 3. IATA Airport Code Mapping Table

The resolver includes a dedicated mapping of international airport IATA codes frequently used by global VPN providers (such as Privado VPN, Mullvad, and ProtonVPN):

| IATA Code | Airport / City | Sovereign Country | Emoji Flag | Output Node Name |
| :---: | :--- | :--- | :---: | :--- |
| **`rix`** | Riga International Airport | **Latvia** | 🇱🇻 | `🇱🇻 Privado Latvia` |
| **`tia`** | Tirana International Airport | **Albania** | 🇦🇱 | `🇦🇱 Privado Albania` |
| **`ams`** | Amsterdam Schiphol | **Netherlands** | 🇳🇱 | `🇳🇱 Privado Netherlands` |
| **`fra`** | Frankfurt am Main | **Germany** | 🇩🇪 | `🇩🇪 Privado Germany` |
| **`ber`** | Berlin Brandenburg | **Germany** | 🇩🇪 | `🇩🇪 Privado Germany` |
| **`par`** | Paris Charles de Gaulle | **France** | 🇫🇷 | `🇫🇷 Privado France` |
| **`lon`** | London Heathrow/Gatwick | **United Kingdom** | 🇬🇧 | `🇬🇧 Privado United Kingdom` |
| **`zrh`** | Zurich Airport | **Switzerland** | 🇨🇭 | `🇨🇭 Privado Switzerland` |
| **`vie`** | Vienna International | **Austria** | 🇦🇹 | `🇦🇹 Privado Austria` |
| **`mad`** | Adolfo Suárez Madrid–Barajas | **Spain** | 🇪🇸 | `🇪🇸 Privado Spain` |
| **`rom`** | Rome Leonardo da Vinci–Fiumicino | **Italy** | 🇮🇹 | `🇮🇹 Privado Italy` |
| **`waw`** | Warsaw Chopin | **Poland** | 🇵🇱 | `🇵🇱 Privado Poland` |
| **`ist`** | Istanbul Airport | **Turkey** | 🇹🇷 | `🇹🇷 Privado Turkey` |
| **`nyc`** | New York City (JFK/EWR/LGA) | **United States** | 🇺🇸 | `🇺🇸 Privado United States` |
| **`lax`** | Los Angeles International | **United States** | 🇺🇸 | `🇺🇸 Privado United States` |
| **`sin`** | Singapore Changi | **Singapore** | 🇸🇬 | `🇸🇬 Privado Singapore` |
| **`tyo`** | Tokyo (HND/NRT) | **Japan** | 🇯🇵 | `🇯🇵 Privado Japan` |
| **`syd`** | Sydney Kingsford Smith | **Australia** | 🇦🇺 | `🇦🇺 Privado Australia` |
| **`dxb`** | Dubai International | **United Arab Emirates** | 🇦🇪 | `🇦🇪 Privado UAE` |

---

## 🔠 4. ISO Alpha-2 Fallback Table

If no 3-letter IATA code is identified in the name, the tokenizer scans for standalone 2-letter ISO 3166-1 alpha-2 tokens:

```javascript
const COUNTRY_FLAGS = {
    'US': '🇺🇸', 'CA': '🇨🇦', 'GB': '🇬🇧', 'UK': '🇬🇧',
    'DE': '🇩🇪', 'FR': '🇫🇷', 'NL': '🇳🇱', 'CH': '🇨🇭',
    'SE': '🇸🇪', 'NO': '🇳🇴', 'FI': '🇫🇮', 'ES': '🇪🇸',
    'IT': '🇮🇹', 'AT': '🇦🇹', 'PL': '🇵🇱', 'TR': '🇹🇷',
    'JP': '🇯🇵', 'KR': '🇰🇷', 'SG': '🇸🇬', 'AU': '🇦🇺',
    'LV': '🇱🇻', 'AL': '🇦🇱', 'AE': '🇦🇪'
};
```

---

## 🔢 5. Duplicate Collision Resolution Algorithm

Clash Meta (Mihomo Core) requires that every proxy entry under `proxies:` has a **strictly unique `name:` attribute**. Duplicate names cause Clash to reject the entire profile.

Our conversion engine implements an in-memory hash table (`nameCountMap`) executed during the mapping phase:

```javascript
const nameCountMap = {};

const proxies = parsedConfigs.map((cfg, idx) => {
    let baseName = detectCountryAndName(cfg.name, peer.endpoint);

    // Collision Check & Counter Increment
    if (nameCountMap[baseName]) {
        nameCountMap[baseName]++;
        baseName = `${baseName} ${nameCountMap[baseName]}`;
    } else {
        nameCountMap[baseName] = 1;
    }

    return {
        name: baseName,
        // ... rest of proxy fields
    };
});
```

### Execution Example:
Input configuration batch:
1. `privado.rix-001.conf` → Base Name: `🇱🇻 Privado Latvia` (Stored count: 1) → Output: **`🇱🇻 Privado Latvia`**
2. `privado.rix-002.conf` → Base Name: `🇱🇻 Privado Latvia` (Stored count: 2) → Output: **`🇱🇻 Privado Latvia 2`**
3. `privado.rix-003.conf` → Base Name: `🇱🇻 Privado Latvia` (Stored count: 3) → Output: **`🇱🇻 Privado Latvia 3`**
4. `privado.tia-001.conf` → Base Name: `🇦🇱 Privado Albania` (Stored count: 1) → Output: **`🇦🇱 Privado Albania`**

This guarantees 100% valid YAML syntax and clean proxy selector menus inside Clash clients.
