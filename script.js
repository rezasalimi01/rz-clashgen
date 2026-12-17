/**
 * WireGuard & AmneziaWG Converter
 * UI and features matching fevid_ref with Mihomo/Clash & AmneziaWG engine
 */

// --- Constants & Dictionaries ---

const DEFAULT_I1 = '<b 0xc70000000108ce1bf31eec7d93360000449e227e4596ed7f75c4d35ce31880b4133107c822c6355b51f0d7c1bba96d5c210a48aca01885fed0871cfc37d59137d73b506dc013bb4a13c060ca5b04b7ae215af71e37d6e8ff1db235f9fe0c25cb8b492471054a7c8d0d6077d430d07f6e87a8699287f6e69f54263c7334a8e144a29851429bf2e350e519445172d36953e96085110ce1fb641e5efad42c0feb4711ece959b72cc4d6f3c1e83251adb572b921534f6ac4b10927167f41fe50040a75acef62f45bded67c0b45b9d655ce374589cad6f568b8475b2e8921ff98628f86ff2eb5bcce6f3ddb7dc89e37c5b5e78ddc8d93a58896e530b5f9f1448ab3b7a1d1f24a63bf981634f6183a21af310ffa52e9ddf5521561760288669de01a5f2f1a4f922e68d0592026bbe4329b654d4f5d6ace4f6a23b8560b720a5350691c0037b10acfac9726add44e7d3e880ee6f3b0d6429ff33655c297fee786bb5ac032e48d2062cd45e305e6d8d8b82bfbf0fdbc5ec09943d1ad02b0b5868ac4b24bb10255196be883562c35a713002014016b8cc5224768b3d330016cf8ed9300fe6bf39b4b19b3667cddc6e7c7ebe4437a58862606a2a66bd4184b09ab9d2cd3d3faed4d2ab71dd821422a9540c4c5fa2a9b2e6693d411a22854a8e541ed930796521f03a54254074bc4c5bca152a1723260e7d70a24d49720acc544b41359cfc252385bda7de7d05878ac0ea0343c77715e145160e6562161dfe2024846dfda3ce99068817a2418e66e4f37dea40a21251c8a034f83145071d93baadf050ca0f95dc9ce2338fb082d64fbc8faba905cec66e65c0e1f9b003c32c943381282d4ab09bef9b6813ff3ff5118623d2617867e25f0601df583c3ac51bc6303f79e68d8f8de4b8363ec9c7728b3ec5fcd5274edfca2a42f2727aa223c557afb33f5bea4f64aeb252c0150ed734d4d8eccb257824e8e090f65029a3a042a51e5cc8767408ae07d55da8507e4d009ae72c47ddb138df3cab6cc023df2532f88fb5a4c4bd917fafde0f3134be09231c389c70bc55cb95a779615e8e0a76a2b4d943aabfde0e394c985c0cb0376930f92c5b6998ef49ff4a13652b787503f55c4e3d8eebd6e1bc6db3a6d405d8405bd7a8db7cefc64d16e0d105a468f3d33d29e5744a24c4ac43ce0eb1bf6b559aed520b91108cda2de6e2c4f14bc4f4dc58712580e07d217c8cca1aaf7ac04bab3e7b1008b966f1ed4fba3fd93a0a9d3a27127e7aa587fbcc60d548300146bdc126982a58ff5342fc41a43f83a3d2722a26645bc961894e339b953e78ab395ff2fb854247ad06d446cc2944a1aefb90573115dc198f5c1efbc22bc6d7a74e41e666a643d5f85f57fde81b87ceff95353d22ae8bab11684180dd142642894d8dc34e402f802c2fd4a73508ca99124e428d67437c871dd96e506ffc39c0fc401f666b437adca41fd563cbcfd0fa22fbbf8112979c4e677fb533d981745cceed0fe96da6cc0593c430bbb71bcbf924f70b4547b0bb4d41c94a09a9ef1147935a5c75bb2f721fbd24ea6a9f5c9331187490ffa6d4e34e6bb30c2c54a0344724f01088fb2751a486f425362741664efb287bce66c4a544c96fa8b124d3c6b9eaca170c0b530799a6e878a57f402eb0016cf2689d55c76b2a91285e2273763f3afc5bc9398273f5338a06d>';

// IATA City Codes (e.g. PrivadoVPN servers: tia -> Albania, rix -> Latvia, fra -> Germany, etc.)
const IATA_CITIES = {
    'rix': { country: 'Latvia', city: 'Riga', code: 'LV', flag: '🇱🇻' },
    'tia': { country: 'Albania', city: 'Tirana', code: 'AL', flag: '🇦🇱' },
    'ams': { country: 'Netherlands', city: 'Amsterdam', code: 'NL', flag: '🇳🇱' },
    'fra': { country: 'Germany', city: 'Frankfurt', code: 'DE', flag: '🇩🇪' },
    'ber': { country: 'Germany', city: 'Berlin', code: 'DE', flag: '🇩🇪' },
    'par': { country: 'France', city: 'Paris', code: 'FR', flag: '🇫🇷' },
    'cdg': { country: 'France', city: 'Paris', code: 'FR', flag: '🇫🇷' },
    'lon': { country: 'United Kingdom', city: 'London', code: 'GB', flag: '🇬🇧' },
    'lhr': { country: 'United Kingdom', city: 'London', code: 'GB', flag: '🇬🇧' },
    'man': { country: 'United Kingdom', city: 'Manchester', code: 'GB', flag: '🇬🇧' },
    'zrh': { country: 'Switzerland', city: 'Zurich', code: 'CH', flag: '🇨🇭' },
    'gva': { country: 'Switzerland', city: 'Geneva', code: 'CH', flag: '🇨🇭' },
    'vie': { country: 'Austria', city: 'Vienna', code: 'AT', flag: '🇦🇹' },
    'bru': { country: 'Belgium', city: 'Brussels', code: 'BE', flag: '🇧🇪' },
    'mad': { country: 'Spain', city: 'Madrid', code: 'ES', flag: '🇪🇸' },
    'bcn': { country: 'Spain', city: 'Barcelona', code: 'ES', flag: '🇪🇸' },
    'lis': { country: 'Portugal', city: 'Lisbon', code: 'PT', flag: '🇵🇹' },
    'rom': { country: 'Italy', city: 'Rome', code: 'IT', flag: '🇮🇹' },
    'fco': { country: 'Italy', city: 'Rome', code: 'IT', flag: '🇮🇹' },
    'mil': { country: 'Italy', city: 'Milan', code: 'IT', flag: '🇮🇹' },
    'mxp': { country: 'Italy', city: 'Milan', code: 'IT', flag: '🇮🇹' },
    'sto': { country: 'Sweden', city: 'Stockholm', code: 'SE', flag: '🇸🇪' },
    'arn': { country: 'Sweden', city: 'Stockholm', code: 'SE', flag: '🇸🇪' },
    'osl': { country: 'Norway', city: 'Oslo', code: 'NO', flag: '🇳🇴' },
    'cph': { country: 'Denmark', city: 'Copenhagen', code: 'DK', flag: '🇩🇰' },
    'hel': { country: 'Finland', city: 'Helsinki', code: 'FI', flag: '🇫🇮' },
    'waw': { country: 'Poland', city: 'Warsaw', code: 'PL', flag: '🇵🇱' },
    'prg': { country: 'Czechia', city: 'Prague', code: 'CZ', flag: '🇨🇿' },
    'bud': { country: 'Hungary', city: 'Budapest', code: 'HU', flag: '🇭🇺' },
    'sof': { country: 'Bulgaria', city: 'Sofia', code: 'BG', flag: '🇧🇬' },
    'ath': { country: 'Greece', city: 'Athens', code: 'GR', flag: '🇬🇷' },
    'ist': { country: 'Turkey', city: 'Istanbul', code: 'TR', flag: '🇹🇷' },
    'nyc': { country: 'United States', city: 'New York', code: 'US', flag: '🇺🇸' },
    'ewr': { country: 'United States', city: 'New York', code: 'US', flag: '🇺🇸' },
    'jfk': { country: 'United States', city: 'New York', code: 'US', flag: '🇺🇸' },
    'lax': { country: 'United States', city: 'Los Angeles', code: 'US', flag: '🇺🇸' },
    'chi': { country: 'United States', city: 'Chicago', code: 'US', flag: '🇺🇸' },
    'ord': { country: 'United States', city: 'Chicago', code: 'US', flag: '🇺🇸' },
    'mia': { country: 'United States', city: 'Miami', code: 'US', flag: '🇺🇸' },
    'dal': { country: 'United States', city: 'Dallas', code: 'US', flag: '🇺🇸' },
    'dfw': { country: 'United States', city: 'Dallas', code: 'US', flag: '🇺🇸' },
    'sea': { country: 'United States', city: 'Seattle', code: 'US', flag: '🇺🇸' },
    'pdx': { country: 'United States', city: 'Portland', code: 'US', flag: '🇺🇸' },
    'atl': { country: 'United States', city: 'Atlanta', code: 'US', flag: '🇺🇸' },
    'was': { country: 'United States', city: 'Washington', code: 'US', flag: '🇺🇸' },
    'iad': { country: 'United States', city: 'Washington', code: 'US', flag: '🇺🇸' },
    'dca': { country: 'United States', city: 'Washington', code: 'US', flag: '🇺🇸' },
    'stl': { country: 'United States', city: 'St. Louis', code: 'US', flag: '🇺🇸' },
    'sfo': { country: 'United States', city: 'San Francisco', code: 'US', flag: '🇺🇸' },
    'sjc': { country: 'United States', city: 'San Jose', code: 'US', flag: '🇺🇸' },
    'den': { country: 'United States', city: 'Denver', code: 'US', flag: '🇺🇸' },
    'bos': { country: 'United States', city: 'Boston', code: 'US', flag: '🇺🇸' },
    'phx': { country: 'United States', city: 'Phoenix', code: 'US', flag: '🇺🇸' },
    'yyz': { country: 'Canada', city: 'Toronto', code: 'CA', flag: '🇨🇦' },
    'yul': { country: 'Canada', city: 'Montreal', code: 'CA', flag: '🇨🇦' },
    'yyc': { country: 'Canada', city: 'Calgary', code: 'CA', flag: '🇨🇦' },
    'yvr': { country: 'Canada', city: 'Vancouver', code: 'CA', flag: '🇨🇦' },
    'syd': { country: 'Australia', city: 'Sydney', code: 'AU', flag: '🇦🇺' },
    'mel': { country: 'Australia', city: 'Melbourne', code: 'AU', flag: '🇦🇺' },
    'tyo': { country: 'Japan', city: 'Tokyo', code: 'JP', flag: '🇯🇵' },
    'sin': { country: 'Singapore', city: 'Singapore', code: 'SG', flag: '🇸🇬' },
    'hkg': { country: 'Hong Kong', city: 'Hong Kong', code: 'HK', flag: '🇭🇰' },
    'sel': { country: 'South Korea', city: 'Seoul', code: 'KR', flag: '🇰🇷' },
    'dxb': { country: 'United Arab Emirates', city: 'Dubai', code: 'AE', flag: '🇦🇪' },
    'tlv': { country: 'Israel', code: 'IL', flag: '🇮🇱' },
    'jnb': { country: 'South Africa', code: 'ZA', flag: '🇿🇦' },
    'sao': { country: 'Brazil', code: 'BR', flag: '🇧🇷' },
    'eze': { country: 'Argentina', code: 'AR', flag: '🇦🇷' },
    'scl': { country: 'Chile', code: 'CL', flag: '🇨🇱' },
    'mex': { country: 'Mexico', code: 'MX', flag: '🇲🇽' },
    'del': { country: 'India', code: 'IN', flag: '🇮🇳' },
    'bom': { country: 'India', code: 'IN', flag: '🇮🇳' },
    'akl': { country: 'New Zealand', code: 'NZ', flag: '🇳🇿' },
    'kef': { country: 'Iceland', code: 'IS', flag: '🇮🇸' },
    'dub': { country: 'Ireland', code: 'IE', flag: '🇮🇪' },
    'zag': { country: 'Croatia', code: 'HR', flag: '🇭🇷' },
    'beg': { country: 'Serbia', code: 'RS', flag: '🇷🇸' },
    'sar': { country: 'Bosnia', code: 'BA', flag: '🇧🇦' },
    'skp': { country: 'North Macedonia', code: 'MK', flag: '🇲🇰' },
    'tll': { country: 'Estonia', code: 'EE', flag: '🇪🇪' },
    'vno': { country: 'Lithuania', code: 'LT', flag: '🇱🇹' },
    'kbp': { country: 'Ukraine', code: 'UA', flag: '🇺🇦' },
    'otp': { country: 'Romania', code: 'RO', flag: '🇷🇴' },
    'lju': { country: 'Slovenia', code: 'SI', flag: '🇸🇮' },
    'bts': { country: 'Slovakia', code: 'SK', flag: '🇸🇰' },
    'nic': { country: 'Cyprus', code: 'CY', flag: '🇨🇾' },
    'mla': { country: 'Malta', code: 'MT', flag: '🇲🇹' }
};

const COUNTRY_FLAGS = {
    "AD": "🇦🇩", "AE": "🇦🇪", "AF": "🇦🇫", "AG": "🇦🇬", "AI": "🇦🇮", "AL": "🇦🇱",
    "AM": "🇦🇲", "AO": "🇦🇴", "AR": "🇦🇷", "AS": "🇦🇸", "AT": "🇦🇹", "AU": "🇦🇺",
    "AW": "🇦🇼", "AX": "🇦🇽", "AZ": "🇦🇿", "BA": "🇧🇦", "BB": "🇧🇧", "BD": "🇧🇩",
    "BE": "🇧🇪", "BF": "🇧🇫", "BG": "🇧🇬", "BH": "🇧🇭", "BI": "🇧🇮", "BJ": "🇧🇯",
    "BM": "🇧🇲", "BN": "🇧🇳", "BO": "🇧🇴", "BR": "🇧🇷", "BS": "🇧🇸", "BT": "🇧🇹",
    "BW": "🇧🇼", "BY": "🇧🇾", "BZ": "🇧🇿", "CA": "🇨🇦", "CH": "🇨🇭", "CI": "🇨🇮",
    "CL": "🇨🇱", "CM": "🇨🇲", "CN": "🇨🇳", "CO": "🇨🇴", "CR": "🇨🇷", "CU": "🇨🇺",
    "CY": "🇨🇾", "CZ": "🇨🇿", "DE": "🇩🇪", "DK": "🇩🇰", "DO": "🇩🇴", "DZ": "🇩🇿",
    "EC": "🇪🇨", "EE": "🇪🇪", "EG": "🇪🇬", "ES": "🇪🇸", "ET": "🇪🇹", "FI": "🇫🇮",
    "FR": "🇫🇷", "GB": "🇬🇧", "GE": "🇬🇪", "GH": "🇬🇭", "GR": "🇬🇷", "GT": "🇬🇹",
    "HK": "🇭🇰", "HR": "🇭🇷", "HU": "🇭🇺", "ID": "🇮🇩", "IE": "🇮🇪", "IL": "🇮🇱",
    "IN": "🇮🇳", "IQ": "🇮🇶", "IR": "🇮🇷", "IS": "🇮🇸", "IT": "🇮🇹", "JM": "🇯🇲",
    "JO": "🇯🇴", "JP": "🇯🇵", "KE": "🇰🇪", "KR": "🇰🇷", "KW": "🇰🇼", "KZ": "🇰🇿",
    "LB": "🇱🇧", "LT": "🇱🇹", "LU": "🇱🇺", "LV": "🇱🇻", "MA": "🇲🇦", "MC": "🇲🇨",
    "MD": "🇲🇩", "ME": "🇲🇪", "MK": "🇲🇰", "MT": "🇲🇹", "MX": "🇲🇽", "MY": "🇲🇾",
    "NG": "🇳🇬", "NL": "🇳🇱", "NO": "🇳🇴", "NZ": "🇳🇿", "OM": "🇴🇲", "PA": "🇵🇦",
    "PE": "🇵🇪", "PH": "🇵🇭", "PK": "🇵🇰", "PL": "🇵🇱", "PT": "🇵🇹", "QA": "🇶🇦",
    "RO": "🇷🇴", "RS": "🇷🇸", "RU": "🇷🇺", "SA": "🇸🇦", "SE": "🇸🇪", "SG": "🇸🇬",
    "SI": "🇸🇮", "SK": "🇸🇰", "TH": "🇹🇭", "TR": "🇹🇷", "TW": "🇹🇼", "UA": "🇺🇦",
    "US": "🇺🇸", "UZ": "🇺🇿", "VN": "🇻🇳", "ZA": "🇿🇦"
};

const COUNTRY_NAMES_EN = {
    'AL': 'Albania', 'AM': 'Armenia', 'AR': 'Argentina', 'AT': 'Austria', 'AU': 'Australia',
    'BE': 'Belgium', 'BG': 'Bulgaria', 'BR': 'Brazil', 'CA': 'Canada', 'CH': 'Switzerland',
    'CL': 'Chile', 'CY': 'Cyprus', 'CZ': 'Czechia', 'DE': 'Germany', 'DK': 'Denmark',
    'EE': 'Estonia', 'ES': 'Spain', 'FI': 'Finland', 'FR': 'France', 'GB': 'United Kingdom',
    'GR': 'Greece', 'HK': 'Hong Kong', 'HR': 'Croatia', 'HU': 'Hungary', 'IE': 'Ireland',
    'IL': 'Israel', 'IN': 'India', 'IS': 'Iceland', 'IT': 'Italy', 'JP': 'Japan',
    'KR': 'South Korea', 'LT': 'Lithuania', 'LU': 'Luxembourg', 'LV': 'Latvia', 'MD': 'Moldova',
    'MK': 'North Macedonia', 'MT': 'Malta', 'MX': 'Mexico', 'MY': 'Malaysia', 'NL': 'Netherlands',
    'NO': 'Norway', 'NZ': 'New Zealand', 'PL': 'Poland', 'PT': 'Portugal', 'RO': 'Romania',
    'RS': 'Serbia', 'SE': 'Sweden', 'SG': 'Singapore', 'SI': 'Slovenia', 'SK': 'Slovakia',
    'TR': 'Turkey', 'UA': 'Ukraine', 'US': 'United States', 'ZA': 'South Africa'
};

const AMNEZIA_KEYS = ['version', 'jc', 'jmin', 'jmax', 's1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4'];
const AMNEZIA15_KEYS = ['i1', 'i2', 'i3', 'i4', 'i5', 'j1', 'j2', 'j3', 'itime', 'header-protection-key', 'content-padding-addition', 'rekey-after-time', 'rekey-timeout', 'reject-after-time', 'keepalive-timeout', 'max-handshake-attempts', 'random-trailers', 'disable-cookies'];

// Privado Test Sample
const SAMPLE_UNIVERSAL_CONFIG = `# --- 1. WireGuard / AmneziaWG (Privado Latvia) ---
# privado.rix-003
[Interface]
PrivateKey = +MoCdc0B3jvrghrSiHsmKSxPYQdLHVRXyehYcSDWJG4=
Address = 100.64.61.144/32
DNS = 198.18.0.1, 198.18.0.2
MTU = 1420

[Peer]
PublicKey = KgTUh3KLijVluDvNpzDCJJfrJ7EyLzYLmdHCksG4sRg=
AllowedIPs = 0.0.0.0/0
Endpoint = 91.148.248.16:51820

# --- 2. OpenVPN (.ovpn) Server ---
client
dev tun
proto udp
remote us-chicago.ovpn.net 1194
resolv-retry infinite
cipher AES-256-GCM
auth SHA256

<ca>
-----BEGIN CERTIFICATE-----
MIIBCAJBAK5z6X...example-ca...
-----END CERTIFICATE-----
</ca>

# --- 3. VLESS Reality (Germany Frankfurt) ---
vless://12345678-1234-1234-1234-123456789abc@fra.server.com:443?encryption=none&security=reality&sni=speed.cloudflare.com&fp=chrome&pbk=xyz987654321&sid=ab12cd34&type=tcp&flow=xtls-rprx-vision#🇩🇪 Frankfurt Reality

# --- 4. VMess WebSocket (Netherlands Amsterdam) ---
vmess://eyJ2IjoiMiIsInBzIjoi8J+Hs/Cfh7EgQW1zdGVyZGFtIFZNZXNzIiwiYWRkIjoiYW1zLnNlcnZlci5jb20iLCJwb3J0Ijo0NDMsImlkIjoiOTg3NjU0MzItMTIzNC0xMjM0LTEyMzQtMTIzNDU2Nzg5YWJjIiwiYWlkIjowLCJzY3kiOiJhdXRvIiwibmV0Ijoid3MiLCJ0eXBlIjoibm9uZSIsImhvc3QiOiJhbXMuc2VydmVyLmNvbSIsInBhdGgiOiIvd3MtcGF0aCIsInRscyI6InRscyIsInNuaSI6ImFtcy5zZXJ2ZXIuY29tIn0=

# --- 5. Trojan TLS (United Kingdom London) ---
trojan://secretpass@lon.server.com:443?security=tls&sni=lon.server.com&type=tcp#🇬🇧 London Trojan

# --- 6. Shadowsocks (United States New York) ---
ss://Y2hhY2hhMjAtaWV0Zi1wb2x5MTMwNTpzc3Bhc3N3b3JkQG55Yy5zZXJ2ZXIuY29tOjgzODg=#🇺🇸 New York Shadowsocks

# --- 7. Hysteria 2 (Japan Tokyo) ---
hy2://pass123@tokyo.server.com:8443?sni=tokyo.server.com&insecure=1#🇯🇵 Tokyo Hysteria2
`;


// --- State ---
let parsedConfigs = [];
let generatedClashYaml = '';
let generatedOutputConfigs = [];

// Helper
function getById(id) {
    return typeof document !== 'undefined' ? document.getElementById(id) : null;
}

