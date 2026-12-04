# 07. UI/UX Design System & Theme Engine

This document details the frontend architecture, typography, color theory, and responsive grid layouts implemented across `index.html` and `styles.css`.

---

## 🎨 1. The Electric Cyan (`#53EAFD`) Design Language

The visual identity is built around a futuristic, cyberpunk-inspired **Electric Cyan / Aqua** theme (`#53EAFD`), providing high vibrancy against a deep slate canvas.

```mermaid
flowchart LR
    subgraph Color Palette
        P["--primary: #53EAFD<br>(Electric Cyan)"]
        PD["--primary-dark: #00cfeb<br>(Vibrant Aqua)"]
        PL["--primary-light: rgba(83, 234, 253, 0.12)<br>(Subtle Glass Tint)"]
        S["--secondary: #38bdf8<br>(Sky Blue Accent)"]
        BG["--background: #090e15<br>(Deep Slate Black)"]
    end
```

### 1.1 Contrast & Accessibility (WCAG Compliance)
A critical challenge with neon colors like `#53EAFD` is text contrast. Standard white text (`#FFFFFF`) on `#53EAFD` fails WCAG AA standards due to low contrast ratio (~1.4:1).
To solve this:
- In **Dark Mode**, all primary buttons (`#convertBtn`) use deep obsidian text (`#061119` / `#051017`) on `#53EAFD`, achieving an exceptional **12.6:1 contrast ratio (WCAG AAA)**.
- Form inputs feature clear labels with distinct uppercase tracking (`0.04em`), ensuring scannability.

---

## 🔤 2. Typography Architecture (`Josefin Sans`)

The design system exclusively adopts **Josefin Sans**, a distinctive geometric, Bauhaus-inspired sans-serif font:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:ital,wght@0,100..700;1,100..700&display=swap" rel="stylesheet">
```

```css
body {
    font-family: "Josefin Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    line-height: 1.5;
}

/* Monospace overrides for code blocks and raw configurations */
.jc,
.param-input,
.i1-textarea,
.textarea1 {
    font-family: 'Courier New', Courier, monospace;
}
```

---

## 📐 3. Two-Column Asymmetrical Grid Layout

To eliminate vertical scrolling while tuning settings, the interface utilizes a two-column responsive grid:

```mermaid
flowchart TD
    subgraph Desktop View (Screen Width >= 992px)
        direction LR
        LeftCol["Left Container (1.25fr)<br>• File Dropzone<br>• Conf Input Textarea<br>• Action Buttons (Convert/Sample/Clear)<br>• Tabbed Converted Output Panes"]
        RightCol["Right Container (1fr)<br>• Output Format Radios (Clash/AWG/Wiresock)<br>• Clash & Security Settings<br>• Multi-Tier DNS Card<br>• DPI Circumvention & Junk Packets<br>• Amnezia 1.5 I1 Payload Card<br>• MTU Override Card"]
    end
```

```css
.container-columns {
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    gap: 1.75rem;
    align-items: start;
    width: 100%;
}

@media (max-width: 991px) {
    .container-columns {
        grid-template-columns: 1fr;
    }
}
```

---

## 🎛 4. Equalized Action Button Grid (`.action-btns`)

The primary interaction bar contains three actions:
1. **⚡ Convert:** Triggers parsing, geo-detection, obfuscation, and serialization.
2. **Load Sample:** Loads an authentic Privado VPN test configuration with obfuscation tags.
3. **Clear:** Resets the input buffer and cleans active tab states.

To ensure visual harmony, a 3-column symmetric grid is enforced:

```css
.action-btns {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 0.75rem !important;
    margin-bottom: 1.25rem !important;
    align-items: stretch !important;
    width: 100% !important;
}

.action-btns .convert-btn {
    width: 100% !important;
    height: 44px !important;
    margin: 0 !important;
    padding: 0 0.5rem !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    font-family: inherit !important;
    font-size: 0.85rem !important;
    font-weight: 600 !important;
    border-radius: var(--radius-sm) !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    transition: all 0.2s ease !important;
}
```

---

## 🌓 5. Dual-Theme Engine (Dark & Light Modes)

Theme switching is handled using CSS Custom Properties attached to `data-theme` on the root `<html>` and `<body>` nodes. The state is synchronized with `localStorage`:

```javascript
function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}
```

### Color Variables Comparison
| Variable | Dark Mode (`[data-theme="dark"]`) | Light Mode (`[data-theme="light"]`) | Purpose |
| :--- | :---: | :---: | :--- |
| `--primary` | `#53EAFD` (Electric Cyan) | `#0284c7` (Deep Sky Blue) | Primary accents, buttons, active states. |
| `--background` | `#090e15` (Obsidian Navy) | `#f4f8fa` (Cool Soft White) | Viewport background color. |
| `--surface` | `#101722` (Card Dark) | `#ffffff` (Pure White) | Container surfaces and drop zones. |
| `--surface-2` | `#16202f` (Input Dark) | `#eaf3f7` (Soft Tint) | Form fields, textareas, inputs. |
| `--text` | `#f0f6fc` (Bright Crisp Text) | `#0f172a` (Slate Black Text) | Primary body typography. |
| `--border` | `rgba(83, 234, 253, 0.14)` | `rgba(2, 132, 199, 0.16)` | Card outlines and section dividers. |

---

## 📂 6. Native Drag-and-Drop Interaction

The `#fileUploadLabel` and `#confInput` elements act as active drop targets:
```javascript
['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
    }, false);
});

dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files && files.length) {
        handleFiles(files);
    }
});
```
Visual feedback is provided via dashed border animations and ambient cyan glow upon drag hover.

---

## 💬 7. Non-Destructive Ingestion Modal (`appendModal`)

To protect users against accidental data loss when adding configurations into an already-populated editor, a dedicated modal dialog is triggered:

```html
<div class="modal-actions">
    <button type="button" id="modalCancelBtn" class="modal-btn modal-btn-secondary">Cancel</button>
    <button type="button" id="modalReplaceBtn" class="modal-btn modal-btn-danger">🔄 Replace All</button>
    <button type="button" id="modalAppendBtn" class="modal-btn modal-btn-primary">➕ Append</button>
</div>
```

### Layout & Polish Rules
- **Non-Wrapping Single Row:** `.modal-actions` enforces `flex-wrap: nowrap;` and buttons feature `white-space: nowrap;` with `flex-shrink: 0;` to guarantee labels never break into multi-line fragments.
- **Natural Spatial Separation:** `#modalCancelBtn` utilizes `margin-right: auto;` to anchor to the far left, while destructive (`Replace All`) and constructive (`Append`) actions remain grouped on the right.
- **Adaptive Width:** `.modal-box` maintains `max-width: 490px;` with mobile padding reductions under the `480px` breakpoint.
