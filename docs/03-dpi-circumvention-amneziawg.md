# 03. DPI Circumvention & AmneziaWG Protocol Mechanics

This document provides a deep technical analysis of how Deep Packet Inspection (DPI) systems fingerprint WireGuard traffic and how the **AmneziaWG** protocol modification circumvents stateful censorship firewalls (such as those in Iran, Russia, and China).

---

## 🛑 1. Why Vanilla WireGuard is Trivially Blocked by DPI

Standard WireGuard (RFC draft) was designed with extreme minimalism, high cryptographic performance, and state-of-the-art security (Noise Protocol Framework). However, **it was explicitly not designed for steganography or censorship resistance**.

### 1.1 Fixed Packet Lengths & Handshake Fingerprinting
A vanilla WireGuard session begins with a deterministic sequence of UDP messages:

| Message Type | Hex ID | Exact Wire Size | Structure |
| :--- | :---: | :---: | :--- |
| **Handshake Initiation** | `0x01` | **148 Bytes** | `type (1) + reserved (3) + sender_idx (4) + unencrypted_ephemeral (32) + encrypted_static (48) + encrypted_timestamp (28) + mac1 (16) + mac2 (16)` |
| **Handshake Response** | `0x02` | **92 Bytes** | `type (1) + reserved (3) + sender_idx (4) + receiver_idx (4) + unencrypted_ephemeral (32) + encrypted_empty (16) + mac1 (16) + mac2 (16)` |
| **Cookie Reply** | `0x03` | **64 Bytes** | `type (1) + reserved (3) + receiver_idx (4) + nonce (24) + encrypted_cookie (32)` |
| **Data Transport** | `0x04` | **Variable** | `type (1) + reserved (3) + receiver_idx (4) + counter (8) + encrypted_payload` |

```text
Vanilla WireGuard Handshake Flow (Identified by DPI in 1st Packet):
Client ──[ Type 0x01 | 148 Bytes ]──> Server (DPI fires rule: UDP packet == 148 bytes & byte[0]==1)
Client <──[ Type 0x02 | 92 Bytes ]── Server (DPI confirms state: handshake response)
[Connection Instantly Dropped / Blackholed]
```

### 1.2 The Censor's DPI Rule
Because the initiation packet is **always exactly 148 bytes** and byte 0 is **always `0x01`** (followed by three zero bytes `0x00 0x00 0x00`), censors do not need sophisticated AI or heuristics. A single stateless iptables/eBPF rule can block millions of users:
```text
match: ip.proto == UDP && len == 148 && payload[0:4] == 0x01000000 -> DROP
```

---

## 🛡 2. The AmneziaWG Obfuscation Suite

AmneziaWG alters the WireGuard wire format and protocol state machine across three distinct layers:
1. **Junk Packet Injection (`Jc`, `Jmin`, `Jmax`)**
2. **Header Magic & Size Randomization (`S1`, `S2`, `H1`, `H2`, `H3`, `H4`)**
3. **Pre-Handshake Payload Injection (`I1` / AmneziaWG 1.5)**

```mermaid
flowchart TD
    subgraph AmneziaWG Session Initialization
        A["Client Initiation Triggered"] --> B["1. Send Jc Junk UDP Packets<br>(Length between Jmin and Jmax)"]
        B --> C["2. Send I1 Custom Init Packet<br>(1,500+ Byte Pseudo-Payload)"]
        C --> D["3. Send Obfuscated Handshake Initiation<br>(Header magic H1 + S1 Random Padding)"]
        D --> E["4. Server Responds with Obfuscated Response<br>(Header magic H2 + S2 Random Padding)"]
        E --> F["5. Bi-directional Transport Data<br>(Header magic H4)"]
    end
```

---

## 🔬 3. Granular Parameter Analysis

### 3.1 Junk Packets: `Jc`, `Jmin`, `Jmax`
Before the client sends any handshake message, it fires `Jc` arbitrary UDP packets filled with cryptographically secure random bytes to the server's endpoint.
- **`Jc` (Junk Count):** Number of junk packets sent prior to the handshake (typically `1` to `5`).
- **`Jmin` (Minimum Junk Size):** Lower bound of junk packet payload in bytes.
- **`Jmax` (Maximum Junk Size):** Upper bound of junk packet payload in bytes.