// --- DOM Initialization ---

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        // Theme setup
        const savedTheme = localStorage.getItem('theme') || 'dark';
        setTheme(savedTheme);

        const themeBtn = getById('themeToggleBtn');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const currentTheme = document.body.getAttribute('data-theme') || 'dark';
                setTheme(currentTheme === 'dark' ? 'light' : 'dark');
            });
        }

        // PWA Service Worker & Install Prompt
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof location !== 'undefined' && location.protocol.startsWith('http')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
        const pwaInstallBtn = getById('pwaInstallBtn');
        let deferredInstallPrompt = null;
        const isStandalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true);
        const isIosSafari = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalone;

        if (pwaInstallBtn && !isStandalone) {
            if (isIosSafari) {
                pwaInstallBtn.classList.remove('hidden');
            }
            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                deferredInstallPrompt = e;
                pwaInstallBtn.classList.remove('hidden');
            });
            window.addEventListener('appinstalled', () => {
                deferredInstallPrompt = null;
                pwaInstallBtn.classList.add('hidden');
                showNotification('App installed! You can launch it from your home screen.', 'success');
            });
            pwaInstallBtn.addEventListener('click', async () => {
                if (deferredInstallPrompt) {
                    deferredInstallPrompt.prompt();
                    const { outcome } = await deferredInstallPrompt.userChoice;
                    if (outcome === 'accepted') pwaInstallBtn.classList.add('hidden');
                    deferredInstallPrompt = null;
                } else if (isIosSafari) {
                    showNotification('iOS Safari: Tap the Share button (↑) and choose "Add to Home Screen".', 'info');
                }
            });
        }

        // Default I1 value
        const i1Input = getById('i1_1');
        if (i1Input) i1Input.value = DEFAULT_I1;

        // File Drag and Drop on Label and Textarea
        const uploadLabel = getById('fileUploadLabel');
        const confInput = getById('confInput');

        [uploadLabel, confInput].forEach(el => {
            if (!el) return;
            ['dragenter', 'dragover'].forEach(ev => {
                el.addEventListener(ev, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    uploadLabel.classList.add('drag-over');
                    confInput.classList.add('drag-over');
                });
            });
            ['dragleave', 'drop'].forEach(ev => {
                el.addEventListener(ev, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    uploadLabel.classList.remove('drag-over');
                    confInput.classList.remove('drag-over');
                });
            });
            el.addEventListener('drop', (e) => {
                const files = e.dataTransfer.files;
                handleFiles(files);
            });
        });

        const fileInput = getById('wgFiles');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                handleFiles(e.target.files);
            });
        }

        // Convert, Load Sample, Clear Buttons
        const convertBtn = getById('convertBtn');
        if (convertBtn) convertBtn.addEventListener('click', handleConvertAction);

        // Subscription Link Fetch Mode & User-Agent Controls
        const subWorkerUrlInput = getById('subWorkerUrl');
        if (subWorkerUrlInput) {
            const savedWorkerUrl = localStorage.getItem('clashgen_sub_worker_url') || '';
            if (savedWorkerUrl) subWorkerUrlInput.value = savedWorkerUrl;
            subWorkerUrlInput.addEventListener('input', () => {
                localStorage.setItem('clashgen_sub_worker_url', subWorkerUrlInput.value.trim());
            });
        }

        document.querySelectorAll('input[name="sublinkFetchMode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                const isWorker = getById('subFetchWorker')?.checked ?? false;
                const workerOpts = getById('subWorkerOptions');
                const directHint = getById('subDirectHint');
                if (workerOpts) workerOpts.classList.toggle('hidden', !isWorker);
                if (directHint) directHint.classList.toggle('hidden', isWorker);
            });
        });

        const subUaPreset = getById('subUserAgentPreset');
        const subUaCustom = getById('subUserAgentCustom');
        if (subUaPreset) {
            subUaPreset.addEventListener('change', () => {
                if (subUaCustom) {
                    subUaCustom.classList.toggle('hidden', subUaPreset.value !== 'custom');
                }
            });
        }

        const loadSampleBtn = getById('loadSampleBtn');
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener('click', async () => {
                const existingContent = confInput.value.trim();
                if (existingContent) {
                    const choice = await confirmAppendOrReplace({
                        incomingContent: SAMPLE_UNIVERSAL_CONFIG,
                        incomingCount: 7,
                        title: 'Load Multi-Protocol Sample'
                    });
                    if (choice === 'append') {
                        confInput.value = existingContent + '\n\n' + SAMPLE_UNIVERSAL_CONFIG;
                        showNotification('Appended multi-protocol sample configuration', 'success');
                        convert();
                    } else if (choice === 'replace') {
                        confInput.value = SAMPLE_UNIVERSAL_CONFIG;
                        showNotification('Loaded multi-protocol sample configuration', 'success');
                        convert();
                    }
                } else {
                    confInput.value = SAMPLE_UNIVERSAL_CONFIG;
                    showNotification('Loaded multi-protocol sample configuration', 'success');
                    convert();
                }
            });
        }

        const clearBtn = getById('clearBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                confInput.value = '';
                parsedConfigs = [];
                generatedOutputConfigs = [];
                generatedClashYaml = '';
                wgClashModeUserSelected = false;
                junkProfileUserSelected = false;
                lastHydratedWgSignature = '';
                wgClashGlobalMode = 'standard';
                wgNodeAmneziaMap = {};
                getById('configTabsContainer').classList.add('hidden');
                getById('yamlOutput').classList.add('hidden');
                syncDpiVisibilityWithInput();
                showNotification('Cleared all input and output', 'info');
            });
        }

        if (confInput) {
            confInput.addEventListener('input', () => {
                syncDpiVisibilityWithInput();
            });
        }

        // DPI Accordion manual toggle
        const dpiHeader = getById('dpiAccordionHeader');
        if (dpiHeader) {
            dpiHeader.addEventListener('click', () => {
                const acc = getById('dpiAccordion');
                if (acc) setDpiAccordionOpen(!acc.classList.contains('open'));
            });
        }

        // Format Radio Buttons
        document.querySelectorAll('input[name="option"]').forEach(radio => {
            radio.addEventListener('change', () => {
                updateFormatVisibility();
                if (confInput.value.trim()) {
                    convert();
                }
            });
        });

        // WireGuard Clash Output Mode Segmented Buttons
        document.querySelectorAll('#wgClashModeCard .wg-seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                wgClashModeUserSelected = true;
                const mode = btn.getAttribute('data-mode') || 'standard';
                setWgClashMode(mode, true);
            });
        });

        const wgAllStdBtn = getById('wgAllStandardBtn');
        if (wgAllStdBtn) {
            wgAllStdBtn.addEventListener('click', () => {
                wgClashModeUserSelected = true;
                const wgNodes = getDetectedWireGuardNodes((getById('confInput')?.value || '').trim());
                wgNodes.forEach((p, idx) => { wgNodeAmneziaMap[getWgNodeKey(p, idx)] = false; });
                wgClashGlobalMode = 'custom';
                syncDpiVisibilityWithInput();
                if (getById('confInput')?.value.trim()) convert();
            });
        }

        const wgAllAwgBtn = getById('wgAllAmneziaBtn');
        if (wgAllAwgBtn) {
            wgAllAwgBtn.addEventListener('click', () => {
                wgClashModeUserSelected = true;
                const wgNodes = getDetectedWireGuardNodes((getById('confInput')?.value || '').trim());
                wgNodes.forEach((p, idx) => { wgNodeAmneziaMap[getWgNodeKey(p, idx)] = true; });
                wgClashGlobalMode = 'custom';
                syncDpiVisibilityWithInput();
                if (getById('confInput')?.value.trim()) convert();
            });
        }

        const editLoadedAmneziaBtn = getById('editLoadedAmneziaBtn');
        if (editLoadedAmneziaBtn) {
            editLoadedAmneziaBtn.addEventListener('click', () => {
                const wgNodes = getDetectedWireGuardNodes((getById('confInput')?.value || '').trim());
                if (wgNodes.length) hydrateAmneziaControlsFromNodes(wgNodes, true);
                const junk3 = getById('junk3');
                if (junk3) junk3.checked = true;
                junkProfileUserSelected = true;
                syncJunkProfilePanels();
                updateDpiSummaryBadge(true);
                setDpiAccordionOpen(true);
                const jcInput = getById('jc1');
                if (jcInput) jcInput.focus();
            });
        }

        const loadFromConfigJunkBtn = getById('loadFromConfigJunkBtn');
        if (loadFromConfigJunkBtn) {
            loadFromConfigJunkBtn.addEventListener('click', () => {
                const wgNodes = getDetectedWireGuardNodes((getById('confInput')?.value || '').trim());
                if (!wgNodes.length) return;
                hydrateAmneziaControlsFromNodes(wgNodes, true);
                updateDpiSummaryBadge(true);
                if (confInput && confInput.value.trim()) convert();
                showNotification('Reloaded AmneziaWG parameters from input config', 'success');
            });
        }

        // Junk Radio Buttons
        function syncJunkProfilePanels() {
            const isCustom = getById('junk3')?.checked ?? false;
            const isV3 = getById('junkV3')?.checked ?? false;
            const customInputs = getById('standard-junk-inputs');
            const v3Inputs = getById('awg-v3-inputs');
            if (customInputs) customInputs.classList.toggle('hidden', !isCustom);
            if (v3Inputs) v3Inputs.classList.toggle('hidden', !(isCustom || isV3));
        }

        document.querySelectorAll('input[name="junk"]').forEach(radio => {
            radio.addEventListener('change', () => {
                junkProfileUserSelected = true;
                if (getById('junkV3')?.checked) {
                    if (getById('awgVersion') && !getById('awgVersion').value) getById('awgVersion').value = '3';
                    if (getById('awgContentPadding') && !getById('awgContentPadding').value) getById('awgContentPadding').value = '0-32';
                    if (getById('awgRandomTrailers')) getById('awgRandomTrailers').checked = true;
                }
                syncJunkProfilePanels();
                updateDpiSummaryBadge();
                if (confInput && confInput.value.trim()) convert();
            });
        });

        [
            'jc1', 'jmin1', 'jmax1', 's1_1', 's2_1', 'h1_1', 'h2_1', 'h3_1', 'h4_1',
            's3_1', 's4_1', 'itime_1', 'i1_1', 'i2_1', 'i3_1', 'i4_1', 'i5_1', 'j1_1', 'j2_1', 'j3_1',
            'awgVersion', 'awgContentPadding', 'awgHeaderProtectionKey',
            'awgRandomTrailers', 'awgDisableCookies',
            'awgRekeyAfterTime', 'awgRekeyTimeout', 'awgRejectAfterTime', 'awgKeepaliveTimeout', 'awgMaxHandshakeAttempts'
        ].forEach(id => {
            const el = getById(id);
            if (el) {
                el.addEventListener('change', () => {
                    updateDpiSummaryBadge();
                    if (confInput && confInput.value.trim()) convert();
                });
            }
        });

        // Amnezia 1.5 Toggle
        const amnezia15Toggle = getById('enableAmnezia15');
        if (amnezia15Toggle) {
            amnezia15Toggle.addEventListener('change', (e) => {
                const inputs = getById('amnezia15-inputs');
                if (inputs) inputs.classList.toggle('hidden', !e.target.checked);
                updateDpiSummaryBadge();
                if (confInput && confInput.value.trim()) convert();
            });
        }

        const customMtuInput = getById('customMTU');
        if (customMtuInput) {
            customMtuInput.addEventListener('change', () => {
                updateDpiSummaryBadge();
                if (confInput && confInput.value.trim()) convert();
            });
        }

        // Reset I1 button
        const resetI1Btn = getById('resetAmnezia15Btn');
        if (resetI1Btn) {
            resetI1Btn.addEventListener('click', () => {
                if (i1Input) i1Input.value = DEFAULT_I1;
                showNotification('Reset I1 parameter to default payload', 'success');
            });
        }

        // Randomize Junk button
        const randomJunkBtn = getById('randomJunkBtn');
        if (randomJunkBtn) {
            randomJunkBtn.addEventListener('click', () => {
                const jc = Math.floor(Math.random() * 20) + 3;
                const jmin = Math.floor(Math.random() * 20) + 1;
                const jmax = jmin + Math.floor(Math.random() * 30) + 2;
                getById('jc1').value = jc;
                getById('jmin1').value = jmin;
                getById('jmax1').value = jmax;
                const junk3 = getById('junk3');
                if (junk3) junk3.checked = true;
                const customInputs = getById('standard-junk-inputs');
                if (customInputs) customInputs.classList.remove('hidden');
                showNotification(`Generated random junk: jc=${jc}, jmin=${jmin}, jmax=${jmax}`, 'info');
            });
        }

        // Reset Junk button
        const resetJunkBtn = getById('resetJunkBtn');
        if (resetJunkBtn) {
            resetJunkBtn.addEventListener('click', () => {
                getById('jc1').value = '3';
                getById('jmin1').value = '1';
                getById('jmax1').value = '3';
                ['s1_1', 's2_1', 'h1_1', 'h2_1', 'h3_1', 'h4_1', 's3_1', 's4_1', 'itime_1',
                 'i2_1', 'i3_1', 'i4_1', 'i5_1', 'j1_1', 'j2_1', 'j3_1',
                 'awgVersion', 'awgContentPadding', 'awgHeaderProtectionKey',
                 'awgRekeyAfterTime', 'awgRekeyTimeout', 'awgRejectAfterTime', 'awgKeepaliveTimeout', 'awgMaxHandshakeAttempts'
                ].forEach(id => { const el = getById(id); if (el) el.value = ''; });
                if (getById('awgRandomTrailers')) getById('awgRandomTrailers').checked = false;
                if (getById('awgDisableCookies')) getById('awgDisableCookies').checked = false;
                const junk1 = getById('junk1');
                if (junk1) junk1.checked = true;
                syncJunkProfilePanels();
                updateDpiSummaryBadge();
                if (confInput && confInput.value.trim()) convert();
                showNotification('Reset junk parameters to defaults (3, 1, 3)', 'info');
            });
        }

        // DNS Mode & Provider Persistence Helper
        const DNS_STORAGE_KEY = 'clashGenDnsSettings';
        const BOOTSTRAP_PRESETS = {
            'doh-ip': 'https://1.1.1.1/dns-query, https://8.8.8.8/dns-query',
            'dot-ip': 'tls://1.1.1.1, tls://8.8.8.8',
            'iran-ip': '178.22.122.100, 185.51.200.2',
            'plain-ip': '1.1.1.1, 1.0.0.1'
        };

        function saveDnsSettings() {
            try {
                const payload = {
                    dnsMode: getById('dnsMode')?.value || 'redir-host-proxy',
                    dnsProvider: getById('dnsProvider')?.value || 'nextdns',
                    mainDns: getById('mainDnsInput')?.value || '',
                    proxyServerDns: getById('proxyServerDnsInput')?.value || '',
                    bootstrapPreset: getById('bootstrapPresetSelect')?.value || 'plain-ip',
                    bootstrapDns: getById('bootstrapDnsInput')?.value || '',
                    directDns: getById('directDnsInput')?.value || ''
                };
                localStorage.setItem(DNS_STORAGE_KEY, JSON.stringify(payload));
            } catch (e) {}
        }

        function syncBootstrapPresetFromInput() {
            const sel = getById('bootstrapPresetSelect');
            const inp = getById('bootstrapDnsInput');
            if (!sel || !inp) return;
            const norm = inp.value.split(/[,\n]+/).map(s => s.trim()).filter(Boolean).join(', ');
            const matched = Object.entries(BOOTSTRAP_PRESETS).find(([, val]) => val === norm);
            sel.value = matched ? matched[0] : 'custom';
        }

        function renderDnsFeedback(inputEl, feedbackEl, res) {
            if (!inputEl || !feedbackEl) return;
            inputEl.classList.remove('is-valid', 'is-warning', 'is-invalid');
            feedbackEl.classList.remove('error', 'warning');
            feedbackEl.innerHTML = '';

            if (res.status === 'valid') {
                if (inputEl.value.trim()) inputEl.classList.add('is-valid');
                feedbackEl.classList.add('hidden');
                return;
            }

            inputEl.classList.add(res.status === 'error' ? 'is-invalid' : 'is-warning');
            feedbackEl.classList.add(res.status === 'error' ? 'error' : 'warning');
            feedbackEl.classList.remove('hidden');

            const textSpan = document.createElement('span');
            textSpan.textContent = res.message;
            feedbackEl.appendChild(textSpan);

            if (res.quickFix) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'dns-quick-fix';
                btn.textContent = 'Fix';
                btn.addEventListener('click', () => {
                    inputEl.value = res.quickFix;
                    if (inputEl.id === 'bootstrapDnsInput') syncBootstrapPresetFromInput();
                    saveDnsSettings();
                    validateAllDnsInputsUI();
                    if (confInput && confInput.value.trim()) convert();
                });
                feedbackEl.appendChild(btn);
            }
        }

        function validateAllDnsInputsUI() {
            const dnsMode = getById('dnsMode')?.value || 'redir-host-proxy';
            const fields = [
                { id: 'mainDnsInput', fbId: 'mainDnsFeedback', type: 'main' },
                { id: 'proxyServerDnsInput', fbId: 'proxyServerDnsFeedback', type: 'proxyServer' },
                { id: 'bootstrapDnsInput', fbId: 'bootstrapDnsFeedback', type: 'bootstrap' },
                { id: 'directDnsInput', fbId: 'directDnsFeedback', type: 'direct' }
            ];
            let firstError = null;
            for (const f of fields) {
                const inp = getById(f.id);
                const fb = getById(f.fbId);
                if (!inp) continue;
                const res = validateDnsField(f.type, inp.value, { dnsMode });
                renderDnsFeedback(inp, fb, res);
                if (res.status === 'error' && !firstError) {
                    firstError = { input: inp, message: res.message };
                }
            }
            return firstError;
        }

        function updateDnsModeHint(val) {
            const hint = getById('dnsModeHint');
            if (!hint) return;
            if (val === 'fake-ip') {
                hint.textContent = 'Fake-IP responds in 0ms; domain is resolved by remote server matching its country (100% leak-proof).';
            } else if (val === 'redir-host-proxy') {
                hint.textContent = 'All international DNS queries are routed encrypted through the PROXY tunnel with #PROXY tag.';
            } else {
                hint.textContent = 'Real IP resolution using encrypted local DoH/DoT upstream.';
            }
        }

        // Restore saved DNS settings from localStorage
        try {
            const savedDnsRaw = localStorage.getItem(DNS_STORAGE_KEY);
            if (savedDnsRaw) {
                const savedDns = JSON.parse(savedDnsRaw);
                if (savedDns.dnsMode && getById('dnsMode')) {
                    getById('dnsMode').value = savedDns.dnsMode;
                    updateDnsModeHint(savedDns.dnsMode);
                }
                if (savedDns.dnsProvider && getById('dnsProvider')) {
                    getById('dnsProvider').value = savedDns.dnsProvider;
                }
                if (savedDns.mainDns && getById('mainDnsInput')) getById('mainDnsInput').value = savedDns.mainDns;
                if (savedDns.proxyServerDns && getById('proxyServerDnsInput')) getById('proxyServerDnsInput').value = savedDns.proxyServerDns;
                if (savedDns.bootstrapDns && getById('bootstrapDnsInput')) getById('bootstrapDnsInput').value = savedDns.bootstrapDns;
                if (savedDns.bootstrapPreset && getById('bootstrapPresetSelect')) {
                    getById('bootstrapPresetSelect').value = savedDns.bootstrapPreset;
                } else {
                    syncBootstrapPresetFromInput();
                }
                if (savedDns.directDns && getById('directDnsInput')) getById('directDnsInput').value = savedDns.directDns;
            }
        } catch (e) {}

        // DNS Mode Change
        const dnsModeSelect = getById('dnsMode');
        if (dnsModeSelect) {
            dnsModeSelect.addEventListener('change', () => {
                updateDnsModeHint(dnsModeSelect.value);
                saveDnsSettings();
                validateAllDnsInputsUI();
                if (confInput && confInput.value.trim()) convert();
            });
        }

        // Bootstrap Nameserver Preset Selector
        const bootstrapPresetSelect = getById('bootstrapPresetSelect');
        const bootstrapDnsInput = getById('bootstrapDnsInput');
        if (bootstrapPresetSelect && bootstrapDnsInput) {
            bootstrapPresetSelect.addEventListener('change', () => {
                const val = bootstrapPresetSelect.value;
                if (BOOTSTRAP_PRESETS[val]) {
                    bootstrapDnsInput.value = BOOTSTRAP_PRESETS[val];
                }
                saveDnsSettings();
                validateAllDnsInputsUI();
                if (confInput && confInput.value.trim()) convert();
            });
            bootstrapDnsInput.addEventListener('input', () => {
                syncBootstrapPresetFromInput();
            });
        }

        // DNS Provider Preset Selector
        const dnsProviderSelect = getById('dnsProvider');
        const mainDnsInput = getById('mainDnsInput');
        const proxyServerDnsInput = getById('proxyServerDnsInput');
        if (dnsProviderSelect && mainDnsInput) {
            dnsProviderSelect.addEventListener('change', () => {
                const val = dnsProviderSelect.value;
                if (val === 'nextdns') {
                    mainDnsInput.value = 'https://my.ublockdns.com/b6xylfcw';
                    if (proxyServerDnsInput) proxyServerDnsInput.value = '1.1.1.1, 8.8.8.8';
                    if (bootstrapDnsInput) bootstrapDnsInput.value = '1.1.1.1, 1.0.0.1';
                } else if (val === 'controld-hagezi') {
                    mainDnsInput.value = 'https://freedns.controld.com/x-hagezi-ultimate';
                    if (proxyServerDnsInput) proxyServerDnsInput.value = '76.76.2.2, 76.76.10.2';
                    if (bootstrapDnsInput) bootstrapDnsInput.value = '76.76.2.2, 76.76.10.2';
                } else if (val === 'cloudflare-doh') {
                    mainDnsInput.value = 'https://1.1.1.1/dns-query';
                } else if (val === 'cloudflare-dot') {
                    mainDnsInput.value = 'tls://1.1.1.1';
                } else if (val === 'google-doh') {
                    mainDnsInput.value = 'https://dns.google/dns-query';
                } else if (val === 'quad9-doh') {
                    mainDnsInput.value = 'https://dns.quad9.net/dns-query';
                } else if (val === 'adguard-doh') {
                    mainDnsInput.value = 'https://dns.adguard-dns.com/dns-query';
                } else if (val === 'adguard-doq') {
                    mainDnsInput.value = 'quic://dns.adguard.com:784';
                } else if (val === 'wg') {
                    mainDnsInput.value = 'wg';
                }
                syncBootstrapPresetFromInput();
                saveDnsSettings();
                validateAllDnsInputsUI();
                showNotification(`Selected DNS: ${dnsProviderSelect.options[dnsProviderSelect.selectedIndex].text}`, 'info');
                if (confInput && confInput.value.trim()) convert();
            });
        }

        // Live validation on DNS inputs + Real-time re-convert on change
        ['mainDnsInput', 'proxyServerDnsInput', 'bootstrapDnsInput', 'directDnsInput'].forEach(id => {
            const el = getById(id);
            if (el) {
                el.addEventListener('input', () => validateAllDnsInputsUI());
            }
        });

        ['mainDnsInput', 'proxyServerDnsInput', 'bootstrapDnsInput', 'directDnsInput', 'enableIranBypass', 'enableAutoGroup'].forEach(id => {
            const el = getById(id);
            if (el) {
                el.addEventListener('change', () => {
                    saveDnsSettings();
                    validateAllDnsInputsUI();
                    if (confInput && confInput.value.trim()) convert();
                });
            }
        });

        validateAllDnsInputsUI();

        // OpenVPN Multi-Mode Credentials Persistence & UI Wiring
        loadOvpnAuthState();

        const wirePassToggle = (btnId, inputId) => {
            const btn = getById(btnId);
            const inp = getById(inputId);
            if (!btn || !inp) return;
            btn.addEventListener('click', () => {
                const isPass = inp.type === 'password';
                inp.type = isPass ? 'text' : 'password';
                btn.classList.toggle('is-visible', isPass);
                btn.setAttribute('aria-pressed', isPass ? 'true' : 'false');
            });
        };
        wirePassToggle('ovpnPassToggle', 'ovpnPassword');
        wirePassToggle('ovpnBatchPassToggle', 'ovpnBatchPassword');

        document.querySelectorAll('#ovpnAuthCard .wg-seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode') === 'per-node' ? 'per-node' : 'all';
                ovpnAuthMode = mode;
                saveOvpnAuthState();
                syncDpiVisibilityWithInput();
                if (confInput && confInput.value.trim()) convert();
            });
        });

        const ovpnUserInput = getById('ovpnUsername');
        const ovpnPassInput = getById('ovpnPassword');
        const ovpnKeepEmbeddedChk = getById('ovpnKeepEmbedded');
        [ovpnUserInput, ovpnPassInput].forEach(el => {
            if (!el) return;
            el.addEventListener('input', () => {
                saveOvpnAuthState();
                syncDpiVisibilityWithInput();
            });
            el.addEventListener('change', () => {
                saveOvpnAuthState();
                if (confInput && confInput.value.trim()) convert();
            });
        });
        if (ovpnKeepEmbeddedChk) {
            ovpnKeepEmbeddedChk.addEventListener('change', () => {
                ovpnKeepEmbedded = ovpnKeepEmbeddedChk.checked;
                saveOvpnAuthState();
                syncDpiVisibilityWithInput();
                if (confInput && confInput.value.trim()) convert();
            });
        }

        const ovpnBatchUser = getById('ovpnBatchUsername');
        if (ovpnBatchUser) {
            ovpnBatchUser.addEventListener('input', updateOvpnBatchButtonState);
        }

        const ovpnSelectAllBtn = getById('ovpnSelectAllBtn');
        if (ovpnSelectAllBtn) {
            ovpnSelectAllBtn.addEventListener('click', () => {
                lastDetectedOvpnNodes.forEach((p, idx) => ovpnSelectedKeys.add(getOvpnNodeKey(p, idx)));
                syncDpiVisibilityWithInput();
            });
        }

        const ovpnSelectMissingBtn = getById('ovpnSelectMissingBtn');
        if (ovpnSelectMissingBtn) {
            ovpnSelectMissingBtn.addEventListener('click', () => {
                ovpnSelectedKeys.clear();
                lastDetectedOvpnNodes.forEach((p, idx) => {
                    const eff = getEffectiveOvpnAuth(p, idx);
                    if (eff.source === 'missing') {
                        ovpnSelectedKeys.add(getOvpnNodeKey(p, idx));
                    }
                });
                syncDpiVisibilityWithInput();
            });
        }

        const ovpnSelectNoneBtn = getById('ovpnSelectNoneBtn');
        if (ovpnSelectNoneBtn) {
            ovpnSelectNoneBtn.addEventListener('click', () => {
                ovpnSelectedKeys.clear();
                syncDpiVisibilityWithInput();
            });
        }

        const ovpnApplySelectedBtn = getById('ovpnApplySelectedBtn');
        if (ovpnApplySelectedBtn) {
            ovpnApplySelectedBtn.addEventListener('click', () => {
                const u = (getById('ovpnBatchUsername')?.value || '').trim();
                const pw = getById('ovpnBatchPassword')?.value || '';
                const appliedCount = ovpnSelectedKeys.size;
                if (!u || appliedCount === 0) return;
                ovpnSelectedKeys.forEach(key => {
                    ovpnNodeCredsMap[key] = { username: u, password: pw };
                });
                ovpnSelectedKeys.clear();
                ovpnAuthMode = 'per-node';
                saveOvpnAuthState();
                syncDpiVisibilityWithInput();
                if (confInput && confInput.value.trim()) convert();
                showNotification(`Applied "${u}" to ${appliedCount} OpenVPN node${appliedCount > 1 ? 's' : ''}.`, 'success');
            });
        }

        // WireGuard / AmneziaWG / Wiresock IPv4 DNS Persistence & Presets
        const WG_DNS_STORAGE_KEY = 'clashGenWgDnsSettings';
        const wgDnsPreset = getById('wgDnsPreset');
        const wgDnsInput = getById('wgDnsInput');
        const wgDnsCustomGroup = getById('wgDnsCustomGroup');

        function saveWgDnsSettings() {
            try {
                localStorage.setItem(WG_DNS_STORAGE_KEY, JSON.stringify({
                    preset: wgDnsPreset?.value || 'original',
                    dns: wgDnsInput?.value || '1.1.1.1, 1.0.0.1'
                }));
            } catch (e) {}
        }

        function syncWgDnsInputVisibility() {
            if (!wgDnsCustomGroup || !wgDnsPreset) return;
            wgDnsCustomGroup.style.display = wgDnsPreset.value === 'original' ? 'none' : 'block';
        }

        try {
            const savedWgDnsRaw = localStorage.getItem(WG_DNS_STORAGE_KEY);
            if (savedWgDnsRaw) {
                const savedWgDns = JSON.parse(savedWgDnsRaw);
                if (savedWgDns.preset && wgDnsPreset) wgDnsPreset.value = savedWgDns.preset;
                if (savedWgDns.dns && wgDnsInput) wgDnsInput.value = savedWgDns.dns;
            }
        } catch (e) {}
        syncWgDnsInputVisibility();

        if (wgDnsPreset && wgDnsInput) {
            wgDnsPreset.addEventListener('change', () => {
                const val = wgDnsPreset.value;
                if (val === 'controld') wgDnsInput.value = '76.76.2.2, 76.76.10.2';
                else if (val === 'cloudflare') wgDnsInput.value = '1.1.1.1, 1.0.0.1';
                else if (val === 'quad9') wgDnsInput.value = '9.9.9.9, 149.112.112.112';
                else if (val === 'google') wgDnsInput.value = '8.8.8.8, 8.8.4.4';
                syncWgDnsInputVisibility();
                saveWgDnsSettings();
                if (confInput && confInput.value.trim()) convert();
            });
            wgDnsInput.addEventListener('change', () => {
                const validIps = parseWgIpv4List(wgDnsInput.value);
                if (!validIps) {
                    showNotification('Please enter valid IPv4 DNS addresses (e.g. 1.1.1.1, 1.0.0.1)', 'error');
                    return;
                }
                wgDnsInput.value = validIps;
                saveWgDnsSettings();
                if (confInput && confInput.value.trim()) convert();
            });
        }

        // Custom Bypass Rules (+ / - dynamic rows with live validation & localStorage)
        const CUSTOM_BYPASS_STORAGE_KEY = 'clashGenCustomBypass';
        const customBypassListEl = getById('customBypassList');
        const addBypassRowBtn = getById('addBypassRowBtn');
        const bypassCountBadge = getById('bypassCountBadge');

        function saveCustomBypassRows() {
            if (!customBypassListEl) return;
            try {
                const values = Array.from(customBypassListEl.querySelectorAll('.bypass-input'))
                    .map(inp => inp.value);
                localStorage.setItem(CUSTOM_BYPASS_STORAGE_KEY, JSON.stringify(values));
            } catch (e) {}
        }

        function updateBypassSummary() {
            if (!customBypassListEl || !bypassCountBadge) return;
            const values = Array.from(customBypassListEl.querySelectorAll('.bypass-input')).map(i => i.value);
            const { rules } = collectCustomBypass(values);
            bypassCountBadge.textContent = `${rules.length} active`;
        }

        function validateBypassRowUI(row) {
            const input = row.querySelector('.bypass-input');
            const pill = row.querySelector('.bypass-type-pill');
            const errEl = row.querySelector('.bypass-error-msg');
            if (!input || !pill || !errEl) return;

            const parsed = parseBypassEntry(input.value);
            input.classList.remove('is-valid', 'is-invalid');
            pill.classList.remove('valid', 'invalid');

            if (parsed.empty) {
                pill.textContent = 'Empty';
                errEl.textContent = '';
                errEl.classList.add('hidden');
            } else if (parsed.error) {
                input.classList.add('is-invalid');
                pill.classList.add('invalid');
                pill.textContent = 'Invalid';
                errEl.textContent = parsed.error;
                errEl.classList.remove('hidden');
            } else {
                input.classList.add('is-valid');
                pill.classList.add('valid');
                pill.textContent = parsed.badge;
                errEl.textContent = '';
                errEl.classList.add('hidden');
            }
            updateBypassSummary();
        }

        function addBypassRow(value = '', shouldFocus = false) {
            if (!customBypassListEl) return;
            const row = document.createElement('div');
            row.className = 'bypass-row';
            row.innerHTML = `
                <div class="bypass-row-main">
                    <input type="text" class="modern-input bypass-input" placeholder="e.g. 1.2.3.4, 10.20.0.0/16, https://site.com, *.domain.ir" autocomplete="off" spellcheck="false" />
                    <span class="bypass-type-pill">Empty</span>
                    <button type="button" class="bypass-icon-btn bypass-remove-btn" title="Remove row">−</button>
                </div>
                <span class="bypass-error-msg hidden"></span>
            `;

            const input = row.querySelector('.bypass-input');
            const removeBtn = row.querySelector('.bypass-remove-btn');
            input.value = value;

            input.addEventListener('input', () => {
                validateBypassRowUI(row);
                saveCustomBypassRows();
            });
            input.addEventListener('change', () => {
                validateBypassRowUI(row);
                saveCustomBypassRows();
                if (confInput && confInput.value.trim()) convert();
            });

            removeBtn.addEventListener('click', () => {
                const allRows = customBypassListEl.querySelectorAll('.bypass-row');
                if (allRows.length > 1) {
                    row.remove();
                } else {
                    input.value = '';
                    validateBypassRowUI(row);
                }
                saveCustomBypassRows();
                updateBypassSummary();
                if (confInput && confInput.value.trim()) convert();
            });

            customBypassListEl.appendChild(row);
            validateBypassRowUI(row);
            if (shouldFocus) input.focus();
        }

        if (customBypassListEl) {
            let restoredRows = [''];
            try {
                const savedBypassRaw = localStorage.getItem(CUSTOM_BYPASS_STORAGE_KEY);
                if (savedBypassRaw) {
                    const parsedSaved = JSON.parse(savedBypassRaw);
                    if (Array.isArray(parsedSaved) && parsedSaved.length > 0) {
                        restoredRows = parsedSaved;
                    }
                }
            } catch (e) {}
            restoredRows.forEach(val => addBypassRow(val, false));

            if (addBypassRowBtn) {
                addBypassRowBtn.addEventListener('click', () => {
                    addBypassRow('', true);
                    saveCustomBypassRows();
                });
            }
        }

        updateDpiSummaryBadge();
        updateFormatVisibility();
    });
}

// --- Theme Switcher ---

function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

function setDpiAccordionOpen(isOpen) {
    const acc = getById('dpiAccordion');
    const header = getById('dpiAccordionHeader');
    if (!acc || !header) return;
    acc.classList.toggle('open', Boolean(isOpen));
    header.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

let wgClashGlobalMode = 'standard'; // 'standard' | 'amnezia' | 'custom'
let wgNodeAmneziaMap = {};
let wgClashModeUserSelected = false;
let junkProfileUserSelected = false;
let lastHydratedWgSignature = '';

function hydrateAmneziaControlsFromNodes(wgNodes, force = false) {
    if (!Array.isArray(wgNodes) || !wgNodes.length) return;
    const amzNode = wgNodes.find(hasNativeAmneziaKeys);
    const sourceNode = amzNode || wgNodes[0];
    const sig = wgNodes.map((n, idx) => `${getWgNodeKey(n, idx)}:${n.mtu || ''}:${JSON.stringify(n.amneziaOptions || {})}`).join('|');
    if (!force && sig === lastHydratedWgSignature) return;
    lastHydratedWgSignature = sig;

    const existing = {
        ...((sourceNode.originalCfg && sourceNode.originalCfg.peers && sourceNode.originalCfg.peers[0] && sourceNode.originalCfg.peers[0].amneziaOptions) || {}),
        ...((sourceNode.originalCfg && sourceNode.originalCfg.interface && sourceNode.originalCfg.interface.amneziaOptions) || {}),
        ...(sourceNode.amneziaOptions || {})
    };

    const setVal = (id, v) => {
        const el = getById(id);
        if (el && v !== undefined && v !== null && String(v) !== '') {
            el.value = String(v);
        }
    };
    const clearFields = (ids) => {
        ids.forEach(id => {
            const el = getById(id);
            if (el) el.value = '';
        });
    };

    if (amzNode) {
        clearFields([
            's1_1', 's2_1', 's3_1', 's4_1', 'h1_1', 'h2_1', 'h3_1', 'h4_1', 'itime_1',
            'i2_1', 'i3_1', 'i4_1', 'i5_1', 'j1_1', 'j2_1', 'j3_1',
            'awgVersion', 'awgContentPadding', 'awgHeaderProtectionKey',
            'awgRekeyAfterTime', 'awgRekeyTimeout', 'awgRejectAfterTime', 'awgKeepaliveTimeout', 'awgMaxHandshakeAttempts'
        ]);
        setVal('jc1', existing.jc !== undefined ? existing.jc : '3');
        setVal('jmin1', existing.jmin !== undefined ? existing.jmin : '1');
        setVal('jmax1', existing.jmax !== undefined ? existing.jmax : '3');
        setVal('s1_1', existing.s1);
        setVal('s2_1', existing.s2);
        setVal('s3_1', existing.s3);
        setVal('s4_1', existing.s4);
        setVal('h1_1', existing.h1);
        setVal('h2_1', existing.h2);
        setVal('h3_1', existing.h3);
        setVal('h4_1', existing.h4);
        setVal('itime_1', existing.itime);
        setVal('i1_1', existing.i1);
        setVal('i2_1', existing.i2);
        setVal('i3_1', existing.i3);
        setVal('i4_1', existing.i4);
        setVal('i5_1', existing.i5);
        setVal('j1_1', existing.j1);
        setVal('j2_1', existing.j2);
        setVal('j3_1', existing.j3);
        setVal('awgVersion', existing.version);
        setVal('awgContentPadding', existing['content-padding-addition']);
        setVal('awgHeaderProtectionKey', existing['header-protection-key']);
        setVal('awgRekeyAfterTime', existing['rekey-after-time']);
        setVal('awgRekeyTimeout', existing['rekey-timeout']);
        setVal('awgRejectAfterTime', existing['reject-after-time']);
        setVal('awgKeepaliveTimeout', existing['keepalive-timeout']);
        setVal('awgMaxHandshakeAttempts', existing['max-handshake-attempts']);
        if (getById('awgRandomTrailers')) {
            getById('awgRandomTrailers').checked = existing['random-trailers'] === true || String(existing['random-trailers']).toLowerCase() === 'true';
        }
        if (getById('awgDisableCookies')) {
            getById('awgDisableCookies').checked = existing['disable-cookies'] === true || String(existing['disable-cookies']).toLowerCase() === 'true';
        }
        const i1Toggle = getById('enableAmnezia15');
        if (i1Toggle) {
            i1Toggle.checked = Boolean(existing.i1);
        }
        if (!junkProfileUserSelected && getById('junkAuto')) {
            getById('junkAuto').checked = true;
            const customInputs = getById('standard-junk-inputs');
            const v3Inputs = getById('awg-v3-inputs');
            if (customInputs) customInputs.classList.add('hidden');
            if (v3Inputs) v3Inputs.classList.add('hidden');
        }
    }

    if (sourceNode.mtu && getById('customMTU')) {
        getById('customMTU').value = String(sourceNode.mtu);
    }

    if (sourceNode.originalCfg?.interface?.dns && getById('wgDnsPreset')?.value === 'original' && getById('wgDnsInput')) {
        getById('wgDnsInput').value = sourceNode.originalCfg.interface.dns;
    }

    if (!wgClashModeUserSelected && amzNode) {
        wgClashGlobalMode = wgNodes.every(hasNativeAmneziaKeys) ? 'amnezia' : 'custom';
    }
}

function syncLoadedAmneziaBanner(wgNodes) {
    const banner = getById('amneziaLoadedBanner');
    const summaryEl = getById('amneziaLoadedSummary');
    const fromCfgBtn = getById('loadFromConfigJunkBtn');
    const amzNodes = (wgNodes || []).filter(hasNativeAmneziaKeys);
    const hasAmz = amzNodes.length > 0;
    if (fromCfgBtn) fromCfgBtn.classList.toggle('hidden', !hasAmz);
    if (!banner || !summaryEl) return;
    banner.classList.toggle('hidden', !hasAmz);
    if (!hasAmz) return;

    const first = amzNodes[0];
    const ex = {
        ...((first.originalCfg && first.originalCfg.peers && first.originalCfg.peers[0] && first.originalCfg.peers[0].amneziaOptions) || {}),
        ...((first.originalCfg && first.originalCfg.interface && first.originalCfg.interface.amneziaOptions) || {}),
        ...(first.amneziaOptions || {})
    };
    const parts = [];
    if (ex.jc !== undefined) parts.push(`Jc=${ex.jc}`);
    if (ex.jmin !== undefined && ex.jmax !== undefined) parts.push(`J=${ex.jmin}-${ex.jmax}`);
    if (ex.i1) parts.push('I1');
    if (ex.version) parts.push(`v${ex.version}`);
    if (first.mtu) parts.push(`MTU=${first.mtu}`);
    summaryEl.textContent = `Loaded ${amzNodes.length} AmneziaWG config${amzNodes.length > 1 ? 's' : ''}${parts.length ? ' (' + parts.join(' • ') + ')' : ''}`;
}

function setWgClashMode(mode, shouldReconvert = false) {
    wgClashGlobalMode = (mode === 'amnezia' || mode === 'custom') ? mode : 'standard';
    if (wgClashGlobalMode === 'standard' || wgClashGlobalMode === 'amnezia') {
        const val = wgClashGlobalMode === 'amnezia';
        const wgNodes = getDetectedWireGuardNodes((getById('confInput')?.value || '').trim());
        wgNodes.forEach((p, idx) => {
            wgNodeAmneziaMap[getWgNodeKey(p, idx)] = val;
        });
    }
    syncDpiVisibilityWithInput();
    if (shouldReconvert && getById('confInput')?.value.trim()) {
        convert();
    }
}

function getWgNodeKey(p, idx) {
    return `${idx}|${p.server || ''}|${p.port || ''}|${p.publicKey || ''}`;
}

function hasNativeAmneziaKeys(p) {
    const opts = p.amneziaOptions || {};
    const ifaceOpts = (p.originalCfg && p.originalCfg.interface && p.originalCfg.interface.amneziaOptions) || {};
    const peerOpts = (p.originalCfg && p.originalCfg.peers && p.originalCfg.peers[0] && p.originalCfg.peers[0].amneziaOptions) || {};
    const combined = { ...opts, ...peerOpts, ...ifaceOpts };
    return [...AMNEZIA_KEYS, ...AMNEZIA15_KEYS].some(k => combined[k] !== undefined && combined[k] !== '');
}

function getDetectedWireGuardNodes(raw) {
    if (!raw || !(/\[interface\]/i.test(raw) || /"protocol"\s*:\s*"wireguard"/i.test(raw) || /^wireguard:\/\//im.test(raw))) {
        return [];
    }
    return parseUniversalConfigs(raw).filter(p => p.type === 'wireguard');
}

function updateDpiSummaryBadge(anyAmneziaActive = true) {
    const badge = getById('dpiSummaryBadge');
    if (!badge) return;
    const isClash = getById('clash')?.checked ?? true;
    const mtuVal = parseInt(getById('customMTU')?.value) || 1420;
    if (isClash && !anyAmneziaActive) {
        badge.textContent = `Standard WG • MTU ${mtuVal}`;
        return;
    }
    let junkMode = 'Light';
    if (getById('junkAuto')?.checked) junkMode = 'From Config';
    else if (getById('junk2')?.checked) junkMode = 'Heavy';
    else if (getById('junkV2')?.checked) junkMode = 'AWG v2';
    else if (getById('junkV3')?.checked) junkMode = 'AWG v3';
    else if (getById('junk3')?.checked) junkMode = 'Custom';

    const i1State = getById('enableAmnezia15')?.checked ? 'I1 On' : 'I1 Off';
    badge.textContent = `${junkMode} • ${i1State} • MTU ${mtuVal}`;
}

function renderWgNodesList(wgNodes) {
    const listEl = getById('wgNodesList');
    if (!listEl) return;
    listEl.innerHTML = '';
    wgNodes.forEach((p, idx) => {
        const key = getWgNodeKey(p, idx);
        const isAmnezia = Boolean(wgNodeAmneziaMap[key]);
        const row = document.createElement('div');
        row.className = 'wg-node-row';

        const info = document.createElement('div');
        info.className = 'wg-node-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'wg-node-name';
        nameEl.textContent = detectCountryAndName(p.name, `${p.server}:${p.port}`);

        const epEl = document.createElement('span');
        epEl.className = 'wg-node-endpoint';
        epEl.textContent = `${p.server}:${p.port}`;

        info.appendChild(nameEl);
        info.appendChild(epEl);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `wg-node-toggle${isAmnezia ? ' is-amnezia' : ''}`;
        btn.textContent = isAmnezia ? 'AmneziaWG' : 'Standard';
        btn.addEventListener('click', () => {
            wgNodeAmneziaMap[key] = !Boolean(wgNodeAmneziaMap[key]);
            syncDpiVisibilityWithInput();
            if (getById('confInput')?.value.trim()) {
                convert();
            }
        });

        row.appendChild(info);
        row.appendChild(btn);
        listEl.appendChild(row);
    });
}

const OVPN_AUTH_STORAGE_KEY = 'clashGenOvpnAuth';
let ovpnAuthMode = 'all'; // 'all' | 'per-node'
let ovpnKeepEmbedded = true;
let ovpnNodeCredsMap = {};
let ovpnSelectedKeys = new Set();
let lastDetectedOvpnNodes = [];

function getOvpnNodeKey(p, idx) {
    return `${idx}|${p.server || ''}|${p.port || ''}|${p.proto || 'udp'}`;
}

function getDetectedOvpnNodes(raw) {
    if (!raw || !(raw.includes('<ca>') || raw.includes('dev tun') || (raw.includes('remote ') && raw.includes('client')))) {
        return [];
    }
    return parseUniversalConfigs(raw).filter(p => p.type === 'openvpn');
}

function saveOvpnAuthState() {
    try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(OVPN_AUTH_STORAGE_KEY, JSON.stringify({
            mode: ovpnAuthMode,
            keepEmbedded: ovpnKeepEmbedded,
            username: getById('ovpnUsername')?.value || '',
            password: getById('ovpnPassword')?.value || '',
            perNode: ovpnNodeCredsMap
        }));
    } catch (e) {}
}

function loadOvpnAuthState() {
    try {
        if (typeof localStorage === 'undefined') return;
        const saved = localStorage.getItem(OVPN_AUTH_STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        if (parsed.mode === 'per-node' || parsed.mode === 'all') ovpnAuthMode = parsed.mode;
        if (typeof parsed.keepEmbedded === 'boolean') ovpnKeepEmbedded = parsed.keepEmbedded;
        if (parsed.perNode && typeof parsed.perNode === 'object') ovpnNodeCredsMap = parsed.perNode;
        const userEl = getById('ovpnUsername');
        const passEl = getById('ovpnPassword');
        const keepEl = getById('ovpnKeepEmbedded');
        if (parsed.username && userEl) userEl.value = parsed.username;
        if (parsed.password && passEl) passEl.value = parsed.password;
        if (keepEl) keepEl.checked = ovpnKeepEmbedded;
    } catch (e) {}
}

function getEffectiveOvpnAuth(p, idx, effectiveMode = ovpnAuthMode) {
    const key = getOvpnNodeKey(p, idx);
    if (effectiveMode === 'per-node') {
        const custom = ovpnNodeCredsMap[key];
        if (custom && custom.username) {
            return { source: 'custom', username: custom.username, password: custom.password || '' };
        }
        if (p.username) {
            return { source: 'inline', username: p.username, password: p.password || '' };
        }
        if (p.cert && p.key) {
            return { source: 'cert' };
        }
        return { source: 'missing' };
    }
    const globalUser = (getById('ovpnUsername')?.value || '').trim();
    const globalPass = getById('ovpnPassword')?.value || '';
    if (ovpnKeepEmbedded && p.username) {
        return { source: 'inline', username: p.username, password: p.password || '' };
    }
    if (globalUser) {
        return { source: 'global', username: globalUser, password: globalPass };
    }
    if (p.username) {
        return { source: 'inline', username: p.username, password: p.password || '' };
    }
    if (p.cert && p.key) {
        return { source: 'cert' };
    }
    return { source: 'missing' };
}

function updateOvpnBatchButtonState() {
    const btn = getById('ovpnApplySelectedBtn');
    if (!btn) return;
    const count = ovpnSelectedKeys.size;
    const hasUser = Boolean((getById('ovpnBatchUsername')?.value || '').trim());
    btn.textContent = `Apply to Selected (${count})`;
    btn.disabled = count === 0 || !hasUser;
}

function renderOvpnAuthCard(ovpnNodes, isClash) {
    lastDetectedOvpnNodes = ovpnNodes;
    const ovpnCard = getById('ovpnAuthCard');
    if (ovpnCard) {
        ovpnCard.classList.toggle('hidden', !(isClash && ovpnNodes.length > 0));
    }
    const ovpnBadge = getById('ovpnCountBadge');
    if (ovpnBadge) {
        ovpnBadge.textContent = ovpnNodes.length ? `${ovpnNodes.length} OVPN node${ovpnNodes.length > 1 ? 's' : ''}` : '';
    }
    if (!isClash || ovpnNodes.length === 0) return;

    const effectiveMode = (ovpnNodes.length >= 2 && ovpnAuthMode === 'per-node') ? 'per-node' : 'all';

    const missingCount = ovpnNodes.reduce((acc, p, idx) => {
        return acc + (getEffectiveOvpnAuth(p, idx, effectiveMode).source === 'missing' ? 1 : 0);
    }, 0);

    const statusBadge = getById('ovpnStatusBadge');
    if (statusBadge) {
        statusBadge.classList.remove('hidden', 'is-ready', 'is-missing');
        if (missingCount === 0) {
            statusBadge.textContent = 'Ready ✓';
            statusBadge.classList.add('is-ready');
        } else {
            statusBadge.textContent = `${missingCount} missing`;
            statusBadge.classList.add('is-missing');
        }
    }

    const modeTabs = getById('ovpnModeTabs');
    if (modeTabs) {
        modeTabs.classList.toggle('hidden', ovpnNodes.length < 2);
    }
    ['ovpnModeAllBtn', 'ovpnModePerNodeBtn'].forEach(id => {
        const b = getById(id);
        if (!b) return;
        b.classList.toggle('active', b.getAttribute('data-mode') === effectiveMode);
    });

    const allPanel = getById('ovpnAllModePanel');
    const perNodePanel = getById('ovpnPerNodePanel');
    if (allPanel) allPanel.classList.toggle('hidden', effectiveMode !== 'all');
    if (perNodePanel) perNodePanel.classList.toggle('hidden', effectiveMode !== 'per-node');

    const hintEl = getById('ovpnModeHint');
    if (hintEl) {
        hintEl.textContent = effectiveMode === 'per-node'
            ? 'Select one or more nodes below, enter credentials above, and click Apply to Selected.'
            : 'Applied to OpenVPN configs that do not embed <auth-user-pass> (required by Clash unless cert+key are present).';
    }

    if (effectiveMode !== 'per-node') return;

    const validKeys = new Set(ovpnNodes.map((p, idx) => getOvpnNodeKey(p, idx)));
    ovpnSelectedKeys = new Set([...ovpnSelectedKeys].filter(k => validKeys.has(k)));

    renderOvpnAccountChips(ovpnNodes);

    const listEl = getById('ovpnNodesList');
    if (!listEl) return;
    listEl.innerHTML = '';

    ovpnNodes.forEach((p, idx) => {
        const key = getOvpnNodeKey(p, idx);
        const isSelected = ovpnSelectedKeys.has(key);
        const eff = getEffectiveOvpnAuth(p, idx, 'per-node');
        const displayName = detectCountryAndName(p.name, `${p.server}:${p.port}`);

        const row = document.createElement('div');
        row.className = `wg-node-row ovpn-node-row${isSelected ? ' is-selected' : ''}`;

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'ovpn-node-check';
        chk.checked = isSelected;
        chk.setAttribute('aria-label', `Select ${displayName}`);

        const info = document.createElement('div');
        info.className = 'wg-node-info';

        const nameEl = document.createElement('span');
        nameEl.className = 'wg-node-name';
        nameEl.textContent = displayName;

        const epEl = document.createElement('span');
        epEl.className = 'wg-node-endpoint';
        epEl.textContent = `${p.server}:${p.port} (${(p.proto || 'udp').toUpperCase()})`;

        info.appendChild(nameEl);
        info.appendChild(epEl);

        const actions = document.createElement('div');
        actions.className = 'ovpn-node-actions';

        const pill = document.createElement('span');
        pill.className = 'ovpn-node-pill';
        if (eff.source === 'custom') {
            pill.classList.add('is-custom');
            pill.textContent = eff.username;
            pill.title = `Custom account: ${eff.username}`;
        } else if (eff.source === 'inline') {
            pill.classList.add('is-inline');
            pill.textContent = 'Inline';
            pill.title = `Embedded in file: ${eff.username}`;
        } else if (eff.source === 'cert') {
            pill.classList.add('is-inline');
            pill.textContent = 'Cert+Key';
        } else {
            pill.classList.add('is-missing');
            pill.textContent = 'Missing';
        }
        actions.appendChild(pill);

        if (eff.source === 'custom') {
            const clearBtn = document.createElement('button');
            clearBtn.type = 'button';
            clearBtn.className = 'ovpn-node-clear';
            clearBtn.textContent = '×';
            clearBtn.title = 'Remove custom credentials for this node';
            clearBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                delete ovpnNodeCredsMap[key];
                saveOvpnAuthState();
                syncDpiVisibilityWithInput();
                if (getById('confInput')?.value.trim()) convert();
            });
            actions.appendChild(clearBtn);
        }

        const toggleSelection = (checked) => {
            if (checked) ovpnSelectedKeys.add(key);
            else ovpnSelectedKeys.delete(key);
            row.classList.toggle('is-selected', checked);
            chk.checked = checked;
            updateOvpnBatchButtonState();
        };

        chk.addEventListener('click', (e) => e.stopPropagation());
        chk.addEventListener('change', () => toggleSelection(chk.checked));
        row.addEventListener('click', () => toggleSelection(!ovpnSelectedKeys.has(key)));

        row.appendChild(chk);
        row.appendChild(info);
        row.appendChild(actions);
        listEl.appendChild(row);
    });

    updateOvpnBatchButtonState();
}