#### Why This Defeats DPI:
Stateful DPI systems inspect the *first packet* on a new UDP 5-tuple (`src_ip`, `src_port`, `dst_ip`, `dst_port`, `proto`). 
Because the first packet is a random-length packet of pure noise, the DPI's state machine misclassifies the stream as an unknown UDP protocol, WebRTC voice/video packet, or game stream rather than a VPN handshake.

### 3.2 Handshake Padding: `S1`, `S2`
Standard WireGuard initiation (148 bytes) and response (92 bytes) have invariant packet sizes.
- **`S1`:** Number of random bytes appended to the Initiation message.
  $$\text{Initiation Packet Length} = 148 + S_1$$
- **`S2`:** Number of random bytes appended to the Response message.
  $$\text{Response Packet Length} = 92 + S_2$$

When `S1` and `S2` are configured, the initiation packet length deviates from the 148-byte signature, neutralizing fixed-length heuristic detectors.

### 3.3 Header Magic Randomization: `H1`, `H2`, `H3`, `H4`
Vanilla WireGuard identifies packet types using the first 4 bytes (`0x01` through `0x04`). AmneziaWG allows custom 32-bit integer magic values for each packet type:
- **`H1`:** Magic integer replacing Type 1 (Handshake Initiation).
- **`H2`:** Magic integer replacing Type 2 (Handshake Response).
- **`H3`:** Magic integer replacing Type 3 (Cookie Reply).
- **`H4`:** Magic integer replacing Type 4 (Data Transport).

```text
Vanilla WireGuard Initiation:   [ 0x01 0x00 0x00 0x00 | sender_idx | ... ]
AmneziaWG Initiation (H1=1234): [ 0xd2 0x04 0x00 0x00 | sender_idx | ... ]
```
The DPI signature looking for `0x01000000` evaluates to false.

### 3.4 AmneziaWG 1.5 Init Packet Injection: `I1`
In severely restrictive environments (such as Iran during high-filtering events), censors deploy protocol-whitelisting firewalls that drop any UDP stream that does not look like standard recognized protocols (such as QUIC/HTTP3 or DNS).