function renderOvpnAccountChips(ovpnNodes) {
    const chipsEl = getById('ovpnAccountChips');
    if (!chipsEl) return;

    const groups = new Map();
    ovpnNodes.forEach((p, idx) => {
        const key = getOvpnNodeKey(p, idx);
        const cred = ovpnNodeCredsMap[key];
        if (!cred || !cred.username) return;
        const sig = `${cred.username}\0${cred.password || ''}`;
        if (!groups.has(sig)) {
            groups.set(sig, { username: cred.username, password: cred.password || '', keys: [] });
        }
        groups.get(sig).keys.push(key);
    });

    chipsEl.innerHTML = '';
    if (groups.size === 0) {
        chipsEl.classList.add('hidden');
        return;
    }

    chipsEl.classList.remove('hidden');
    const curUser = (getById('ovpnBatchUsername')?.value || '').trim();
    const curPass = getById('ovpnBatchPassword')?.value || '';

    groups.forEach((grp) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        const isActive = curUser === grp.username && curPass === grp.password;
        chip.className = `ovpn-account-chip${isActive ? ' active' : ''}`;
        chip.title = `Click to load "${grp.username}" into editor (${grp.keys.length} node${grp.keys.length > 1 ? 's' : ''})`;

        const nameSpan = document.createElement('span');
        nameSpan.className = 'ovpn-chip-name';
        nameSpan.textContent = grp.username;

        const countSpan = document.createElement('span');
        countSpan.className = 'ovpn-chip-count';
        countSpan.textContent = String(grp.keys.length);

        const removeSpan = document.createElement('span');
        removeSpan.className = 'ovpn-chip-remove';
        removeSpan.textContent = '×';
        removeSpan.title = `Remove "${grp.username}" from all ${grp.keys.length} node${grp.keys.length > 1 ? 's' : ''}`;
        removeSpan.addEventListener('click', (e) => {
            e.stopPropagation();
            grp.keys.forEach(k => delete ovpnNodeCredsMap[k]);
            saveOvpnAuthState();
            syncDpiVisibilityWithInput();
            if (getById('confInput')?.value.trim()) convert();
        });

        chip.addEventListener('click', () => {
            const uEl = getById('ovpnBatchUsername');
            const pEl = getById('ovpnBatchPassword');
            if (uEl) uEl.value = grp.username;
            if (pEl) pEl.value = grp.password;
            updateOvpnBatchButtonState();
            renderOvpnAccountChips(lastDetectedOvpnNodes);
        });

        chip.appendChild(nameSpan);
        chip.appendChild(countSpan);
        chip.appendChild(removeSpan);
        chipsEl.appendChild(chip);
    });
}

function syncDpiVisibilityWithInput() {
    const raw = (getById('confInput')?.value || '').trim();
    const wgNodes = getDetectedWireGuardNodes(raw);
    const hasWireGuard = wgNodes.length > 0;
    if (hasWireGuard) {
        hydrateAmneziaControlsFromNodes(wgNodes, false);
    } else {
        lastHydratedWgSignature = '';
    }
    syncLoadedAmneziaBanner(wgNodes);
    const disableWgFormats = Boolean(raw) && !hasWireGuard;

    ['awg', 'wiresocket'].forEach(id => {
        const radio = getById(id);
        if (!radio) return;
        radio.disabled = disableWgFormats;
        const card = radio.closest('.modern-radio');
        const label = radio.closest('label');
        if (card) card.classList.toggle('format-disabled', disableWgFormats);
        if (label) {
            label.title = disableWgFormats
                ? 'Only available when WireGuard / AmneziaWG configs are present'
                : '';
        }
    });

    if (disableWgFormats && (getById('awg')?.checked || getById('wiresocket')?.checked)) {
        const clashRadio = getById('clash');
        if (clashRadio) clashRadio.checked = true;
        const clashSettings = getById('clash-specific-settings');
        const wgDnsSettings = getById('wg-dns-settings');
        if (clashSettings) clashSettings.style.display = 'block';
        if (wgDnsSettings) wgDnsSettings.style.display = 'none';
    }

    const isClash = getById('clash')?.checked ?? true;
    if (wgClashGlobalMode === 'custom' && wgNodes.length < 2) {
        wgClashGlobalMode = 'standard';
    }

    const nextMap = {};
    wgNodes.forEach((p, idx) => {
        const key = getWgNodeKey(p, idx);
        if (wgClashGlobalMode === 'standard') {
            nextMap[key] = false;
        } else if (wgClashGlobalMode === 'amnezia') {
            nextMap[key] = true;
        } else if (Object.prototype.hasOwnProperty.call(wgNodeAmneziaMap, key)) {
            nextMap[key] = wgNodeAmneziaMap[key];
        } else {
            nextMap[key] = hasNativeAmneziaKeys(p);
        }
    });
    wgNodeAmneziaMap = nextMap;

    const wgClashModeCard = getById('wgClashModeCard');
    if (wgClashModeCard) {
        wgClashModeCard.classList.toggle('hidden', !(isClash && hasWireGuard));
    }

    const wgCountBadge = getById('wgCountBadge');
    if (wgCountBadge) {
        wgCountBadge.textContent = hasWireGuard ? `${wgNodes.length} WG node${wgNodes.length > 1 ? 's' : ''}` : '';
    }

    const customBtn = getById('wgModeCustomBtn');
    if (customBtn) {
        customBtn.classList.toggle('hidden', wgNodes.length < 2);
    }

    ['wgModeStandardBtn', 'wgModeAmneziaBtn', 'wgModeCustomBtn'].forEach(btnId => {
        const b = getById(btnId);
        if (!b) return;
        const m = b.getAttribute('data-mode');
        b.classList.toggle('active', m === wgClashGlobalMode);
    });

    const wgModeHint = getById('wgModeHint');
    if (wgModeHint) {
        if (wgClashGlobalMode === 'standard') {
            wgModeHint.textContent = 'Clean standard WireGuard output (no amnezia-wg-option).';
        } else if (wgClashGlobalMode === 'amnezia') {
            wgModeHint.textContent = 'Applies AmneziaWG anti-DPI obfuscation to all WireGuard nodes.';
        } else {
            wgModeHint.textContent = 'Choose Standard or AmneziaWG individually for each WireGuard node.';
        }
    }

    const wgPerNodeSection = getById('wgPerNodeSection');
    if (wgPerNodeSection) {
        const showPerNode = isClash && wgNodes.length >= 2 && wgClashGlobalMode === 'custom';
        wgPerNodeSection.classList.toggle('hidden', !showPerNode);
        if (showPerNode) {
            renderWgNodesList(wgNodes);
        }
    }

    const anyAmneziaActive = !isClash
        || (wgClashGlobalMode === 'amnezia' && hasWireGuard)
        || (wgClashGlobalMode === 'custom' && wgNodes.some((p, idx) => Boolean(wgNodeAmneziaMap[getWgNodeKey(p, idx)])));
    const junkCard = getById('junkPacketSettingsCard');
    if (junkCard) {
        junkCard.classList.toggle('hidden', isClash && !anyAmneziaActive);
    }
    const amnezia15Inputs = getById('amnezia15-inputs');
    if (amnezia15Inputs) {
        const i1Enabled = getById('enableAmnezia15')?.checked ?? false;
        amnezia15Inputs.classList.toggle('hidden', !(anyAmneziaActive && i1Enabled));
    }

    updateDpiSummaryBadge(anyAmneziaActive);
    setDpiAccordionOpen(!isClash || (hasWireGuard && anyAmneziaActive));

    const ovpnNodes = getDetectedOvpnNodes(raw);
    renderOvpnAuthCard(ovpnNodes, isClash);

    syncSublinkVisibility(raw);
}

// --- Subscription Link Detection & Fetch ---

function detectSubscriptionUrls(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) return { isSublink: false, urls: [] };
    const lines = trimmed.split(/[\r\n]+/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
    if (!lines.length) return { isSublink: false, urls: [] };
    const urls = [];
    for (const line of lines) {
        if (!/^https?:\/\/\S+$/i.test(line)) {
            return { isSublink: false, urls: [] };
        }
        try {
            const u = new URL(line);
            if (u.protocol !== 'http:' && u.protocol !== 'https:') {
                return { isSublink: false, urls: [] };
            }
            urls.push(u.toString());
        } catch (e) {
            return { isSublink: false, urls: [] };
        }
    }
    return { isSublink: urls.length > 0, urls };
}

function decodeSublinkPayload(rawBody) {
    const text = (rawBody || '').trim();
    if (!text) return '';
    if (
        text.startsWith('{') ||
        text.startsWith('[') ||
        /\[interface\]/i.test(text) ||
        /^(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//im.test(text)
    ) {
        return text;
    }
    const compact = text.replace(/\s+/g, '');
    if (/^[A-Za-z0-9+/_=-]{16,}$/.test(compact)) {
        const decoded = base64DecodeUnicode(compact);
        if (
            decoded &&
            (decoded.startsWith('{') ||
                decoded.startsWith('[') ||
                /\[interface\]/i.test(decoded) ||
                decoded.includes('<ca>') ||
                decoded.includes('dev tun') ||
                /(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//i.test(decoded))
        ) {
            return decoded.trim();
        }
    }
    return text;
}

function syncSublinkVisibility(rawText) {
    const { isSublink } = detectSubscriptionUrls(rawText);
    const panel = getById('sublinkPanel');
    if (panel) panel.classList.toggle('hidden', !isSublink);
    const convertBtn = getById('convertBtn');
    if (convertBtn) {
        const span = convertBtn.querySelector('span') || convertBtn;
        span.textContent = isSublink ? '🔗 Fetch & Convert Sublink' : '⚡ Convert';
    }
}

function getSelectedSubUserAgent() {
    const preset = getById('subUserAgentPreset')?.value || '';
    if (preset === 'custom') {
        return (getById('subUserAgentCustom')?.value || '').trim();
    }
    return preset;
}

async function handleConvertAction() {
    const confInput = getById('confInput');
    const rawText = (confInput?.value || '').trim();
    const { isSublink, urls } = detectSubscriptionUrls(rawText);
    if (!isSublink) {
        convert();
        return;
    }

    const isWorkerMode = getById('subFetchWorker')?.checked ?? false;
    const workerBase = (getById('subWorkerUrl')?.value || '').trim().replace(/\/+$/, '');
    if (isWorkerMode && !/^https?:\/\/\S+$/i.test(workerBase)) {
        showNotification('Please enter a valid Worker / Proxy URL (e.g. https://your-worker.workers.dev)', 'error');
        return;
    }

    const convertBtn = getById('convertBtn');
    const btnSpan = convertBtn ? (convertBtn.querySelector('span') || convertBtn) : null;
    if (convertBtn) convertBtn.disabled = true;
    if (btnSpan) btnSpan.textContent = '⏳ Fetching Sublink...';

    try {
        const fetchedChunks = [];
        let readyClashYaml = '';

        for (const subUrl of urls) {
            if (!isWorkerMode && typeof window !== 'undefined' && window.location && window.location.protocol === 'https:' && subUrl.startsWith('http://')) {
                throw new Error('MIXED_CONTENT');
            }

            let targetUrl = subUrl;
            if (isWorkerMode) {
                const ua = getSelectedSubUserAgent();
                const params = new URLSearchParams({ url: subUrl });
                if (ua) params.set('useAgent', ua);
                const dnsMode = getById('dnsMode')?.value;
                if (dnsMode) params.set('dnsMode', dnsMode);
                const enableIran = getById('enableIranBypass')?.checked;
                if (enableIran !== undefined) params.set('iran', enableIran ? '1' : '0');
                const enableAuto = getById('enableAutoGroup')?.checked;
                if (enableAuto !== undefined) params.set('auto', enableAuto ? '1' : '0');
                targetUrl = `${workerBase}/?${params.toString()}`;
            }

            const resp = await fetch(targetUrl, { method: 'GET' });
            if (!resp.ok) {
                throw new Error(`HTTP ${resp.status}`);
            }
            const body = await resp.text();
            if (isWorkerMode && /^\s*(mixed-port|port|proxies)\s*:/m.test(body)) {
                readyClashYaml = body;
                break;
            }
            const decoded = decodeSublinkPayload(body);
            if (decoded) fetchedChunks.push(decoded);
        }

        if (readyClashYaml) {
            generatedClashYaml = readyClashYaml;
            const yamlOut = getById('yamlOutput');
            if (yamlOut) {
                yamlOut.value = readyClashYaml;
                yamlOut.classList.remove('hidden');
            }
            const tabs = getById('configTabsContainer');
            if (tabs) tabs.classList.add('hidden');
            showNotification('Fetched & converted Clash configuration via Worker', 'success');
            return;
        }

        const combined = fetchedChunks.join('\n\n');
        if (!combined.trim()) {
            showNotification('Subscription link returned empty content', 'error');
            return;
        }

        if (confInput) confInput.value = combined;
        syncDpiVisibilityWithInput();
        convert();
    } catch (err) {
        if (err && err.message === 'MIXED_CONTENT') {
            showNotification('Blocked HTTP sublink on HTTPS page. Use HTTPS sublink or Via Worker Proxy.', 'error');
        } else if (err && String(err.message || '').startsWith('HTTP ')) {
            showNotification(`Subscription server returned ${err.message}`, 'error');
        } else {
            showNotification('Direct fetch blocked by CORS or network error. Enable CORS on server, paste content manually, or use Via Worker Proxy.', 'error');
        }
    } finally {
        if (convertBtn) convertBtn.disabled = false;
        syncSublinkVisibility(getById('confInput')?.value || '');
    }
}

function updateFormatVisibility() {
    const isClash = getById('clash')?.checked ?? true;
    const clashSettings = getById('clash-specific-settings');
    const wgDnsSettings = getById('wg-dns-settings');
    if (clashSettings) {
        clashSettings.style.display = isClash ? 'block' : 'none';
    }
    if (wgDnsSettings) {
        wgDnsSettings.style.display = isClash ? 'none' : 'block';
    }
    syncDpiVisibilityWithInput();
}

// --- Confirmation Modal for Appending vs Replacing Configurations ---

function confirmAppendOrReplace({ incomingContent, incomingCount, title }) {
    return new Promise((resolve) => {
        const modal = getById('appendModal');
        const modalTitle = getById('modalTitle');
        const modalIncomingCount = getById('modalIncomingCount');
        const modalCurrentCount = getById('modalCurrentCount');
        const closeBtn = getById('modalCloseBtn');
        const cancelBtn = getById('modalCancelBtn');
        const replaceBtn = getById('modalReplaceBtn');
        const appendBtn = getById('modalAppendBtn');

        if (!modal) {
            const shouldAppend = window.confirm(
                'Existing configurations detected!\n\nClick OK to APPEND to existing configurations, or Cancel to REPLACE.'
            );
            return resolve(shouldAppend ? 'append' : 'replace');
        }

        const currentConfigs = parseUniversalConfigs(getById('confInput').value);
        const incomingConfigs = parseUniversalConfigs(incomingContent);

        const currentTotal = currentConfigs.length;
        const incomingTotal = incomingCount || incomingConfigs.length || 1;

        if (modalTitle) modalTitle.textContent = title || 'Existing Configurations Detected';
        if (modalIncomingCount) {
            modalIncomingCount.textContent = `${incomingTotal} configuration${incomingTotal === 1 ? '' : 's'}`;
        }
        if (modalCurrentCount) {
            modalCurrentCount.textContent = `${currentTotal} configuration${currentTotal === 1 ? '' : 's'}`;
        }

        modal.classList.remove('hidden');

        function cleanup(result) {
            modal.classList.add('hidden');
            window.removeEventListener('keydown', handleKeydown);
            modal.removeEventListener('click', handleBackdropClick);
            closeBtn?.removeEventListener('click', handleCancel);
            cancelBtn?.removeEventListener('click', handleCancel);
            replaceBtn?.removeEventListener('click', handleReplace);
            appendBtn?.removeEventListener('click', handleAppend);
            resolve(result);
        }

        function handleCancel() { cleanup('cancel'); }
        function handleReplace() { cleanup('replace'); }
        function handleAppend() { cleanup('append'); }

        function handleBackdropClick(e) {
            if (e.target === modal) cleanup('cancel');
        }

        function handleKeydown(e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                cleanup('cancel');
            } else if (e.key === 'Enter') {
                e.preventDefault();
                cleanup('append');
            }
        }

        closeBtn?.addEventListener('click', handleCancel, { once: true });
        cancelBtn?.addEventListener('click', handleCancel, { once: true });
        replaceBtn?.addEventListener('click', handleReplace, { once: true });
        appendBtn?.addEventListener('click', handleAppend, { once: true });
        modal.addEventListener('click', handleBackdropClick);
        window.addEventListener('keydown', handleKeydown);

        setTimeout(() => appendBtn?.focus(), 40);
    });
}

// --- File Handling (Supports Multiple .conf, .ovpn, .txt and .zip archives) ---

function isLikelyTextConfig(content, fileName = '') {
    if (!content || !content.trim()) return false;
    if (content.includes('\u0000')) return false;
    const lower = (fileName || '').toLowerCase();
    const knownExts = ['.conf', '.ovpn', '.txt', '.json', '.yaml', '.yml', '.ini', '.cfg', '.list'];
    if (knownExts.some(ext => lower.endsWith(ext))) return true;
    const sample = content.slice(0, 1200);
    if (/\[interface\]/i.test(sample) || /<ca>/i.test(sample) || /(?:remote\s+\S+|client\b)/i.test(sample) ||
        /^(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//im.test(sample) ||
        /^[\[{]/.test(sample.trim())) {
        return true;
    }
    return false;
}

async function handleFiles(files) {
    if (!files || !files.length) return;
    showNotification('Processing input files...', 'info');

    const configsFound = [];

    for (const file of Array.from(files)) {
        const lowerName = (file.name || '').toLowerCase();
        const isZip = lowerName.endsWith('.zip') || (file.type && file.type.includes('zip'));
        if (isZip) {
            if (typeof JSZip === 'undefined') {
                showNotification('JSZip library not found', 'error');
                continue;
            }
            try {
                const zip = await JSZip.loadAsync(file);
                const filePaths = Object.keys(zip.files);
                let zipCount = 0;

                for (const relativePath of filePaths) {
                    const entry = zip.files[relativePath];
                    if (entry.dir) continue;
                    const baseName = relativePath.split('/').pop() || '';
                    if (relativePath.includes('__MACOSX') || baseName.startsWith('.')) continue;

                    const lower = baseName.toLowerCase();
                    if (/\.(png|jpe?g|gif|webp|ico|pdf|exe|dll|so|bin|mp3|mp4|woff2?)$/i.test(lower)) continue;
                    const content = await entry.async('string');
                    if (isLikelyTextConfig(content, lower)) {
                        const cleanName = baseName.replace(/\.[^/.]+$/, '') || `config-${zipCount + 1}`;
                        configsFound.push({ name: cleanName, content: content.replace(/^\uFEFF/, '') });
                        zipCount++;
                    }
                }
                showNotification(`Extracted ${zipCount} configuration(s) from ZIP archive`, 'success');
            } catch (err) {
                console.error('ZIP error:', err);
                showNotification(`Failed to open ZIP: ${err.message}`, 'error');
            }
        } else {
            try {
                const content = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.onerror = () => resolve(null);
                    reader.readAsText(file, 'UTF-8');
                });
                if (isLikelyTextConfig(content, lowerName)) {
                    const cleanName = (file.name || 'config').replace(/\.[^/.]+$/, '');
                    configsFound.push({ name: cleanName, content: content.replace(/^\uFEFF/, '') });
                }
            } catch (err) {
                console.error('File read error:', err);
            }
        }
    }

    // Always reset file input so the user can re-select the same file if needed
    const fileInput = getById('wgFiles');
    if (fileInput) fileInput.value = '';

    if (!configsFound.length) {
        showNotification('No valid .conf, .ovpn, .txt, or .json configurations found in upload', 'error');
        return;
    }

    let combined = '';
    configsFound.forEach(item => {
        const trimmed = item.content.trim();
        const isJsonPayload = (trimmed.startsWith('{') || (trimmed.startsWith('[') && !/^\[interface\]/i.test(trimmed)));
        if (!trimmed.startsWith('#') && !isJsonPayload) {
            combined += `# ${item.name}\n`;
        }
        combined += trimmed + '\n\n';
    });
    combined = combined.trim();

    const confInput = getById('confInput');
    const existingContent = confInput ? confInput.value.trim() : '';

    if (existingContent) {
        const choice = await confirmAppendOrReplace({
            incomingContent: combined,
            incomingCount: configsFound.length,
            title: 'Incoming Configurations Uploaded'
        });

        if (choice === 'append') {
            confInput.value = existingContent + '\n\n' + combined;
            showNotification(`Appended ${configsFound.length} configuration(s). Converting...`, 'success');
            convert();
        } else if (choice === 'replace') {
            confInput.value = combined;
            showNotification(`Replaced with ${configsFound.length} configuration(s). Converting...`, 'success');
            convert();
        } else {
            showNotification('Addition cancelled', 'info');
        }
    } else {
        confInput.value = combined;
        showNotification(`Loaded ${configsFound.length} config(s). Converting...`, 'success');
        convert();
    }
}

// --- Robust WireGuard Parser ---

function parseWireGuardConfigs(rawText) {
    if (!rawText || !rawText.trim()) return [];

    const lines = rawText.replace(/\r\n/g, '\n').split('\n');
    const configs = [];
    let currentCfg = null;
    let pendingComments = [];
    let currentSection = null;

    for (let line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('#')) {
            const comment = trimmed.replace(/^#+\s*/, '').trim();
            if (comment && 
                !comment.toLowerCase().includes('generated') &&
                !comment.toLowerCase().includes('clash') &&
                !comment.toLowerCase().includes('mihomo')) {
                pendingComments.push(comment);
            }
            continue;
        }

        if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
            const sec = trimmed.slice(1, -1).toLowerCase();
            if (sec === 'interface') {
                if (currentCfg && currentCfg.interface.privatekey) {
                    configs.push(currentCfg);
                }
                currentCfg = {
                    name: pendingComments.length ? pendingComments[pendingComments.length - 1] : '',
                    interface: { amneziaOptions: {} },
                    peers: []
                };
                pendingComments = [];
                currentSection = 'interface';
                continue;
            } else if (sec === 'peer') {
                if (currentCfg) {
                    currentCfg.peers.push({ amneziaOptions: {} });
                    currentSection = 'peer';
                }
                continue;
            }
        }

        if (!currentCfg) continue;

        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;

        const key = trimmed.slice(0, eqIdx).trim().toLowerCase();
        const val = trimmed.slice(eqIdx + 1).trim();

        if (currentSection === 'interface') {
            if ([...AMNEZIA_KEYS, ...AMNEZIA15_KEYS].includes(key)) {
                currentCfg.interface.amneziaOptions[key] = val;
            } else {
                currentCfg.interface[key] = val;
            }
        } else if (currentSection === 'peer' && currentCfg.peers.length > 0) {
            const curPeer = currentCfg.peers[currentCfg.peers.length - 1];
            if ([...AMNEZIA_KEYS, ...AMNEZIA15_KEYS].includes(key)) {
                curPeer.amneziaOptions[key] = val;
            } else {
                curPeer[key] = val;
            }
        }
    }

    if (currentCfg && currentCfg.interface.privatekey) {
        configs.push(currentCfg);
    }

    return configs;
}


// --- Universal Protocol Parsers & Mihomo Serializer ---

function base64DecodeUnicode(str) {
    try {
        const cleanStr = str.replace(/-/g, '+').replace(/_/g, '/');
        const pad = cleanStr.length % 4;
        const padded = pad ? cleanStr + '='.repeat(4 - pad) : cleanStr;
        if (typeof Buffer !== 'undefined') {
            return Buffer.from(padded, 'base64').toString('utf8');
        } else {
            return decodeURIComponent(atob(padded).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
        }
    } catch (e) {
        try {
            if (typeof atob !== 'undefined') return atob(str);
            if (typeof Buffer !== 'undefined') return Buffer.from(str, 'base64').toString('utf8');
        } catch (err) {}
        return '';
    }
}

// 1. OpenVPN Parser (aligned with Mihomo transport/openvpn/config.go & adapter/outbound/openvpn.go)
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

    // Split on multiple configs using file markers (# === ... ===) or new `client` blocks after a complete config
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
            if (trimmed.toLowerCase() === `</${inXmlTag}>`) {
                inXmlTag = null;
            }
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
                    if (!tail || tail.startsWith('#') || tail.startsWith(';')) {
                        movedHeader.unshift(currLines.pop());
                    } else {
                        break;
                    }
                }
            }
            if (currLines.some(l => l.trim())) {
                chunks.push(currLines.join('\n'));
            }
            currLines = [...movedHeader, line];
            hasRemote = false;
            hasCaOrCert = false;
            continue;
        }
        if (/^remote\s+/i.test(trimmed)) hasRemote = true;
        if (/^ca\s+/i.test(trimmed)) hasCaOrCert = true;
        currLines.push(line);
    }
    if (currLines.some(l => l.trim())) {
        chunks.push(currLines.join('\n'));
    }

    const configs = [];

    chunks.forEach((chunk, chunkIdx) => {
        const lines = chunk.replace(/\r\n/g, '\n').split('\n');
        let name = '';
        let server = '';
        let port = 1194;
        let proto = 'udp';
        let dev = '';
        let rawCipher = '';
        let dataCiphers = [];
        let dataCiphersFallback = '';
        let auth = '';
        let keyDirection = '';
        let compLzo = '';
        let ping;
        let pingRestart;
        let tranWindow;
        let handshakeTimeout;
        let username = '';
        let password = '';
        let mtu = 1500;

        let inTag = null;
        let tagBuffers = {};
        let pendingComments = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            if (line.startsWith('#') || line.startsWith(';')) {
                const comment = line.replace(/^[#;]+\s*/, '').trim();
                if (comment && !comment.toLowerCase().startsWith('generated') && !comment.toLowerCase().startsWith('clash') && !comment.toLowerCase().startsWith('mihomo')) {
                    pendingComments.push(comment);
                }
                continue;
            }

            if (line.startsWith('[') && line.endsWith(']')) {
                pendingComments = [];
                continue;
            }

            const tagOpenMatch = line.match(/^<([a-zA-Z0-9_-]+)>/);
            if (tagOpenMatch) {
                inTag = tagOpenMatch[1].toLowerCase();
                tagBuffers[inTag] = [];
                pendingComments = [];
                continue;
            }

            const tagCloseMatch = line.match(/^<\/([a-zA-Z0-9_-]+)>/);
            if (tagCloseMatch) {
                inTag = null;
                continue;
            }

            if (inTag) {
                tagBuffers[inTag].push(line);
                continue;
            }

            const parts = line.split(/\s+/);
            const cmd = parts[0].toLowerCase();

            if (cmd === 'remote' || cmd === 'client' || cmd === 'dev' || cmd === 'proto') {
                if (!name && pendingComments.length > 0) {
                    name = pendingComments[pendingComments.length - 1];
                }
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
                const v1 = parseInt(parts[1], 10);
                const v2 = parseInt(parts[2], 10);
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
        if (!cipher && rawCipher && dataCiphers.length > 0) {
            cipher = dataCiphers[0];
        }

        let tlsAuth = tagBuffers['tls-auth'] ? tagBuffers['tls-auth'].join('\n') : undefined;
        let tlsCrypt = tagBuffers['tls-crypt'] ? tagBuffers['tls-crypt'].join('\n') : undefined;
        let tlsCryptV2 = tagBuffers['tls-crypt-v2'] ? tagBuffers['tls-crypt-v2'].join('\n') : undefined;
        // Mihomo treats tls-crypt-v2, tls-crypt, and tls-auth as mutually exclusive
        if (tlsCryptV2) {
            tlsCrypt = undefined;
            tlsAuth = undefined;
            keyDirection = '';
        } else if (tlsCrypt) {
            tlsAuth = undefined;
            keyDirection = '';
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

// --- Shared XHTTP Extra / XMUX / DownloadSettings Helpers ---

function extractReuseSettings(xmux) {
    if (!xmux || typeof xmux !== 'object') return null;
    const mapped = {};
    const mapKeys = [
        ['maxConcurrency', 'max-concurrency', ['maxConcurrency', 'max_concurrency', 'max-concurrency']],
        ['maxConnections', 'max-connections', ['maxConnections', 'max_connections', 'max-connections']],
        ['cMaxReuseTimes', 'c-max-reuse-times', ['cMaxReuseTimes', 'c_max_reuse_times', 'c-max-reuse-times']],
        ['hMaxRequestTimes', 'h-max-request-times', ['hMaxRequestTimes', 'h_max_request_times', 'h-max-request-times']],
        ['hMaxReusableSecs', 'h-max-reusable-secs', ['hMaxReusableSecs', 'h_max_reusable_secs', 'h-max-reusable-secs']],
        ['hKeepAlivePeriod', 'h-keep-alive-period', ['hKeepAlivePeriod', 'h_keep_alive_period', 'h-keep-alive-period']]
    ];
    for (const [, yamlKey, aliases] of mapKeys) {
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
    if (rawMode && rawMode !== 'auto') {
        opts.mode = rawMode;
    }
    if (extra.headers && typeof extra.headers === 'object' && Object.keys(extra.headers).length) {
        opts.headers = extra.headers;
    }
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

// 2. VLESS Parser
function parseVlessLink(link) {
    try {
        const u = new URL(link);
        const uuid = decodeURIComponent(u.username);
        const server = u.hostname;
        const port = parseInt(u.port) || 443;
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
            // Fallback for TLS SNI: if sni is missing, use host or server to avoid certificate validation failure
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
                proxy.realityOpts = {
                    publicKey: pbk,
                    shortId: sid
                };
                const pq = parseBoolStrict(params.get('support-x25519mlkem768'));
                if (pq !== undefined) proxy.realityOpts.supportX25519mlkem768 = pq;
                if (spx) proxy.realityOpts.spiderX = spx;
            }
        }

        if (alpn) {
            proxy.alpn = alpn.split(',').map(s => s.trim());
        }

        if (params.get('allowInsecure') === '1' || params.get('insecure') === '1') {
            proxy.skipCertVerify = true;
        }

        if (network === 'ws' || network === 'httpupgrade') {
            proxy.network = 'ws';
            proxy.wsOpts = buildWsOptsShared(path, host, network === 'httpupgrade', params);
        } else if (network === 'grpc') {
            proxy.network = 'grpc';
            if (serviceName || path) {
                proxy.grpcOpts = { grpcServiceName: serviceName || path };
            }
        } else if (network === 'xhttp') {
            proxy.network = 'xhttp';
            proxy.xhttpOpts = buildXhttpOpts({
                path,
                host,
                mode: params.get('mode') || '',
                xPaddingBytes: params.get('xPaddingBytes') || params.get('x_padding_bytes') || ''
            }, extraObj, server);
            if (isTls && !proxy.alpn) {
                proxy.alpn = ['h2'];
            }
        } else if (network === 'http' || network === 'h2') {
            proxy.network = 'h2';
            proxy.h2Opts = {
                path: path || '/'
            };
            if (host) {
                proxy.h2Opts.host = [host];
            }
        } else if (network === 'tcp') {
            if (params.get('headerType') === 'http') {
                proxy.network = 'http';
                proxy.httpOpts = buildHttpOpts(path, host, params.get('method') || '');
            }
        }

        if (encryption && encryption !== 'none') {
            proxy.encryption = encryption;
        }

        const packetEncoding = params.get('packetEncoding') || params.get('packet_encoding') || params.get('packet-encoding') || (flow.includes('vision') ? 'xudp' : '');
        if (packetEncoding) {
            proxy.packetEncoding = packetEncoding;
        }

        return proxy;
    } catch (e) {
        return null;
    }
}

// 3. VMess Parser (Supports both Base64 VmessQRCode JSON and Standard vmess://uuid@host:port?... URI)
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
        if (params.get('allowInsecure') === '1' || params.get('insecure') === '1') {
            proxy.skipCertVerify = true;
        }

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
                path,
                host,
                mode: params.get('mode') || '',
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
    } catch (e) {
        return null;
    }
}

function parseVmessLink(link) {
    try {
        if (link.includes('?') && (link.includes('&') || link.includes('@'))) {
            const std = parseVmessStdLink(link);
            if (std) return std;
        }
        const b64 = link.replace(/^vmess:\/\//i, '').trim();
        const jsonStr = base64DecodeUnicode(b64);
        if (!jsonStr) return null;
        const data = JSON.parse(jsonStr);

        const server = data.add || data.host;
        const port = parseInt(data.port) || 443;
        const uuid = data.id;
        const name = data.ps || `VMess ${server}:${port}`;
        const rawNet = (data.net || 'tcp').toLowerCase();
        const net = rawNet === 'splithttp' ? 'xhttp' : rawNet;
        const tls = data.tls === 'tls';
        const cipher = data.scy || 'auto';
        const alterId = parseInt(data.aid) || 0;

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
            if (data.sni) proxy.servername = data.sni;
            else if (data.host) proxy.servername = data.host;
            else proxy.servername = server;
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
            if (sName) {
                proxy.grpcOpts = { grpcServiceName: sName };
            }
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
            proxy.h2Opts = {
                path: data.path || '/'
            };
            if (data.host) {
                proxy.h2Opts.host = [data.host];
            }
        }

        if (data.packetEncoding || data.packet_encoding) {
            proxy.packetEncoding = data.packetEncoding || data.packet_encoding;
        }

        return proxy;
    } catch (e) {
        return null;
    }
}

// 4. Trojan Parser
function parseTrojanLink(link) {
    try {
        const u = new URL(link);
        const password = decodeURIComponent(u.username);
        const server = u.hostname;
        const port = parseInt(u.port) || 443;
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
        if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim());
        if (allowInsecure) proxy.skipCertVerify = true;

        if (network === 'ws' || network === 'httpupgrade') {
            proxy.network = 'ws';
            proxy.wsOpts = buildWsOptsShared(path, host, network === 'httpupgrade', params);
        } else if (network === 'grpc') {
            proxy.network = 'grpc';
            if (serviceName || path) {
                proxy.grpcOpts = { grpcServiceName: serviceName || path };
            }
        } else if (network === 'xhttp') {
            proxy.network = 'xhttp';
            proxy.xhttpOpts = {
                path: path || '/',
                host: host || server,
                mode: params.get('mode') || 'stream-up'
            };
            const xPadding = params.get('xPaddingBytes') || params.get('x_padding_bytes') || '';
            if (xPadding) proxy.xhttpOpts.xPaddingBytes = xPadding;
        }

        return proxy;
    } catch (e) {
        return null;
    }
}

// 5. Shadowsocks Parser
function parseShadowsocksLink(link) {
    try {
        const stripped = link.replace(/^ss:\/\//i, '');
        const hashIdx = stripped.indexOf('#');
        let hash = '';
        let body = stripped;
        if (hashIdx !== -1) {
            hash = decodeURIComponent(stripped.slice(hashIdx + 1));
            body = stripped.slice(0, hashIdx);
        }

        let cipher = '';
        let password = '';
        let server = '';
        let port = 8388;
        let plugin = '';
        let pluginOpts = null;
        let udpOverTcp = false;

        if (body.includes('@')) {
            // SIP002 format: ss://base64(method:password)@host:port/?plugin=...
            const atParts = body.split('@');
            const credsPart = base64DecodeUnicode(atParts[0]);
            const credSep = credsPart.indexOf(':');
            if (credSep !== -1) {
                cipher = credsPart.slice(0, credSep);
                password = credsPart.slice(credSep + 1);
            }

            const hostPortUrl = atParts[1];
            const parsedHost = new URL('http://' + hostPortUrl);
            server = parsedHost.hostname;
            port = parseInt(parsedHost.port) || 8388;
            udpOverTcp = parsedHost.searchParams.get('udp-over-tcp') === 'true' || parsedHost.searchParams.get('uot') === '1';

            const pluginParam = parsedHost.searchParams.get('plugin');
            if (pluginParam) {
                const decodedPlugin = decodeURIComponent(pluginParam);
                const pParts = decodedPlugin.split(';');
                plugin = pParts[0];
                pluginOpts = {};
                for (let k = 1; k < pParts.length; k++) {
                    const kv = pParts[k].split('=');
                    if (kv[0]) pluginOpts[kv[0]] = kv[1] || true;
                }
            }
        } else {
            // Legacy base64 format: ss://base64(method:password@host:port)
            const decoded = base64DecodeUnicode(body);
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
                    port = parseInt(hp.slice(hpSep + 1)) || 8388;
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

// 5b. ShadowsocksR Parser (ssr://base64(host:port:protocol:method:obfs:b64pass/?...))
function parseSsrLink(link) {
    try {
        const body = link.replace(/^ssr:\/\//i, '').trim();
        const decoded = base64DecodeUnicode(body);
        if (!decoded) return null;
        const cutIdx = decoded.indexOf('/?');
        const before = cutIdx >= 0 ? decoded.slice(0, cutIdx) : decoded;
        const after = cutIdx >= 0 ? decoded.slice(cutIdx + 2) : '';
        const parts = before.split(':');
        if (parts.length !== 6) return null;

        const [server, portStr, protocol, cipher, obfs, b64Pass] = parts;
        const port = parseInt(portStr, 10) || 8388;
        const password = base64DecodeUnicode(b64Pass);
        const qp = new URLSearchParams(after);
        const remarks = qp.get('remarks') ? base64DecodeUnicode(qp.get('remarks')) : '';
        const obfsParam = qp.get('obfsparam') ? base64DecodeUnicode(qp.get('obfsparam')) : '';
        const protocolParam = qp.get('protoparam') ? base64DecodeUnicode(qp.get('protoparam')) : '';

        const proxy = {
            type: 'ssr',
            name: remarks || `SSR ${server}:${port}`,
            server,
            port,
            cipher,
            password,
            obfs,
            protocol,
            udp: true
        };
        if (obfsParam) proxy.obfsParam = obfsParam;
        if (protocolParam) proxy.protocolParam = protocolParam;
        return proxy;
    } catch (e) {
        return null;
    }
}

// 6. Hysteria v1 Parser (hysteria://host:port?auth=...&upmbps=...&downmbps=...)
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
        const obfs = params.get('obfs') || '';
        const alpn = params.get('alpn') || '';
        if (sni) proxy.sni = sni;
        if (obfs) proxy.obfs = obfs;
        if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
        if (params.get('insecure') === '1' || params.get('insecure') === 'true' || params.get('allowInsecure') === '1') {
            proxy.skipCertVerify = true;
        }
        return proxy;
    } catch (e) {
        return null;
    }
}

// 6b. Hysteria2 & Hysteria2+Realm Parser
function parseHysteria2Link(link) {
    try {
        const realmMode = /^(?:hysteria2|hy2)\+realm:\/\//i.test(link);
        let normalized = link.replace(/^(?:hysteria2|hy2)(?:\+realm)?:\/\//i, 'hysteria2://');
        const splitRes = splitHysteria2Ports(normalized);
        normalized = splitRes.normalized;
        const u = new URL(normalized);
        const userToken = decodeURIComponent(u.username || '');
        const server = (u.hostname || '').replace(/^\[|\]$/g, '');
        const port = parseInt(u.port) || 443;
        const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
        const params = u.searchParams;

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
            const realmId = decodeURIComponent((u.pathname || '').replace(/^\//, ''));
            const stunServers = params.getAll('stun').filter(Boolean);
            proxy.realmOpts = {
                enable: true,
                serverUrl: `https://${u.host}`,
                token: userToken,
                realmId,
                stunServers
            };
        }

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

// 7. TUIC Parser
function parseTuicLink(link) {
    try {
        const u = new URL(link);
        const uuid = decodeURIComponent(u.username);
        const password = decodeURIComponent(u.password);
        const server = u.hostname;
        const port = parseInt(u.port) || 8443;
        const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
        const params = u.searchParams;

        const sni = params.get('sni') || '';
        const alpn = params.get('alpn') ? params.get('alpn').split(',').map(s => s.trim()).filter(Boolean) : ['h3'];
        const cc = params.get('congestion_control') || params.get('cc') || 'bbr';
        const udpRelayMode = params.get('udp_relay_mode') || 'native';
        const disableSni = params.get('disable_sni') === '1' || params.get('disable_sni') === 'true';
        const skipCertVerify = params.get('allow_insecure') === '1' || params.get('allowInsecure') === '1' || params.get('insecure') === '1';

        const proxy = {
            type: 'tuic',
            name: hash || `TUIC ${server}:${port}`,
            server,
            port,
            uuid,
            password,
            sni: sni || undefined,
            alpn,
            congestionController: cc,
            udpRelayMode
        };
        if (disableSni) proxy.disableSni = true;
        if (skipCertVerify) proxy.skipCertVerify = true;
        return proxy;
    } catch (e) {
        return null;
    }
}

// 8. WireGuard URI Parser (wireguard://secretKey@host:port?publickey=...&address=...&mtu=...)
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
        const dnsRaw = params.get('dns') || '';
        const dns = dnsRaw ? dnsRaw.split(',').map(s => s.trim()).filter(Boolean) : ['1.1.1.1', '1.0.0.1'];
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
            dns,
            mtu,
            reserved,
            amneziaOptions: {},
            originalCfg: { interface: { dns: dnsRaw, amneziaOptions: {} }, peers: [{}] }
        };
    } catch (e) {
        return null;
    }
}

// 9. MASQUE URI Parser (masque://secretKey@host:port?publickey=...&address=...&alpn=h3)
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
    } catch (e) {
        return null;
    }
}

// 10. SOCKS URI Parser (socks://, socks4://, socks5://)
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
                const decoded = base64DecodeUnicode(decodeURIComponent(u.username));
                const sep = decoded.indexOf(':');
                if (sep !== -1) {
                    username = decoded.slice(0, sep);
                    password = decoded.slice(sep + 1);
                } else {
                    username = decodeURIComponent(u.username);
                }
            }
        }

        return {
            type: 'socks5',
            name: hash || `SOCKS5 ${server}:${port}`,
            server,
            port,
            username,
            password,
            udp: true
        };
    } catch (e) {
        return null;
    }
}

// 11. AnyTLS URI Parser (anytls://password@host:port?sni=...&fp=...&alpn=...&insecure=1)
function parseAnyTlsLink(link) {
    try {
        const u = new URL(link);
        const password = decodeURIComponent(u.username || '');
        const server = u.hostname;
        const port = parseInt(u.port, 10) || 443;
        if (!server || !password) return null;
        const hash = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
        const params = u.searchParams;

        const proxy = {
            type: 'anytls',
            name: hash || `AnyTLS ${server}:${port}`,
            server,
            port,
            password,
            udp: params.get('udp') !== '0'
        };
        const sni = params.get('sni') || '';
        const fp = params.get('fp') || '';
        const alpn = params.get('alpn') || '';
        const pinSha256 = params.get('pinSHA256') || params.get('pcs') || params.get('hpkp') || '';
        const nameCertVerify = params.get('vcn') || '';
        const echConfig = params.get('ech') || '';
        const insecure = params.get('insecure') === '1' || params.get('allowInsecure') === '1';

        if (sni) proxy.sni = sni;
        if (fp) proxy.clientFingerprint = fp;
        if (alpn) proxy.alpn = alpn.split(',').map(s => s.trim()).filter(Boolean);
        if (pinSha256) proxy.fingerprint = pinSha256;
        if (nameCertVerify) proxy.nameCertVerify = nameCertVerify;
        if (echConfig) proxy.echOpts = { enable: true, config: echConfig };
        if (insecure) proxy.skipCertVerify = true;
        return proxy;
    } catch (e) {
        return null;
    }
}

// 12. Mieru URI Parser (mierus://user:pass@host?port=...&protocol=...&profile=...)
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
            const item = {
                type: 'mieru',
                name: `${baseName}:${rawPort}/${transport}`,
                server,
                transport,
                udp: true,
                username,
                password
            };
            if (rawPort.includes('-')) {
                item.portRange = rawPort;
            } else {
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
    } catch (e) {
        return [];
    }
}