AmneziaWG 1.5 introduces the **`I1` parameter**: a raw hexadecimal byte sequence injected directly into the initial UDP packet:
```ini
I1 = <b 0xc70000000108ce1bf31eec7d93360000449e227e4596ed7f75c4d35ce31880b4133107c822c6355b51f0d7c1bba96d5c210a48aca01885fed0871cfc37d59137d73b506dc013bb4a13c060ca5b04b7ae215af71e37d6e8ff1db235f9fe0c25cb8b492471054a7c8d0d6077d430d07f6e87a8699287f6e69f54263c7334a8e144a29851429bf2e350e519445172d36953e96085110ce1fb641e5efad42c0feb4711ece959b72cc4d6f3c1e83251adb572b921534f6ac4b10927167f41fe50040a75acef62f45bded67c0b45b9d655ce374589cad6f568b8475b2e8921ff98628f86ff2eb5bcce6f3ddb7dc89e37c5b5e78ddc8d93a58896e530b5f9f1448ab3b7a1d1f24a63bf981634f6183a21af310ffa52e9ddf5521561760288669de01a5f2f1a4f922e68d0592026bbe4329b654d4f5d6ace4f6a23b8560b720a5350691c0037b10acfac9726add44e7d3e880ee6f3b0d6429ff33655c297fee786bb5ac032e48d2062cd45e305e6d8d8b82bfbf0fdbc5ec09943d1ad02b0b5868ac4b24bb10255196be883562c35a713002014016b8cc5224768b3d330016cf8ed9300fe6bf39b4b19b3667cddc6e7c7ebe4437a58862606a2a66bd4184b09ab9d2cd3d3faed4d2ab71dd821422a9540c4c5fa2a9b2e6693d411a22854a8e541ed930796521f03a54254074bc4c5bca152a1723260e7d70a24d49720acc544b41359cfc252385bda7de7d05878ac0ea0343c77715e145160e6562161dfe2024846dfda3ce99068817a2418e66e4f37dea40a21251c8a034f83145071d93baadf050ca0f95dc9ce2338fb082d64fbc8faba905cec66e65c0e1f9b003c32c943381282d4ab09bef9b6813ff3ff5118623d2617867e25f0601df583c3ac51bc6303f79e68d8f8de4b8363ec9c7728b3ec5fcd5274edfca2a42f2727aa223c557afb33f5bea4f64aeb252c0150ed734d4d8eccb257824e8e090f65029a3a042a51e5cc8767408ae07d55da8507e4d009ae72c47ddb138df3cab6cc023df2532f88fb5a4c4bd917fafde0f3134be09231c389c70bc55cb95a779615e8e0a76a2b4d943aabfde0e394c985c0cb0376930f92c5b6998ef49ff4a13652b787503f55c4e3d8eebd6e1bc6db3a6d405d8405bd7a8db7cefc64d16e0d105a468f3d33d29e5744a24c4ac43ce0eb1bf6b559aed520b91108cda2de6e2c4f14bc4f4dc58712580e07d217c8cca1aaf7ac04bab3e7b1008b966f1ed4fba3fd93a0a9d3a27127e7aa587fbcc60d548300146bdc126982a58ff5342fc41a43f83a3d2722a26645bc961894e339b953e78ab395ff2fb854247ad06d446cc2944a1aefb90573115dc198f5c1efbc22bc6d7a74e41e666a643d5f85f57fde81b87ceff95353d22ae8bab11684180dd142642894d8dc34e402f802c2fd4a73508ca99124e428d67437c871dd96e506ffc39c0fc401f666b437adca41fd563cbcfd0fa22fbbf8112979c4e677fb533d981745cceed0fe96da6cc0593c430bbb71bcbf924f70b4547b0bb4d41c94a09a9ef1147935a5c75bb2f721fbd24ea6a9f5c9331187490ffa6d4e34e6bb30c2c54a0344724f01088fb2751a486f425362741664efb287bce66c4a544c96fa8b124d3c6b9eaca170c0b530799a6e878a57f402eb0016cf2689d55c76b2a91285e2273763f3afc5bc9398273f5338a06d>
```
The server verifies the presence of this magic payload before responding, effectively making the VPN server invisible to internet-wide active probes and port scanners.

---

## 📊 4. Preset Profiles Comparison

The converter provides six built-in profiles (supporting AmneziaWG v1.0, v1.5, v2, and v3/v3.1 per Mihomo v1.19.34):

| Profile | `version` | `Jc` | `Jmin` | `Jmax` | Extras | Recommended Use-Case |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **Auto / From Config** | *Preserved* | *Preserved* | *Preserved* | *Preserved* | Preserves input AWG or falls back to Light | Importing pre-tuned AWG `.conf` files without overwriting server keys. |
| **Light** *(Default)* | — | `3` | `1` | `3` | `S1=0, S2=0, H1..H4=1..4` | General bypass, gaming, low-bandwidth connections. |
| **Heavy** | — | `5` | `10` | `40` | `S1=0, S2=0, H1..H4=1..4` + `I1` | High-censorship regions (Iran MCI, Irancell, Rightel). |
| **AWG 1.5+ / v2** | — | `5` | `10` | `50` | Preserves `S3`/`S4`, `I1`–`I5`, `J1`–`J3` | Extended AWG 1.5 / v2 deployments. |
| **AWG v3 / v3.1** | `3` | `4` | `5` | `35` | `content-padding-addition: 0-32`, `random-trailers: true` | Next-gen AmneziaWG v3/v3.1 servers (`version: 3` engine in Mihomo). |
| **Custom** | *User* | *User* | *User* | *User* | Full `S1`–`S4`, `H1`–`H4`, `I1`–`I5`, `J1`–`J3`, `Itime`, and v3 fields | Network administrators tuning for specific ISP packet filters. |