// --- JSON Proxy Normalizer (Supports Sing-Box, Clash JSON, and Full Xray Outbounds) ---
function normalizeJsonProxy(item, fallbackName = '') {
    if (!item || typeof item !== 'object') return null;
    const rawType = (item.type || item.protocol || '').toLowerCase();
    if (!rawType || ['freedom', 'blackhole', 'dns', 'loopback'].includes(rawType)) return null;

    // Unwrap Xray settings (supports both settings.vnext[0]/servers[0] and flat settings)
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
            wgPort = parseInt(wgPeer.endpoint.slice(lastColon + 1)) || 51820;
        } else {
            wgServer = wgPeer.endpoint;
        }
    }

    const server = item.server || item.add || item.hostname || (vnext && vnext.address) || (srvObj && srvObj.address) || wgServer || (rawType !== 'wireguard' ? settings.address : '');
    const port = parseInt(item.server_port || item.port || (vnext && vnext.port) || (srvObj && srvObj.port) || settings.port || (wgServer ? wgPort : 0)) || 443;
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

        const proxy = {
            type: 'vless',
            name,
            server,
            port,
            uuid,
            udp: item.udp !== false
        };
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
            if (ro.spider_x || ro.spiderX || item.spx) {
                proxy.realityOpts.spiderX = ro.spider_x || ro.spiderX || item.spx;
            }
        }
        if (resolvedAlpn) {
            proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
        }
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
        if (encryption && encryption !== 'none') {
            proxy.encryption = encryption;
        }
        const pktEnc = item.packet_encoding || item.packetEncoding || (flow.includes('vision') ? 'xudp' : '');
        if (pktEnc) {
            proxy.packetEncoding = pktEnc;
        }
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
            alterId: parseInt(item.alterId || item.aid || (vnextUser && vnextUser.alterId)) || 0,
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
        if (resolvedAlpn) {
            proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
        }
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
        const proxy = {
            type: 'trojan',
            name,
            server,
            port,
            password,
            udp: item.udp !== false
        };
        proxy.sni = resolvedSni;
        if (resolvedNameCertVerify) proxy.nameCertVerify = resolvedNameCertVerify;
        if (resolvedClientFp) proxy.clientFingerprint = resolvedClientFp;
        if (resolvedCertFp) proxy.fingerprint = resolvedCertFp;
        if (resolvedEchConfig) proxy.echOpts = { enable: true, config: resolvedEchConfig };
        if (skipCertVerify) proxy.skipCertVerify = true;
        if (resolvedAlpn) {
            proxy.alpn = Array.isArray(resolvedAlpn) ? resolvedAlpn : [resolvedAlpn];
        }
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
        return {
            type: 'ss',
            name,
            server,
            port,
            cipher,
            password,
            udp: item.udp !== false
        };
    }

    if (rawType === 'hysteria2' || rawType === 'hysteria') {
        const hySettings = stream.hysteriaSettings || {};
        const auth = item.password || settings.auth || hySettings.auth || '';
        const proxy = {
            type: 'hysteria2',
            name,
            server,
            port,
            password: auth
        };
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
        const proxy = {
            type: 'anytls',
            name,
            server,
            port,
            password,
            udp: item.udp !== false
        };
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
    if (Array.isArray(node.containers)) {
        const hostName = node.description || node.hostName || fallbackName;
        for (const c of node.containers) {
            if (!c || typeof c !== 'object') continue;
            const cfgCarrier = c.awg || c.wireguard || c.xray || c.openvpn;
            const rawLast = cfgCarrier && typeof cfgCarrier.last_config === 'string' ? cfgCarrier.last_config : '';
            if (rawLast) {
                try {
                    const inner = JSON.parse(rawLast);
                    if (typeof inner.config === 'string' && inner.config.trim()) {
                        const tagged = inner.config.trim().startsWith('#') ? inner.config : `# ${hostName || c.container || 'Amnezia'}\n${inner.config}`;
                        out.push(...parseUniversalConfigs(tagged));
                    } else {
                        out.push(...extractJsonProxies(inner, hostName));
                    }
                } catch (e) {
                    if (/\[interface\]/i.test(rawLast)) out.push(...parseUniversalConfigs(rawLast));
                }
            }
        }
        if (out.length) return out;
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

// --- Universal Config Parser ---
function parseUniversalConfigs(rawText) {
    if (!rawText || !rawText.trim()) return [];

    const results = [];
    let text = rawText.replace(/^\uFEFF/, '').trim();

    // Auto-decode raw Base64 subscription text pasted directly
    const hasPlainDirectives =
        text.startsWith('{') ||
        text.startsWith('[') ||
        /\[interface\]/i.test(text) ||
        /^(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//im.test(text) ||
        text.includes('<ca>') ||
        text.includes('dev tun');
    if (!hasPlainDirectives) {
        const compact = text.replace(/\s+/g, '');
        if (/^[A-Za-z0-9+/_=-]{16,}$/.test(compact)) {
            const decoded = base64DecodeUnicode(compact);
            if (
                decoded &&
                (decoded.trim().startsWith('{') ||
                    decoded.trim().startsWith('[') ||
                    /\[interface\]/i.test(decoded) ||
                    decoded.includes('<ca>') ||
                    decoded.includes('dev tun') ||
                    /(vless|vmess|trojan|ss|ssr|hysteria|hysteria2|hy2|hysteria2\+realm|hy2\+realm|tuic|wireguard|masque|socks[45]?|anytls|mierus):\/\//i.test(decoded))
            ) {
                text = decoded.trim();
            }
        }
    }

    // Check JSON Config (Single object, Array of full V2rayConfig/proxy objects, or Xray outbounds)
    const jsonCandidate = text.replace(/^(?:#[^\r\n]*[\r\n]+)+/, '').trim();
    if (jsonCandidate.startsWith('{') || jsonCandidate.startsWith('[')) {
        try {
            const parsedJson = JSON.parse(jsonCandidate);
            results.push(...extractJsonProxies(parsedJson));
            if (results.length > 0 || Array.isArray(parsedJson) || (parsedJson && Array.isArray(parsedJson.outbounds))) {
                return results;
            }
        } catch (e) {
            // Not valid JSON, continue to other formats
        }
    }

    // Check WireGuard
    if (text.includes('[Interface]') || text.includes('[interface]')) {
        const wgConfigs = parseWireGuardConfigs(text);
        wgConfigs.forEach((cfg, idx) => {
            const peer = cfg.peers[0] || {};
            const endpoint = peer.endpoint || '127.0.0.1:51820';
            const lastColon = endpoint.lastIndexOf(':');
            const server = lastColon > 0 ? endpoint.slice(0, lastColon).replace(/^\[|\]$/g, '') : endpoint.replace(/^\[|\]$/g, '');
            const port = lastColon > 0 ? endpoint.slice(lastColon + 1) : '51820';
            const addrParts = (cfg.interface.address || '10.0.0.2/32').split(',').map(s => s.trim()).filter(Boolean);
            let clientIp = addrParts.find(s => !s.includes(':')) || '10.0.0.2';
            if (clientIp.includes('/')) clientIp = clientIp.split('/')[0].trim();
            let clientIpv6 = addrParts.find(s => s.includes(':')) || '';
            if (clientIpv6.includes('/')) clientIpv6 = clientIpv6.split('/')[0].trim();
            const dnsList = cfg.interface.dns
                ? cfg.interface.dns.split(',').map(d => d.trim()).filter(Boolean)
                : ['1.1.1.1', '1.0.0.1'];
            let allowedIps = ['0.0.0.0/0'];
            if (peer.allowedips) {
                allowedIps = peer.allowedips.split(',').map(ip => ip.trim()).filter(Boolean);
            }

            const rawReserved = peer.reserved || cfg.interface.reserved;
            let parsedReserved;
            if (rawReserved && rawReserved !== '0,0,0') {
                const parts = String(rawReserved).split(',').map(s => Number(s.trim()));
                parsedReserved = parts.length === 3 && parts.every(n => Number.isInteger(n) && n >= 0 && n <= 255) ? parts : rawReserved;
            }

            results.push({
                type: 'wireguard',
                name: cfg.name || `WireGuard ${server}:${port || 51820}`,
                originalName: cfg.name || `Config ${idx + 1}`,
                server: (server || '127.0.0.1').trim(),
                port: parseInt(port, 10) || 51820,
                ip: clientIp,
                ipv6: clientIpv6 || undefined,
                rawAddress: cfg.interface.address || `${clientIp}/32`,
                privateKey: cfg.interface.privatekey,
                publicKey: peer.publickey,
                presharedKey: peer.presharedkey || null,
                persistentKeepalive: peer.persistentkeepalive || undefined,
                reserved: parsedReserved,
                allowedIps,
                dns: dnsList,
                mtu: cfg.interface.mtu ? parseInt(cfg.interface.mtu, 10) : 1420,
                amneziaOptions: cfg.interface.amneziaOptions || {},
                originalCfg: cfg
            });
        });
    }

    // Check OpenVPN
    if (text.includes('<ca>') || text.includes('dev tun') || (text.includes('remote ') && text.includes('client'))) {
        const ovpnConfigs = parseOpenVpnConfigs(text);
        ovpnConfigs.forEach(cfg => results.push(cfg));
    }

    // Check Line-by-Line V2Ray / URI Protocols
    const lines = text.split(/[\r\n]+/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;

        if (trimmed.startsWith('vless://')) {
            const parsed = parseVlessLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('vmess://')) {
            const parsed = parseVmessLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('trojan://')) {
            const parsed = parseTrojanLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('ss://')) {
            const parsed = parseShadowsocksLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('ssr://')) {
            const parsed = parseSsrLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (/^hysteria:\/\//i.test(trimmed)) {
            const parsed = parseHysteriaV1Link(trimmed);
            if (parsed) results.push(parsed);
        } else if (/^(?:hysteria2|hy2)(?:\+realm)?:\/\//i.test(trimmed)) {
            const parsed = parseHysteria2Link(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('tuic://')) {
            const parsed = parseTuicLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('wireguard://')) {
            const parsed = parseWireguardLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('masque://')) {
            const parsed = parseMasqueLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (/^socks[45]?:\/\//i.test(trimmed)) {
            const parsed = parseSocksLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (trimmed.startsWith('anytls://')) {
            const parsed = parseAnyTlsLink(trimmed);
            if (parsed) results.push(parsed);
        } else if (/^mierus:\/\//i.test(trimmed)) {
            parseMieruLinks(trimmed).forEach(m => results.push(m));
        }
    }

    return results;
}

// --- Serializer to Mihomo (Clash Meta) YAML ---
function serializeProxyToClash(p) {
    if (p.type === 'wireguard') {
        const amnezia = p.amneziaOptions || {};
        const isAwg = Object.values(amnezia).some(v => v !== undefined && v !== '');

        const allowedList = (Array.isArray(p.allowedIps) && p.allowedIps.length ? p.allowedIps : ['0.0.0.0/0'])
            .map(ip => `'${String(ip).replace(/'/g, '')}'`)
            .join(', ');

        let res = `  - name: "${p.name}"
    type: wireguard
    server: ${p.server}
    port: ${p.port}
    ip: ${p.ip}`;
        if (p.ipv6) res += `\n    ipv6: ${p.ipv6}`;
        res += `
    private-key: "${p.privateKey}"
    public-key: "${p.publicKey}"
    allowed-ips: [${allowedList}]
    udp: true`;

        if (p.presharedKey) {
            res += `\n    pre-shared-key: "${p.presharedKey}"`;
        }

        if (p.reserved) {
            const r = Array.isArray(p.reserved) ? p.reserved.join(', ') : p.reserved;
            res += `\n    reserved: [${r}]`;
        }

        if (p.mtu) {
            res += `\n    mtu: ${p.mtu}`;
        }

        res += `\n    remote-dns-resolve: true\n    dns: [1.1.1.1, 8.8.8.8]`;

        if (isAwg) {
            res += `\n    amnezia-wg-option:`;
            const awgNumKeys = ['version', 'jc', 'jmin', 'jmax', 's1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4', 'itime', 'rekey-after-time', 'rekey-timeout', 'reject-after-time', 'keepalive-timeout', 'max-handshake-attempts'];
            for (const k of awgNumKeys) {
                if (amnezia[k] !== undefined && amnezia[k] !== '') res += `\n      ${k}: ${amnezia[k]}`;
            }
            const awgStrKeys = ['i1', 'i2', 'i3', 'i4', 'i5', 'j1', 'j2', 'j3', 'header-protection-key', 'content-padding-addition'];
            for (const k of awgStrKeys) {
                if (amnezia[k] !== undefined && amnezia[k] !== '') {
                    const cleanVal = String(amnezia[k]).replace(/^'|'$/g, '');
                    res += `\n      ${k}: '${cleanVal}'`;
                }
            }
            for (const k of ['random-trailers', 'disable-cookies']) {
                if (amnezia[k] !== undefined && amnezia[k] !== '') res += `\n      ${k}: ${amnezia[k]}`;
            }
        }
        return res;
    }

    if (p.type === 'openvpn') {
        let res = `  - name: "${p.name}"
    type: openvpn
    server: ${p.server}
    port: ${p.port}
    proto: ${normalizeOvpnProto(p.proto)}`;

        if (p.dev && p.dev !== 'tun') res += `\n    dev: ${p.dev}`;
        if (p.username) res += `\n    username: "${p.username}"`;
        if (p.password) res += `\n    password: "${p.password}"`;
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

    if (p.type === 'vless') {
        let res = `  - name: "${p.name}"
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
            const alpnList = Array.isArray(p.alpn) ? p.alpn : p.alpn.split(',').map(s => s.trim());
            res += `\n    alpn: [${alpnList.map(a => `"${a}"`).join(', ')}]`;
        }

        if (p.realityOpts) {
            res += `\n    reality-opts:
      public-key: ${p.realityOpts.publicKey}`;
            if (p.realityOpts.shortId !== undefined && p.realityOpts.shortId !== '') res += `\n      short-id: ${p.realityOpts.shortId}`;
            if (p.realityOpts.supportX25519mlkem768 !== undefined) res += `\n      support-x25519mlkem768: ${p.realityOpts.supportX25519mlkem768}`;
        }

        const vlessNet = p.network || 'tcp';
        res += `\n    network: ${vlessNet}`;
        if (vlessNet) {
            if (vlessNet === 'ws' && p.wsOpts) {
                res += serializeWsOpts(p.wsOpts);
            } else if (p.network === 'grpc' && p.grpcOpts) {
                res += `\n    grpc-opts:
      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
            } else if (p.network === 'xhttp' && p.xhttpOpts) {
                res += serializeXhttpOpts(p.xhttpOpts);
            } else if (p.network === 'http' && p.httpOpts) {
                res += serializeHttpOpts(p.httpOpts);
            } else if (p.network === 'h2' && p.h2Opts) {
                res += `\n    h2-opts:
      path: "${p.h2Opts.path || '/'}"`;
                if (p.h2Opts.host && p.h2Opts.host.length) {
                    res += `\n      host: ["${p.h2Opts.host[0]}"]`;
                }
            }
        }

        if (p.encryption) {
            res += `\n    encryption: "${p.encryption}"`;
        }

        if (p.packetEncoding) {
            res += `\n    packet-encoding: ${p.packetEncoding}`;
        }

        return res;
    }

    if (p.type === 'vmess') {
        let res = `  - name: "${p.name}"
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
            const alpnList = Array.isArray(p.alpn) ? p.alpn : p.alpn.split(',').map(s => s.trim());
            res += `\n    alpn: [${alpnList.map(a => `"${a}"`).join(', ')}]`;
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
                res += `\n    grpc-opts:
      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
            } else if (p.network === 'xhttp' && p.xhttpOpts) {
                res += serializeXhttpOpts(p.xhttpOpts);
            } else if (p.network === 'h2' && p.h2Opts) {
                res += `\n    h2-opts:\n      path: "${p.h2Opts.path || '/'}"`;
                if (p.h2Opts.host && p.h2Opts.host.length) {
                    res += `\n      host: ["${p.h2Opts.host[0]}"]`;
                }
            } else if (p.network === 'http' && p.httpOpts) {
                res += serializeHttpOpts(p.httpOpts);
            }
        }

        if (p.packetEncoding) {
            res += `\n    packet-encoding: ${p.packetEncoding}`;
        }

        return res;
    }

    if (p.type === 'trojan') {
        let res = `  - name: "${p.name}"
    type: trojan
    server: ${p.server}
    port: ${p.port}
    password: ${p.password}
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
            const alpnList = Array.isArray(p.alpn) ? p.alpn : p.alpn.split(',').map(s => s.trim());
            res += `\n    alpn: [${alpnList.map(a => `"${a}"`).join(', ')}]`;
        }

        if (p.network) {
            res += `\n    network: ${p.network}`;
            if (p.network === 'ws' && p.wsOpts) {
                res += serializeWsOpts(p.wsOpts);
            } else if (p.network === 'grpc' && p.grpcOpts) {
                res += `\n    grpc-opts:
      grpc-service-name: "${p.grpcOpts.grpcServiceName || ''}"`;
            } else if (p.network === 'xhttp' && p.xhttpOpts) {
                res += serializeXhttpOpts(p.xhttpOpts);
            } else if (p.network === 'h2' && p.h2Opts) {
                res += `\n    h2-opts:\n      path: "${p.h2Opts.path || '/'}"`;
                if (p.h2Opts.host && p.h2Opts.host.length) {
                    res += `\n      host: ["${p.h2Opts.host[0]}"]`;
                }
            } else if (p.network === 'http' && p.httpOpts) {
                res += serializeHttpOpts(p.httpOpts);
            }
        }

        if (p.packetEncoding) {
            res += `\n    packet-encoding: ${p.packetEncoding}`;
        }

        return res;
    }

    if (p.type === 'ss') {
        let res = `  - name: "${p.name}"
    type: ss
    server: ${p.server}
    port: ${p.port}
    cipher: ${p.cipher}
    password: "${p.password}"
    udp: true`;

        if (p.plugin) {
            res += `\n    plugin: ${p.plugin}`;
            if (p.pluginOpts) {
                res += `\n    plugin-opts:`;
                for (const [k, v] of Object.entries(p.pluginOpts)) {
                    res += `\n      ${k}: ${v}`;
                }
            }
        }
        if (p.udpOverTcp) res += `\n    udp-over-tcp: true`;
        return res;
    }

    if (p.type === 'ssr') {
        let res = `  - name: "${p.name}"
    type: ssr
    server: ${p.server}
    port: ${p.port}
    cipher: ${p.cipher}
    password: "${p.password}"
    obfs: ${p.obfs}
    protocol: ${p.protocol}
    udp: ${p.udp !== false}`;
        if (p.obfsParam) res += `\n    obfs-param: "${p.obfsParam}"`;
        if (p.protocolParam) res += `\n    protocol-param: "${p.protocolParam}"`;
        return res;
    }

    if (p.type === 'hysteria') {
        let res = `  - name: "${p.name}"
    type: hysteria
    server: ${p.server}
    port: ${p.port}`;
        if (p.sni) res += `\n    sni: ${p.sni}`;
        if (p.obfs) res += `\n    obfs: ${p.obfs}`;
        if (p.alpn && p.alpn.length) {
            const alpnList = Array.isArray(p.alpn) ? p.alpn : p.alpn.split(',').map(s => s.trim());
            res += `\n    alpn: [${alpnList.map(a => `"${a}"`).join(', ')}]`;
        }
        if (p.authStr) res += `\n    auth-str: "${p.authStr}"`;
        if (p.protocol) res += `\n    protocol: ${p.protocol}`;
        if (p.up) res += `\n    up: "${p.up}"`;
        if (p.down) res += `\n    down: "${p.down}"`;
        if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
        return res;
    }

    if (p.type === 'hysteria2') {
        let res = `  - name: "${p.name}"
    type: hysteria2
    server: ${p.server}
    port: ${p.port}`;
        if (p.password) res += `\n    password: "${p.password}"`;
        if (p.ports) res += `\n    ports: ${p.ports}`;
        if (p.sni) res += `\n    sni: ${p.sni}`;
        if (p.up) res += `\n    up: "${p.up}"`;
        if (p.down) res += `\n    down: "${p.down}"`;
        if (p.nameCertVerify) res += `\n    name-cert-verify: ${p.nameCertVerify}`;
        if (p.fingerprint) res += `\n    fingerprint: "${p.fingerprint}"`;
        if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
        if (p.echOpts && p.echOpts.enable) {
            res += `\n    ech-opts:\n      enable: true`;
            if (p.echOpts.config) res += `\n      config: "${p.echOpts.config}"`;
        }
        if (p.alpn && p.alpn.length) {
            const alpnList = Array.isArray(p.alpn) ? p.alpn : p.alpn.split(',').map(s => s.trim());
            res += `\n    alpn: [${alpnList.map(a => `"${a}"`).join(', ')}]`;
        }
        if (p.obfs) {
            res += `\n    obfs: ${p.obfs}`;
            if (p.obfsPassword) res += `\n    obfs-password: ${p.obfsPassword}`;
            if (p.obfsMinPacketSize !== undefined && !isNaN(p.obfsMinPacketSize)) res += `\n    obfs-min-packet-size: ${p.obfsMinPacketSize}`;
            if (p.obfsMaxPacketSize !== undefined && !isNaN(p.obfsMaxPacketSize)) res += `\n    obfs-max-packet-size: ${p.obfsMaxPacketSize}`;
        }
        if (p.realmOpts && p.realmOpts.enable) {
            res += `\n    realm-opts:\n      enable: true\n      server-url: "${p.realmOpts.serverUrl}"`;
            if (p.realmOpts.token) res += `\n      token: "${p.realmOpts.token}"`;
            if (p.realmOpts.realmId) res += `\n      realm-id: "${p.realmOpts.realmId}"`;
            if (p.realmOpts.stunServers && p.realmOpts.stunServers.length) {
                res += `\n      stun-servers: [${p.realmOpts.stunServers.map(s => `"${s}"`).join(', ')}]`;
            }
        }
        return res;
    }

    if (p.type === 'tuic') {
        let res = `  - name: "${p.name}"
    type: tuic
    server: ${p.server}
    port: ${p.port}
    uuid: ${p.uuid}
    password: ${p.password}`;

        if (p.sni) res += `\n    sni: ${p.sni}`;
        if (p.disableSni) res += `\n    disable-sni: true`;
        if (p.skipCertVerify) res += `\n    skip-cert-verify: true`;
        if (p.alpn) {
            const alpnList = Array.isArray(p.alpn) ? p.alpn.map(a => `"${a}"`).join(', ') : p.alpn;
            res += `\n    alpn: [${alpnList}]`;
        }
        if (p.congestionController) res += `\n    congestion-controller: ${p.congestionController}`;
        if (p.udpRelayMode) res += `\n    udp-relay-mode: ${p.udpRelayMode}`;
        return res;
    }

    if (p.type === 'socks5' || p.type === 'http') {
        let res = `  - name: "${p.name}"
    type: ${p.type}
    server: ${p.server}
    port: ${p.port}`;
        if (p.username) res += `\n    username: "${p.username}"`;
        if (p.password) res += `\n    password: "${p.password}"`;
        if (p.tls) res += `\n    tls: true`;
        if (p.type === 'socks5') res += `\n    udp: true`;
        return res;
    }

    if (p.type === 'masque') {
        let res = `  - name: "${p.name}"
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
        if (p.dns && p.dns.length) {
            res += `\n    remote-dns-resolve: true\n    dns: [${p.dns.join(', ')}]`;
        }
        res += `\n    udp: ${p.udp !== false}`;
        return res;
    }

    if (p.type === 'anytls') {
        let res = `  - name: "${p.name}"
    type: anytls
    server: ${p.server}
    port: ${p.port}
    password: "${p.password}"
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
        if (p.alpn && p.alpn.length) {
            res += `\n    alpn: [${p.alpn.map(a => `"${a}"`).join(', ')}]`;
        }
        return res;
    }

    if (p.type === 'mieru') {
        let res = `  - name: "${p.name}"
    type: mieru
    server: ${p.server}`;
        if (p.portRange) res += `\n    port-range: "${p.portRange}"`;
        else res += `\n    port: ${p.port}`;
        res += `\n    transport: ${p.transport}
    udp: ${p.udp !== false}`;
        if (p.username) res += `\n    username: "${p.username}"`;
        if (p.password) res += `\n    password: "${p.password}"`;
        if (p.multiplexing) res += `\n    multiplexing: ${p.multiplexing}`;
        if (p.handshakeMode) res += `\n    handshake-mode: ${p.handshakeMode}`;
        if (p.trafficPattern) res += `\n    traffic-pattern: "${p.trafficPattern}"`;
        return res;
    }

    return `# Unsupported proxy type: ${p.type}`;
}

// --- Country & Server Name Detection ---

function detectCountryAndName(rawName, endpoint) {
    let clean = (rawName || '').replace(/FREE#?/gi, '').replace(/\.(conf|ovpn|txt)$/i, '').trim();
    clean = clean.replace(/^[#\-=\s]+|[#\-=\s]+$/g, '').replace(/^[0-9]+[\.\)]\s*/, '').trim();

    // If name already contains a country flag emoji, keep it
    const flagEmojiRegex = /[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/;
    if (flagEmojiRegex.test(clean)) {
        return clean;
    }

    let detectedCountry = null;
    let detectedCity = null;
    let detectedFlag = null;

    const lowerName = clean.toLowerCase();
    const tokens = lowerName.split(/[^a-zA-Z0-9]/).filter(Boolean);

    for (const token of tokens) {
        if (IATA_CITIES[token]) {
            detectedCountry = IATA_CITIES[token].country;
            detectedCity = IATA_CITIES[token].city || null;
            detectedFlag = IATA_CITIES[token].flag;
            break;
        }
    }

    // Check 2-letter country code
    if (!detectedCountry) {
        for (const token of tokens) {
            const upper = token.toUpperCase();
            if (COUNTRY_FLAGS[upper] && COUNTRY_NAMES_EN[upper]) {
                detectedCountry = COUNTRY_NAMES_EN[upper];
                detectedFlag = COUNTRY_FLAGS[upper];
                break;
            }
        }
    }

    // Check endpoint host
    if (!detectedCountry && endpoint) {
        const hostTokens = endpoint.split(':')[0].toLowerCase().split(/[^a-zA-Z0-9]/).filter(Boolean);
        for (const token of hostTokens) {
            if (IATA_CITIES[token]) {
                detectedCountry = IATA_CITIES[token].country;
                detectedCity = IATA_CITIES[token].city || null;
                detectedFlag = IATA_CITIES[token].flag;
                break;
            }
            const upper = token.toUpperCase();
            if (COUNTRY_FLAGS[upper] && COUNTRY_NAMES_EN[upper]) {
                detectedCountry = COUNTRY_NAMES_EN[upper];
                detectedFlag = COUNTRY_FLAGS[upper];
                break;
            }
        }
    }

    if (detectedFlag && detectedCountry) {
        const brandMatch = clean.match(/privado/i);
        const brand = brandMatch ? 'Privado ' : '';
        const cityPart = detectedCity && detectedCity.toLowerCase() !== detectedCountry.toLowerCase()
            ? ` - ${detectedCity}`
            : '';
        return `${detectedFlag} ${brand}${detectedCountry}${cityPart}`;
    }

    return clean || '🌐 Proxy Node';
}

// --- Obfuscation Options Builder ---

function getAmneziaOptions(cfg, profileOverride = null) {
    const ifaceAwg = (cfg && cfg.interface && cfg.interface.amneziaOptions) || {};
    const peerAwg = (cfg && cfg.peers && cfg.peers[0] && cfg.peers[0].amneziaOptions) || {};
    const existing = { ...peerAwg, ...ifaceAwg };

    let activeProfile = profileOverride;
    if (!activeProfile) {
        if (getById('junkAuto')?.checked) activeProfile = 'auto';
        else if (getById('junk2')?.checked) activeProfile = 'heavy';
        else if (getById('junkV2')?.checked) activeProfile = 'v2';
        else if (getById('junkV3')?.checked) activeProfile = 'v3';
        else if (getById('junk3')?.checked) activeProfile = 'custom';
        else activeProfile = 'light';
    }

    const PRESETS = {
        light: { jc: 3, jmin: 1, jmax: 3, s1: 0, s2: 0, h1: 1, h2: 2, h3: 3, h4: 4 },
        heavy: { jc: 5, jmin: 10, jmax: 40, s1: 0, s2: 0, h1: 1, h2: 2, h3: 3, h4: 4 },
        v2: { jc: 5, jmin: 10, jmax: 50, s1: 0, s2: 0, h1: 1, h2: 2, h3: 3, h4: 4 },
        v3: { version: 3, jc: 4, jmin: 5, jmax: 35, s1: 0, s2: 0, h1: 1, h2: 2, h3: 3, h4: 4, 'content-padding-addition': '0-32', 'random-trailers': true }
    };

    let opt = {};
    const hasExistingAwg = Object.keys(existing).length > 0;

    if (activeProfile === 'auto') {
        opt = hasExistingAwg ? { ...existing } : { ...PRESETS.light };
    } else if (activeProfile === 'custom') {
        const readStr = (id) => (getById(id)?.value || '').trim();
        const readNum = (id) => {
            const v = readStr(id);
            return v !== '' && !isNaN(Number(v)) ? Number(v) : undefined;
        };
        opt = {
            jc: readNum('jc1') ?? 3,
            jmin: readNum('jmin1') ?? 1,
            jmax: readNum('jmax1') ?? 3,
            s1: readNum('s1_1') ?? (existing.s1 !== undefined ? existing.s1 : 0),
            s2: readNum('s2_1') ?? (existing.s2 !== undefined ? existing.s2 : 0),
            h1: readStr('h1_1') || (existing.h1 !== undefined ? existing.h1 : 1),
            h2: readStr('h2_1') || (existing.h2 !== undefined ? existing.h2 : 2),
            h3: readStr('h3_1') || (existing.h3 !== undefined ? existing.h3 : 3),
            h4: readStr('h4_1') || (existing.h4 !== undefined ? existing.h4 : 4)
        };
        const extNums = [['s3', 's3_1'], ['s4', 's4_1'], ['itime', 'itime_1'], ['version', 'awgVersion'],
            ['rekey-after-time', 'awgRekeyAfterTime'], ['rekey-timeout', 'awgRekeyTimeout'],
            ['reject-after-time', 'awgRejectAfterTime'], ['keepalive-timeout', 'awgKeepaliveTimeout'],
            ['max-handshake-attempts', 'awgMaxHandshakeAttempts']];
        for (const [k, id] of extNums) {
            const val = readNum(id);
            if (val !== undefined) opt[k] = val;
        }
        const extStrs = [['i2', 'i2_1'], ['i3', 'i3_1'], ['i4', 'i4_1'], ['i5', 'i5_1'],
            ['j1', 'j1_1'], ['j2', 'j2_1'], ['j3', 'j3_1'],
            ['header-protection-key', 'awgHeaderProtectionKey'], ['content-padding-addition', 'awgContentPadding']];
        for (const [k, id] of extStrs) {
            const val = readStr(id);
            if (val) opt[k] = val;
        }
        if (getById('awgRandomTrailers')?.checked) opt['random-trailers'] = true;
        if (getById('awgDisableCookies')?.checked) opt['disable-cookies'] = true;
    } else {
        opt = { ...(PRESETS[activeProfile] || PRESETS.light) };
        if (activeProfile === 'v3') {
            const verVal = parseInt(getById('awgVersion')?.value, 10);
            if (!isNaN(verVal)) opt.version = verVal;
            const padVal = (getById('awgContentPadding')?.value || '').trim();
            if (padVal) opt['content-padding-addition'] = padVal;
            const hpkVal = (getById('awgHeaderProtectionKey')?.value || '').trim();
            if (hpkVal) opt['header-protection-key'] = hpkVal;
            if (getById('awgRandomTrailers')) opt['random-trailers'] = getById('awgRandomTrailers').checked;
            if (getById('awgDisableCookies')?.checked) opt['disable-cookies'] = true;
        }
    }

    // Always preserve server-specific / extended AWG parameters from existing config unless explicitly overridden in UI
    const preserveKeys = [
        'version', 's1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4',
        'i2', 'i3', 'i4', 'i5', 'j1', 'j2', 'j3', 'itime',
        'header-protection-key', 'content-padding-addition',
        'rekey-after-time', 'rekey-timeout', 'reject-after-time',
        'keepalive-timeout', 'max-handshake-attempts', 'random-trailers', 'disable-cookies'
    ];
    if (activeProfile !== 'custom') {
        for (const k of preserveKeys) {
            if (existing[k] !== undefined && existing[k] !== '') {
                opt[k] = existing[k];
            }
        }
    }

    // Amnezia 1.5 (I1 payload)
    const isI1Enabled = activeProfile === 'auto'
        ? Boolean(existing.i1 || (getById('enableAmnezia15')?.checked))
        : (getById('enableAmnezia15')?.checked ?? true);
    if (isI1Enabled) {
        const i1Val = (activeProfile === 'auto' && existing.i1)
            ? existing.i1
            : ((getById('i1_1')?.value || '').trim() || existing.i1 || DEFAULT_I1);
        opt.i1 = i1Val;
    }

    return opt;
}

// --- Main Conversion Entry Point ---

function convert() {
    const rawText = getById('confInput')?.value.trim();
    if (!rawText) {
        syncDpiVisibilityWithInput();
        showNotification('Please enter or upload configuration(s) or proxy links', 'error');
        return;
    }

    syncDpiVisibilityWithInput();
    const rawProxies = parseUniversalConfigs(rawText);
    if (!rawProxies.length) {
        showNotification('No valid configurations found (WireGuard, OpenVPN, or V2Ray links)', 'error');
        return;
    }

    const selectedFormat = document.querySelector('input[name="option"]:checked')?.value || 'clash';
    const enableIran = getById('enableIranBypass')?.checked ?? true;
    const enableAuto = getById('enableAutoGroup')?.checked ?? true;
    const dnsMode = getById('dnsMode')?.value || 'redir-host-proxy';
    const mainDns = (getById('mainDnsInput')?.value || '').trim() || 'https://my.ublockdns.com/b6xylfcw';
    const proxyServerDns = (getById('proxyServerDnsInput')?.value || '').trim() || '1.1.1.1, 8.8.8.8';
    const bootstrapDns = (getById('bootstrapDnsInput')?.value || '').trim() || '1.1.1.1, 1.0.0.1';
    const directDns = (getById('directDnsInput')?.value || '').trim() || 'system';
    const customMtuVal = parseInt(getById('customMTU')?.value);

    const RESERVED_CLASH_NAMES = new Set(['DIRECT', 'REJECT', 'REJECT-DROP', 'PASS', 'COMPATIBLE', 'PROXY', 'AUTO']);
    const usedNames = new Set();
    const nameCountMap = {};
    let wgIndex = 0;
    let ovpnIndex = 0;
    const totalOvpnCount = rawProxies.filter(item => item.type === 'openvpn').length;
    const effectiveOvpnMode = (totalOvpnCount >= 2 && ovpnAuthMode === 'per-node') ? 'per-node' : 'all';

    const proxies = rawProxies.map((p, idx) => {
        let baseName = (detectCountryAndName(p.name, `${p.server}:${p.port}`) || 'Proxy').trim();
        if (RESERVED_CLASH_NAMES.has(baseName.toUpperCase())) {
            baseName = `${baseName} Node`;
        }

        // Collision-proof deduplication (handles pre-numbered names and case collisions)
        let candidate = baseName;
        if (usedNames.has(candidate.toLowerCase())) {
            let n = (nameCountMap[baseName] || 1) + 1;
            while (usedNames.has(`${baseName} ${n}`.toLowerCase())) {
                n++;
            }
            nameCountMap[baseName] = n;
            candidate = `${baseName} ${n}`;
        } else if (!nameCountMap[baseName]) {
            nameCountMap[baseName] = 1;
        }
        usedNames.add(candidate.toLowerCase());
        p.name = candidate;

        // Protocol-specific handling
        if (p.type === 'wireguard') {
            const key = getWgNodeKey(p, wgIndex);
            const useAmnezia = selectedFormat === 'clash'
                ? (wgClashGlobalMode === 'amnezia'
                    ? true
                    : (wgClashGlobalMode === 'custom' ? Boolean(wgNodeAmneziaMap[key]) : false))
                : true;
            if (useAmnezia) {
                p.amneziaOptions = getAmneziaOptions(p.originalCfg || { interface: { amneziaOptions: {} }, peers: [{}] });
            } else {
                p.amneziaOptions = {};
            }
            wgIndex++;
            p.mtu = (!isNaN(customMtuVal) && customMtuVal > 0) ? customMtuVal : (p.mtu || 1420);
        } else if (p.type === 'openvpn') {
            if (!isNaN(customMtuVal) && customMtuVal > 0) {
                p.mtu = customMtuVal;
            }
            const effAuth = getEffectiveOvpnAuth(p, ovpnIndex, effectiveOvpnMode);
            if (effAuth.source === 'custom' || effAuth.source === 'global') {
                p.username = effAuth.username;
                p.password = effAuth.password;
            }
            ovpnIndex++;
        }

        return p;
    });

    const missingOvpnAuth = proxies.some(p => p.type === 'openvpn' && !p.username && !(p.cert && p.key));
    if (selectedFormat === 'clash' && missingOvpnAuth) {
        showNotification('OpenVPN requires Username/Password (enter in OpenVPN Credentials card) or cert+key.', 'warning');
    }

    // Generate output based on selected format
    if (selectedFormat === 'clash') {
        if (typeof validateAllDnsInputsUI === 'function') {
            const dnsErr = validateAllDnsInputsUI();
            if (dnsErr) {
                showNotification(dnsErr.message, 'error');
                if (dnsErr.input && typeof dnsErr.input.focus === 'function') dnsErr.input.focus();
                return;
            }
        }
        const bypassValues = Array.from(document.querySelectorAll('#customBypassList .bypass-input')).map(i => i.value);
        generatedClashYaml = buildClashYaml({
            proxies,
            enableIran,
            enableAuto,
            dnsMode,
            mainDns,
            proxyServerDns,
            bootstrapDns,
            directDns,
            customBypass: bypassValues
        });

        // Tabs: Combined full YAML + individual node snippets
        buildTabsUI(
            proxies,
            (proxy, idx) => serializeProxyToClash(proxy),
            generatedClashYaml,
            {
                downloadAll: () => downloadFile(generatedClashYaml, 'clash_config.yaml', 'text/yaml;charset=utf-8'),
                downloadSingle: (proxy, content, idx) => downloadFile(content, `${sanitizeFileName(proxy.name)}.yaml`, 'text/yaml;charset=utf-8'),
                downloadText: '📥 Download YAML',
                format: 'clash'
            }
        );

        showNotification(`Successfully converted ${proxies.length} proxy node(s) to Clash Meta`, 'success');

    } else if (selectedFormat === 'wiresocket') {
        const wgProxies = proxies.filter(p => p.type === 'wireguard');
        if (wgProxies.length === 0) {
            showNotification('WireSock format only supports WireGuard/AmneziaWG configs. Switched to Clash (Mihomo Core).', 'warning');
            getById('clash').checked = true;
            updateFormatVisibility();
            convert();
            return;
        }

        const wiresockConfigs = wgProxies.map(p => buildSingleWiresockConf(p));
        const combined = wiresockConfigs.join('\n\n# -----------------------------------------\n\n');

        buildTabsUI(
            wgProxies,
            (proxy, idx) => buildSingleWiresockConf(proxy),
            combined,
            {
                downloadAll: () => downloadAllConfigs(wiresockConfigs, wgProxies, 'wiresock'),
                downloadSingle: (proxy, content, idx) => downloadFile(content, `${sanitizeFileName(proxy.name)}-wiresock.conf`, 'text/plain;charset=utf-8'),
                downloadText: '📥 Download All',
                format: 'wiresocket'
            }
        );

        showNotification(`Successfully converted ${wgProxies.length} config(s) to WireSock`, 'success');

    } else {
        // AmneziaWG / WG Tunnel
        const wgProxies = proxies.filter(p => p.type === 'wireguard');
        if (wgProxies.length === 0) {
            showNotification('AmneziaWG format only supports WireGuard/AmneziaWG configs. Switched to Clash (Mihomo Core).', 'warning');
            getById('clash').checked = true;
            updateFormatVisibility();
            convert();
            return;
        }

        const awgConfigs = wgProxies.map(p => buildSingleAwgConf(p));
        const combined = awgConfigs.join('\n\n# -----------------------------------------\n\n');

        buildTabsUI(
            wgProxies,
            (proxy, idx) => buildSingleAwgConf(proxy),
            combined,
            {
                downloadAll: () => downloadAllConfigs(awgConfigs, wgProxies, 'awg'),
                downloadSingle: (proxy, content, idx) => downloadFile(content, `${sanitizeFileName(proxy.name)}.conf`, 'text/plain;charset=utf-8'),
                downloadText: '📥 Download All',
                format: 'awg'
            }
        );

        showNotification(`Successfully converted ${wgProxies.length} config(s) to AmneziaWG`, 'success');
    }
}

// --- Tabs UI Builder (Exact fevid_ref design with UX enhancements) ---

function buildTabsUI(proxies, contentFn, combinedContent, opts) {
    const { downloadAll, downloadSingle, downloadText, format } = opts;

    const tabsContainer = getById('configTabsContainer');
    const tabsHeader = getById('configTabsHeader');
    const tabsBody = getById('configTabsBody');

    tabsContainer.classList.remove('hidden');
    tabsHeader.innerHTML = '';
    tabsBody.innerHTML = '';

    // If multiple proxies or Clash format, add an "All (Combined)" tab first
    if (proxies.length > 1 || format === 'clash') {
        const allTabBtn = document.createElement('button');
        allTabBtn.className = 'config-tab-btn active';
        allTabBtn.textContent = format === 'clash' ? '📄 All in One (Clash YAML)' : '📄 All Combined';
        allTabBtn.addEventListener('click', () => activateTab(-1));
        tabsHeader.appendChild(allTabBtn);

        const allPane = document.createElement('div');
        allPane.className = 'config-tab-pane active';
        allPane.dataset.idx = '-1';

        const allTa = document.createElement('textarea');
        allTa.value = combinedContent;
        allTa.spellcheck = false;
        allTa.readOnly = false;
        allPane.appendChild(allTa);

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'config-tab-pane-actions';

        const dlBtn = document.createElement('button');
        dlBtn.className = 'download-btn';
        dlBtn.innerHTML = `<span>${format === 'clash' ? '💾 Download YAML' : '💾 Download All'}</span>`;
        dlBtn.addEventListener('click', downloadAll);
        actionsDiv.appendChild(dlBtn);

        const cpBtn = document.createElement('button');
        cpBtn.className = 'download-btn';
        cpBtn.innerHTML = `<span>📋 Copy All</span>`;
        cpBtn.addEventListener('click', () => copyToClipboard(combinedContent));
        actionsDiv.appendChild(cpBtn);

        allPane.appendChild(actionsDiv);
        tabsBody.appendChild(allPane);
    }

    // Individual node tabs
    proxies.forEach((proxy, idx) => {
        const content = contentFn(proxy, idx);
        const shortName = proxy.name || `Config ${idx + 1}`;

        const isFirstActive = (proxies.length === 1 && format !== 'clash') && idx === 0;

        const tabBtn = document.createElement('button');
        tabBtn.className = `config-tab-btn${isFirstActive ? ' active' : ''}`;
        
        const labelSpan = document.createElement('span');
        labelSpan.textContent = shortName;
        tabBtn.appendChild(labelSpan);

        if (proxy.type) {
            const badge = document.createElement('span');
            badge.className = 'tab-type-badge';
            badge.textContent = proxy.type.toUpperCase();
            tabBtn.appendChild(badge);
        }

        tabBtn.title = proxy.name;
        tabBtn.addEventListener('click', () => activateTab(idx));
        tabsHeader.appendChild(tabBtn);

        const pane = document.createElement('div');
        pane.className = `config-tab-pane${isFirstActive ? ' active' : ''}`;
        pane.dataset.idx = String(idx);

        const ta = document.createElement('textarea');
        ta.value = content;
        ta.spellcheck = false;
        pane.appendChild(ta);

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'config-tab-pane-actions';

        const dlBtn = document.createElement('button');
        dlBtn.className = 'download-btn';
        dlBtn.innerHTML = `<span>💾 Download</span>`;
        dlBtn.addEventListener('click', () => downloadSingle(proxy, ta.value, idx));
        actionsDiv.appendChild(dlBtn);

        const cpBtn = document.createElement('button');
        cpBtn.className = 'download-btn';
        cpBtn.innerHTML = `<span>📋 Copy</span>`;
        cpBtn.addEventListener('click', () => copyToClipboard(ta.value));
        actionsDiv.appendChild(cpBtn);

        pane.appendChild(actionsDiv);
        tabsBody.appendChild(pane);
    });

    // Bulk action footer buttons
    const dlBtn = getById('downloadBtn');
    const cpBtn = getById('copyBtn');
    const zipBtn = getById('downloadZipBtn');
    const dlBtnText = getById('downloadBtnText');

    if (dlBtnText) dlBtnText.textContent = downloadText || 'Download';
    if (dlBtn) {
        dlBtn.style.display = 'flex';
        dlBtn.onclick = downloadAll;
    }
    if (cpBtn) {
        cpBtn.style.display = 'flex';
        cpBtn.onclick = () => copyToClipboard(combinedContent);
    }
    if (zipBtn) {
        zipBtn.style.display = proxies.length > 1 ? 'flex' : 'none';
        zipBtn.onclick = () => downloadZIP(proxies, contentFn, format);
    }
}

function activateTab(targetIdx) {
    const allBtns = document.querySelectorAll('.config-tab-btn');
    const allPanes = document.querySelectorAll('.config-tab-pane');

    allBtns.forEach(btn => btn.classList.remove('active'));
    allPanes.forEach(pane => pane.classList.remove('active'));

    const activePane = document.querySelector(`.config-tab-pane[data-idx="${targetIdx}"]`);
    if (activePane) activePane.classList.add('active');

    // Find matching button
    allBtns.forEach(btn => {
        if (targetIdx === -1 && btn.textContent.includes('All')) {
            btn.classList.add('active');
        } else if (activePane && btn.textContent.trim() === activePane.parentElement.querySelector(`.config-tab-pane[data-idx="${targetIdx}"]`)?.getAttribute('data-name')) {
            btn.classList.add('active');
        }
    });

    // Fallback highlight by order
    const btnsArray = Array.from(allBtns);
    const targetOrder = targetIdx === -1 ? 0 : (btnsArray.length > allPanes.length ? targetIdx + 1 : targetIdx);
    if (btnsArray[targetOrder]) btnsArray[targetOrder].classList.add('active');
}

// --- Custom Bypass Validation & Normalization ---

function isValidIpv4(ip) {
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    return parts.every(p => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

function isValidIpv6(ip) {
    if (!ip.includes(':') || /[^0-9a-fA-F:]/.test(ip)) return false;
    const doubleColonCount = (ip.match(/::/g) || []).length;
    if (doubleColonCount > 1) return false;
    const groups = ip.split(':').filter(g => g !== '');
    if (doubleColonCount === 0 && groups.length !== 8) return false;
    if (doubleColonCount === 1 && groups.length > 7) return false;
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
    if (!trimmed) return { empty: true };
    if (/[\s,]/.test(trimmed)) {
        return { error: 'Enter a single IP, CIDR, domain, or URL per box (no spaces/commas)' };
    }

    // 1. Full URL (http:// or https://) -> extract hostname
    if (/^https?:\/\//i.test(trimmed)) {
        try {
            const u = new URL(trimmed);
            const host = u.hostname.replace(/\.$/, '').toLowerCase();
            if (isValidIpv4(host)) {
                return { rule: `IP-CIDR,${host}/32,DIRECT,no-resolve`, badge: 'IPv4', fakeIpFilter: null };
            }
            if (isValidHostname(host)) {
                return { rule: `DOMAIN-SUFFIX,${host},DIRECT`, badge: 'URL→Domain', fakeIpFilter: `+.${host}` };
            }
            return { error: 'URL does not contain a valid hostname or IP' };
        } catch (e) {
            return { error: 'Invalid URL format' };
        }
    }

    // 2. IPv4 or IPv4 CIDR
    if (/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(trimmed)) {
        const [ip, maskStr] = trimmed.split('/');
        if (!isValidIpv4(ip)) return { error: 'Invalid IPv4 address (octets must be 0-255)' };
        if (maskStr !== undefined) {
            const mask = Number(maskStr);
            if (!Number.isInteger(mask) || mask < 0 || mask > 32) {
                return { error: 'Invalid IPv4 CIDR mask (must be 0-32)' };
            }
            return { rule: `IP-CIDR,${ip}/${mask},DIRECT,no-resolve`, badge: 'CIDR', fakeIpFilter: null };
        }
        return { rule: `IP-CIDR,${ip}/32,DIRECT,no-resolve`, badge: 'IPv4', fakeIpFilter: null };
    }

    // 3. IPv6 or IPv6 CIDR
    if (trimmed.includes(':')) {
        const [ip, maskStr] = trimmed.split('/');
        if (!isValidIpv6(ip)) return { error: 'Invalid IPv6 address' };
        if (maskStr !== undefined) {
            if (!/^\d{1,3}$/.test(maskStr) || Number(maskStr) < 0 || Number(maskStr) > 128) {
                return { error: 'Invalid IPv6 CIDR mask (must be 0-128)' };
            }
            return { rule: `IP-CIDR6,${ip}/${maskStr},DIRECT,no-resolve`, badge: 'IPv6', fakeIpFilter: null };
        }
        return { rule: `IP-CIDR6,${ip}/128,DIRECT,no-resolve`, badge: 'IPv6', fakeIpFilter: null };
    }

    // 4. Exact Domain (=example.com)
    if (trimmed.startsWith('=')) {
        const host = trimmed.slice(1).replace(/\.$/, '').toLowerCase();
        if (!isValidHostname(host)) return { error: 'Invalid domain after "="' };
        return { rule: `DOMAIN,${host},DIRECT`, badge: 'Exact', fakeIpFilter: host };
    }

    // 5. Wildcard Domain (*.example.com or ?.example.com)
    if (trimmed.includes('*') || trimmed.includes('?')) {
        const wc = trimmed.replace(/\.$/, '').toLowerCase();
        if (!wc.includes('.') || /[^a-z0-9.*?_-]/.test(wc)) {
            return { error: 'Invalid wildcard domain pattern' };
        }
        return { rule: `DOMAIN-WILDCARD,${wc},DIRECT`, badge: 'Wildcard', fakeIpFilter: wc };
    }

    // 6. Standard Domain / Suffix (example.com or +.example.com)
    const cleanHost = trimmed.replace(/^\+\./, '').replace(/\.$/, '').toLowerCase();
    if (isValidHostname(cleanHost)) {
        return { rule: `DOMAIN-SUFFIX,${cleanHost},DIRECT`, badge: 'Domain', fakeIpFilter: `+.${cleanHost}` };
    }

    return { error: 'Invalid IP, CIDR, domain, or URL' };
}

function validateDnsField(fieldType, rawValue, { dnsMode = 'redir-host-proxy' } = {}) {
    const entries = String(rawValue || '').split(/[,\n]+/).map(s => s.trim()).filter(Boolean);

    const isValidIpv4 = (str) => {
        const parts = str.split('.');
        if (parts.length !== 4) return false;
        return parts.every(p => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
    };

    const isFakeIpRange = (ip) => {
        if (!isValidIpv4(ip)) return false;
        const [a, b] = ip.split('.').map(Number);
        return a === 198 && (b === 18 || b === 19);
    };

    const isValidIpOrPort = (str) => {
        if (isValidIpv4(str)) return { ok: true, ip: str };
        const v4Port = str.match(/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/);
        if (v4Port && isValidIpv4(v4Port[1])) {
            const port = Number(v4Port[2]);
            if (port >= 1 && port <= 65535) return { ok: true, ip: v4Port[1] };
        }
        if (/^\[[0-9a-fA-F:]+\](?::\d{1,5})?$/.test(str) || (/^[0-9a-fA-F:]+$/.test(str) && str.includes(':'))) {
            return { ok: true, ip: str.replace(/^\[|\](?::\d+)?$/g, '') };
        }
        return { ok: false };
    };

    const parseDnsUrl = (entry) => {
        const core = entry.split('#')[0].trim();
        const protoMatch = core.match(/^(https?|tls|quic|udp|tcp|dhcp|rcode):\/\/(.+)$/i);
        if (!protoMatch) return null;
        const proto = protoMatch[1].toLowerCase();
        if (proto === 'dhcp' || proto === 'rcode') {
            return { proto, host: protoMatch[2], isIp: false };
        }
        try {
            const u = new URL(core);
            const host = u.hostname.replace(/^\[|\]$/g, '');
            const isIp = isValidIpv4(host) || (host.includes(':') && /^[0-9a-fA-F:]+$/.test(host));
            return { proto, host, isIp };
        } catch (e) {
            return null;
        }
    };

    const SAFE_BOOTSTRAP = '1.1.1.1, 1.0.0.1';

    if (fieldType === 'bootstrap') {
        if (!entries.length) {
            return { status: 'error', message: 'Bootstrap Nameserver cannot be empty.', quickFix: SAFE_BOOTSTRAP };
        }
        for (const entry of entries) {
            if (entry.includes('#')) {
                return { status: 'error', message: 'Bootstrap Nameserver cannot contain #PROXY or tags.', quickFix: SAFE_BOOTSTRAP };
            }
            if (/^(system|dhcp:\/\/system)$/i.test(entry)) {
                return { status: 'error', message: 'default-nameserver cannot be "system" — Mihomo requires an IP or IP-based DoH/DoT.', quickFix: SAFE_BOOTSTRAP };
            }
            const parsedUrl = parseDnsUrl(entry);
            if (parsedUrl) {
                if (parsedUrl.proto === 'dhcp' || parsedUrl.proto === 'rcode' || !parsedUrl.isIp) {
                    return { status: 'error', message: 'Bootstrap Nameserver cannot use a domain name (causes circular DNS lockup). Use an IP or IP-based DoH/DoT.', quickFix: SAFE_BOOTSTRAP };
                }
                if (isFakeIpRange(parsedUrl.host)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: SAFE_BOOTSTRAP };
                }
                continue;
            }
            const ipRes = isValidIpOrPort(entry);
            if (ipRes.ok) {
                if (isFakeIpRange(ipRes.ip)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: SAFE_BOOTSTRAP };
                }
                continue;
            }
            return { status: 'error', message: `Invalid Bootstrap entry "${entry}". Use an IP (1.1.1.1) or IP-based DoH/DoT.`, quickFix: SAFE_BOOTSTRAP };
        }
        return { status: 'valid', message: '' };
    }

    if (fieldType === 'proxyServer') {
        if (!entries.length) return { status: 'valid', message: '' };
        for (const entry of entries) {
            if (/#proxy\b/i.test(entry)) {
                return { status: 'error', message: 'Proxy Server DNS must not contain #PROXY (causes chicken-and-egg lockup).', quickFix: '1.1.1.1, 8.8.8.8' };
            }
            if (/^(system|dhcp:\/\/system)$/i.test(entry)) {
                return { status: 'error', message: 'proxy-server-nameserver cannot be "system" — causes DNS fallback to system/leak in Clash.', quickFix: '1.1.1.1, 8.8.8.8' };
            }
            const parsedUrl = parseDnsUrl(entry);
            if (parsedUrl) {
                if (parsedUrl.isIp && isFakeIpRange(parsedUrl.host)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: '1.1.1.1, 8.8.8.8' };
                }
                continue;
            }
            const ipRes = isValidIpOrPort(entry);
            if (ipRes.ok) {
                if (isFakeIpRange(ipRes.ip)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: '1.1.1.1, 8.8.8.8' };
                }
                continue;
            }
            return { status: 'error', message: `Invalid Proxy Server DNS "${entry}". Use an IP (1.1.1.1, 8.8.8.8) or DoH/DoT URL.`, quickFix: '1.1.1.1, 8.8.8.8' };
        }
        return { status: 'valid', message: '' };
    }

    if (fieldType === 'direct') {
        if (!entries.length) return { status: 'valid', message: '' };
        for (const entry of entries) {
            if (/#proxy\b/i.test(entry)) {
                return { status: 'error', message: 'Direct DNS is for DIRECT traffic and must not contain #PROXY.', quickFix: 'system' };
            }
            if (/^system$/i.test(entry)) continue;
            const parsedUrl = parseDnsUrl(entry);
            if (parsedUrl) {
                if (parsedUrl.isIp && isFakeIpRange(parsedUrl.host)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'system' };
                }
                continue;
            }
            const ipRes = isValidIpOrPort(entry);
            if (ipRes.ok) {
                if (isFakeIpRange(ipRes.ip)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'system' };
                }
                continue;
            }
            return { status: 'error', message: `Invalid Direct DNS "${entry}". Use "system", an IP, or a DoH/DoT URL.`, quickFix: 'system' };
        }
        return { status: 'valid', message: '' };
    }

    if (fieldType === 'main') {
        if (!entries.length) {
            return { status: 'error', message: 'DNS Server URL / IP cannot be empty.', quickFix: 'https://my.ublockdns.com/b6xylfcw' };
        }
        for (const entry of entries) {
            if (/^wg$/i.test(entry)) continue;
            if (/^system$/i.test(entry)) {
                if (dnsMode === 'redir-host-proxy') {
                    return { status: 'error', message: '"system" cannot be used with #PROXY mode. Enter a DoH/DoT/IP or switch DNS Resolution Mode.', quickFix: 'https://1.1.1.1/dns-query' };
                }
                continue;
            }
            const parsedUrl = parseDnsUrl(entry);
            if (parsedUrl) {
                if (parsedUrl.isIp && isFakeIpRange(parsedUrl.host)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'https://1.1.1.1/dns-query' };
                }
                continue;
            }
            const ipRes = isValidIpOrPort(entry);
            if (ipRes.ok) {
                if (isFakeIpRange(ipRes.ip)) {
                    return { status: 'error', message: '198.18.x.x conflicts with Clash Fake-IP range.', quickFix: 'https://1.1.1.1/dns-query' };
                }
                continue;
            }
            const fixSuggestion = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(entry) ? `https://${entry}` : 'https://my.ublockdns.com/b6xylfcw';
            return { status: 'error', message: `Invalid DNS "${entry}". Include protocol (https://, tls://, quic://) or valid IP.`, quickFix: fixSuggestion };
        }
        return { status: 'valid', message: '' };
    }

    return { status: 'valid', message: '' };
}

function collectCustomBypass(rawItems) {
    const rules = [];
    const fakeIpFilters = [];
    const seenRules = new Set();
    const seenFilters = new Set();
    if (!Array.isArray(rawItems)) return { rules, fakeIpFilters };

    for (const item of rawItems) {
        const res = parseBypassEntry(item);
        if (res && res.rule && !seenRules.has(res.rule)) {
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

// --- Format Builders ---

function buildClashYaml({ proxies, enableIran, enableAuto, dnsMode, mainDns, proxyServerDns, bootstrapDns, directDns, customBypass }) {
    const mode = dnsMode || 'redir-host-proxy';
    const { rules: customBypassRules, fakeIpFilters: customFakeIpFilters } = collectCustomBypass(customBypass);

    // Proxy Server DNS (for resolving proxy server hostnames)
    const proxyServerList = (proxyServerDns || '1.1.1.1, 8.8.8.8')
        .split(/[,\n]+/)
        .map(d => d.trim())
        .filter(Boolean)
        .map(d => `    - ${d}`)
        .join('\n');

    // Bootstrap DNS (for resolving DoH hostnames)
    const bootstrapList = (bootstrapDns || '1.1.1.1, 1.0.0.1')
        .split(/[,\n]+/)
        .map(d => d.trim())
        .filter(Boolean)
        .map(d => `    - ${d}`)
        .join('\n');

    // Direct DNS (domestic Iran & LAN)
    const directDnsFormatted = (directDns || 'system')
        .split(/[,\n]+/)
        .map(d => d.trim())
        .filter(Boolean)
        .map(d => `    - ${d}`)
        .join('\n');

    // Main DNS formatting
    let mainDnsList = [];
    if ((mainDns || '').toLowerCase() === 'wg') {
        const wgWithDns = proxies.find(p => p.type === 'wireguard' && p.originalCfg?.interface?.dns);
        if (wgWithDns) {
            mainDnsList = wgWithDns.originalCfg.interface.dns
                .split(/[,\n]+/)
                .map(d => d.trim())
                .filter(Boolean);
        } else {
            mainDnsList = ['198.18.0.1', '198.18.0.2'];
        }
    } else {
        mainDnsList = (mainDns || 'https://my.ublockdns.com/b6xylfcw')
            .split(/[,\n]+/)
            .map(d => d.trim())
            .filter(Boolean);
    }

    let mainDnsFormatted = '';
    if (mode === 'redir-host-proxy') {
        // Tag with #PROXY so queries route through the proxy tunnel
        mainDnsFormatted = mainDnsList
            .map(d => {
                if (d.includes('#')) return `    - '${d}'`;
                return `    - '${d}#PROXY'`;
            })
            .join('\n');
    } else {
        mainDnsFormatted = mainDnsList
            .map(d => `    - ${d}`)
            .join('\n');
    }

    const proxiesYaml = proxies.map(p => serializeProxyToClash(p)).join('\n\n');

    const proxyListNames = proxies.map(p => `      - "${p.name}"`).join('\n');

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

        const customBypassBlock = customBypassRules.length
            ? '\n' + customBypassRules.map(r => `  - ${r}`).join('\n')
            : '';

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
        const customBypassBlock = customBypassRules.length
            ? '\n' + customBypassRules.map(r => `  - ${r}`).join('\n')
            : '';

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

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
${bootstrapList}

  # Upstream encrypted DNS queries
  nameserver:
${mainDnsFormatted}

  # Proxy server domain resolution (avoids chicken-and-egg lockups)
  proxy-server-nameserver:
${proxyServerList}

  # Direct traffic uses local device DNS
  direct-nameserver:
${directDnsFormatted}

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
    - 'speedtest.net'${customFakeIpFilters.length ? '\n' + customFakeIpFilters.map(f => `    - '${f}'`).join('\n') : ''}`;
    } else if (mode === 'redir-host-proxy') {
        dnsBlock = `dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: redir-host

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
${bootstrapList}

  # All international DNS queries routed through the PROXY tunnel
  nameserver:
${mainDnsFormatted}

  # Proxy server domain resolution (avoids chicken-and-egg lockups)
  proxy-server-nameserver:
${proxyServerList}

  # Direct traffic uses local device DNS
  direct-nameserver:
${directDnsFormatted}

  # Split-DNS: Ensure Iranian domestic domains resolve via direct DNS
  nameserver-policy:
    '+.ir':
      - system`;
    } else {
        dnsBlock = `dns:
  enable: true
  respect-rules: true
  ipv6: false
  prefer-h3: false
  enhanced-mode: redir-host

  # Bootstrap: resolve DoH hostnames using system IP DNS
  default-nameserver:
${bootstrapList}

  # Upstream encrypted DNS queries
  nameserver:
${mainDnsFormatted}

  # Proxy server domain resolution
  proxy-server-nameserver:
${proxyServerList}

  # Direct traffic uses local device DNS
  direct-nameserver:
${directDnsFormatted}

  # Split-DNS: Ensure Iranian domestic domains resolve via direct DNS
  nameserver-policy:
    '+.ir':
      - system`;
    }

    return `# Universal Clash / Mihomo Configuration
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

${ruleProvidersYaml ? ruleProvidersYaml + '\n\n' : ''}${rulesYaml}
`;
}

function buildSingleClashNodeSnippet(p) {
    return serializeProxyToClash(p).trimStart();
}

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

function parseWgIpv4List(raw) {
    if (!raw) return '';
    const ipv4Re = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
    const valid = raw.split(/[,\s]+/).map(s => s.trim()).filter(s => ipv4Re.test(s));
    return valid.join(', ');
}

function resolveWgIpv4Dns(proxy) {
    const preset = getById('wgDnsPreset')?.value || 'original';
    const customInput = getById('wgDnsInput')?.value || '';
    if (preset !== 'original') {
        const parsed = parseWgIpv4List(customInput);
        if (parsed) return parsed;
    }
    if (proxy.originalCfg && proxy.originalCfg.interface && proxy.originalCfg.interface.dns) {
        const origParsed = parseWgIpv4List(proxy.originalCfg.interface.dns);
        if (origParsed) return origParsed;
        return proxy.originalCfg.interface.dns;
    }
    return '1.1.1.1, 1.0.0.1';
}

function buildSingleAwgConf(proxy) {
    let conf = `# ${proxy.name}\n`;
    conf += `[Interface]\n`;
    conf += `PrivateKey = ${proxy.privateKey}\n`;
    conf += `Address = ${proxy.rawAddress || (proxy.ip + '/32')}\n`;
    conf += `DNS = ${resolveWgIpv4Dns(proxy)}\n`;
    conf += `MTU = ${proxy.mtu}\n`;

    if (proxy.amneziaOptions) {
        for (const [k, v] of Object.entries(proxy.amneziaOptions)) {
            if (v === undefined || v === '') continue;
            const displayKey = AWG_PARAM_DISPLAY[k.toLowerCase()] || (k.charAt(0).toUpperCase() + k.slice(1));
            conf += `${displayKey} = ${v}\n`;
        }
    }

    conf += `\n[Peer]\n`;
    conf += `PublicKey = ${proxy.publicKey}\n`;
    if (proxy.presharedKey) conf += `PresharedKey = ${proxy.presharedKey}\n`;
    conf += `AllowedIPs = ${proxy.allowedIps.join(', ')}\n`;
    conf += `Endpoint = ${proxy.server.includes(':') ? `[${proxy.server}]` : proxy.server}:${proxy.port}\n`;
    if (proxy.persistentKeepalive) conf += `PersistentKeepalive = ${proxy.persistentKeepalive}\n`;

    return conf;
}

function buildSingleWiresockConf(proxy) {
    let conf = `# ${proxy.name}\n`;
    conf += `[Interface]\n`;
    conf += `PrivateKey = ${proxy.privateKey}\n`;
    conf += `Address = ${proxy.rawAddress || (proxy.ip + '/32')}\n`;
    conf += `DNS = ${resolveWgIpv4Dns(proxy)}\n`;
    conf += `MTU = ${proxy.mtu}\n`;
    conf += `Jc = 3\nJmin = 1\nJmax = 3\n`;

    conf += `\n[Peer]\n`;
    conf += `PublicKey = ${proxy.publicKey}\n`;
    if (proxy.presharedKey) conf += `PresharedKey = ${proxy.presharedKey}\n`;
    conf += `AllowedIPs = ${proxy.allowedIps.join(', ')}\n`;
    conf += `Endpoint = ${proxy.server.includes(':') ? `[${proxy.server}]` : proxy.server}:${proxy.port}\n`;
    if (proxy.persistentKeepalive) conf += `PersistentKeepalive = ${proxy.persistentKeepalive}\n`;

    return conf;
}

// --- Download & Copy Utilities ---

function sanitizeFileName(name) {
    return (name || 'config').replace(/[^a-zA-Z0-9_\-\.]/g, '_');
}

function copyToClipboard(text) {
    if (!text) {
        showNotification('Nothing to copy', 'error');
        return;
    }
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Copied to clipboard! 📋', 'success');
    }).catch(() => {
        showNotification('Failed to copy to clipboard', 'error');
    });
}

function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 150);
    showNotification(`Downloaded ${fileName}`, 'success');
}

function downloadAllConfigs(configList, proxies, format) {
    if (configList.length === 1) {
        const ext = format === 'clash' ? 'yaml' : 'conf';
        downloadFile(configList[0], `${sanitizeFileName(proxies[0].name)}.${ext}`, 'text/plain;charset=utf-8');
    } else {
        downloadZIP(proxies, (p, idx) => configList[idx], format);
    }
}

async function downloadZIP(proxies, contentFn, format) {
    if (typeof JSZip === 'undefined') {
        showNotification('JSZip library not loaded', 'error');
        return;
    }
    if (!proxies.length) return;

    const zip = new JSZip();
    const ext = format === 'clash' ? 'yaml' : 'conf';
    const usedZipNames = new Set();

    proxies.forEach((proxy, idx) => {
        try {
            const content = contentFn(proxy, idx);
            let base = sanitizeFileName(proxy.name).replace(/^_+|_+$/g, '') || `config_${idx + 1}`;
            let candidate = `${base}.${ext}`;
            let n = 2;
            while (usedZipNames.has(candidate.toLowerCase())) {
                candidate = `${base}_${n}.${ext}`;
                n++;
            }
            usedZipNames.add(candidate.toLowerCase());
            zip.file(candidate, content);
        } catch (err) {
            console.error('ZIP add error:', err);
        }
    });

    try {
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `configs-${format}.zip`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 150);
        showNotification(`Downloaded ${proxies.length} configs as ZIP archive 📦`, 'success');
    } catch (err) {
        showNotification('Failed to create ZIP: ' + err.message, 'error');
    }
}

// Floating Notification matching fevid_ref design
function showNotification(message, type = 'success') {
    document.querySelectorAll('.notification').forEach(el => el.remove());

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '0.85rem 1.4rem',
        borderRadius: '0.75rem',
        color: 'white',
        fontWeight: '600',
        fontSize: '0.9rem',
        zIndex: '10000',
        opacity: '0',
        transform: 'translateX(100%)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 8px 32px rgba(31,38,135,0.37)'
    });

    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.9), rgba(5, 150, 105, 0.9))';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9))';
    } else {
        notification.style.background = 'linear-gradient(135deg, rgba(99, 102, 241, 0.9), rgba(79, 70, 229, 0.9))';
    }

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 20);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 350);
    }, 3200);
}

// Module export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        parseWireGuardConfigs,
        parseOpenVpnConfigs,
        parseVlessLink,
        parseVmessLink,
        parseTrojanLink,
        parseShadowsocksLink,
        parseHysteria2Link,
        parseTuicLink,
        parseWireguardLink,
        parseMasqueLink,
        parseSocksLink,
        parseAnyTlsLink,
        parseUniversalConfigs,
        serializeProxyToClash,
        detectCountryAndName,
        buildClashYaml,
        buildSingleAwgConf,
        getAmneziaOptions,
        parseBypassEntry,
        collectCustomBypass,
        validateDnsField,
        DEFAULT_I1,
        SAMPLE_UNIVERSAL_CONFIG
    };
}
