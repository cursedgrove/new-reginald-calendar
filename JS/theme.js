/*
 * JS/theme.js
 * Color themes, seasonal decorations and the Theme button.
 * Load it in <head> WITHOUT defer so the colors are set before the page shows.
 */
(() => {
    'use strict';

    const KEY_THEME = 'reginald.theme';
    const KEY_ACCENT = 'reginald.accent';
    const KEY_DECOR = 'reginald.decor';

    /* ---------- the themes (same colors as the old Reginald) ---------- */
    const THEMES = {
        iyt: {
            name: 'IYT', dark: false,
            v: { topbar: '#242667', 'topbar-text': '#ffffff', base: '#ffffff', crust: '#e6e6ee', s0: '#ececf2', s1: '#cfcfdc', text: '#1b1b2e', sub: '#535369', accent: '#242667', 'on-accent': '#ffffff', 'today-bg': '#fff1da' },
        },
        classic: {
            name: 'Classic', dark: false,
            v: { topbar: '#2f4a68', 'topbar-text': '#ffffff', base: '#ffffff', crust: '#e3e3e3', s0: '#e8e8e8', s1: '#c6c6c6', text: '#1f1f1f', sub: '#555555', accent: '#2f4a68', 'on-accent': '#ffffff', 'today-bg': '#fff6cc' },
        },
        mocha: {
            name: 'Mocha', dark: true,
            v: { topbar: '#181825', 'topbar-text': '#cdd6f4', base: '#1e1e2e', crust: '#11111b', s0: '#313244', s1: '#45475a', text: '#cdd6f4', sub: '#a6adc8', accent: '#89b4fa', 'on-accent': '#1e1e2e', 'today-bg': '#313244' },
        },
        latte: {
            name: 'Latte', dark: false,
            v: { topbar: '#e6e9ef', 'topbar-text': '#4c4f69', base: '#eff1f5', crust: '#dce0e8', s0: '#ccd0da', s1: '#bcc0cc', text: '#4c4f69', sub: '#6c6f85', accent: '#1e66f5', 'on-accent': '#ffffff', 'today-bg': '#dbe6fd' },
        },
        christmas: {
            name: 'Christmas', dark: false, season: true,
            v: { topbar: '#1d4a2c', 'topbar-text': '#ffffff', base: '#fffdf8', crust: '#ebe3d2', s0: '#ece4d4', s1: '#d6cbb5', text: '#2b2118', sub: '#5c5044', accent: '#c0392b', 'on-accent': '#ffffff', 'today-bg': '#fde8e4' },
        },
        winter: {
            name: 'Winter', dark: false, season: true,
            v: { topbar: '#24496f', 'topbar-text': '#ffffff', base: '#f9fcff', crust: '#dfe8f2', s0: '#e2eaf3', s1: '#c7d4e3', text: '#1c2733', sub: '#4b5a6b', accent: '#2f6fae', 'on-accent': '#ffffff', 'today-bg': '#e3f0fc' },
        },
        spring: {
            name: 'Spring', dark: false, season: true,
            v: { topbar: '#5a9e6f', 'topbar-text': '#ffffff', base: '#fbfff9', crust: '#e3efdf', s0: '#e5efe1', s1: '#cddfc7', text: '#24301f', sub: '#55654f', accent: '#d64f7a', 'on-accent': '#ffffff', 'today-bg': '#fde6ef' },
        },
        summer: {
            name: 'Summer', dark: false, season: true,
            v: { topbar: '#0e7ea8', 'topbar-text': '#ffffff', base: '#fffdf6', crust: '#f6e9c9', s0: '#f3e8cd', s1: '#e3d3ac', text: '#1f2a33', sub: '#4d5a63', accent: '#0f86b3', 'on-accent': '#ffffff', 'today-bg': '#fff1c9' },
        },
        fall: {
            name: 'Fall', dark: false, season: true,
            v: { topbar: '#6e3418', 'topbar-text': '#fff3e0', base: '#fffaf3', crust: '#eedcc4', s0: '#efe2cf', s1: '#dcc8aa', text: '#2e2117', sub: '#5f4a38', accent: '#b5541c', 'on-accent': '#ffffff', 'today-bg': '#fde6cc' },
        },
        halloween: {
            name: 'Halloween', dark: true, season: true,
            v: { topbar: '#2a1832', 'topbar-text': '#ffd9b0', base: '#1c1622', crust: '#100c14', s0: '#2c2333', s1: '#3b2f44', text: '#f3e9dc', sub: '#c9b8a6', accent: '#ff8a1f', 'on-accent': '#1c1622', 'today-bg': '#3a2416' },
        },
        japan: {
            name: 'Japanese Horror', dark: true, season: true, priv: true,
            v: { topbar: '#060808', 'topbar-text': '#b7c0b8', base: '#0f1213', crust: '#060708', s0: '#1a1f20', s1: '#272d2e', text: '#cdd3cb', sub: '#8d978f', accent: '#8f1515', 'on-accent': '#ece5da', 'today-bg': '#1f0c0d' },
        },
    };

    const LIST = ['iyt', 'classic', 'mocha', 'latte', 'seasonal', 'christmas', 'winter', 'spring', 'summer', 'fall', 'halloween', 'japan'];

    const ACCENTS = [
        ['', 'Theme color'],
        ['#1e66f5', 'Blue'],
        ['#1f4e79', 'Navy'],
        ['#179299', 'Teal'],
        ['#40a02b', 'Green'],
        ['#8839ef', 'Purple'],
        ['#ea76cb', 'Pink'],
        ['#fe640b', 'Orange'],
        ['#d20f39', 'Red'],
        ['#df8e1d', 'Gold'],
        ['#5c5f77', 'Gray'],
    ];

    /* ---------- saved choices (this computer only) ---------- */
    const get = (k, d) => {
        try { return localStorage.getItem(k) || d; } catch { return d; }
    };
    const set = (k, v) => {
        try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage blocked */ }
    };

    // Japanese Horror is only offered when Abel is signed in
    const privOK = () => String(get('name', '')).trim().toLowerCase().split(/\s+/)[0] === 'abel';

    // Winter Jan–Feb, spring Mar–May, summer Jun–Aug, fall Sep & Nov,
    // Halloween in October, Christmas in December (through Jan 6)
    function seasonFor(d = new Date()) {
        const m = d.getMonth() + 1, day = d.getDate();
        if (m === 12 || (m === 1 && day <= 6)) return 'christmas';
        if (m <= 2) return 'winter';
        if (m <= 5) return 'spring';
        if (m <= 8) return 'summer';
        if (m === 10 || (m === 11 && day === 1)) return 'halloween';
        return 'fall';
    }

    function currentKey() {
        const chosen = get(KEY_THEME, 'classic');
        if (chosen === 'seasonal') return seasonFor();
        if (!THEMES[chosen] || (THEMES[chosen].priv && !privOK())) return 'classic';
        return chosen;
    }

    // Is a color light enough that it needs dark text on it?
    const isLight = (hex) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
        return (r * 299 + g * 587 + b * 114) / 1000 > 160;
    };

    /* ---------- apply the theme to the page ---------- */
    function applyTheme() {
        const key = currentKey();
        const t = THEMES[key];
        const v = t.v;
        const root = document.documentElement;

        const vars = {
            nav: v.topbar,
            'nav-text': v['topbar-text'],
            bg: v.crust,
            surface: v.base,
            'surface-2': v.s0,
            border: v.s1,
            text: v.text,
            muted: v.sub,
            accent: v.accent,
            'on-accent': v['on-accent'],
            today: v['today-bg'],
        };

        const accent = get(KEY_ACCENT, '');
        if (/^#[0-9a-f]{6}$/i.test(accent)) {
            vars.accent = accent;
            vars['on-accent'] = isLight(accent) ? '#1e1e2e' : '#ffffff';
        }

        for (const [k, val] of Object.entries(vars)) root.style.setProperty('--' + k, val);
        root.style.colorScheme = t.dark ? 'dark' : 'light';
        root.dataset.theme = key;

        if (document.body) startDecor(t.season ? key : '', get(KEY_DECOR, 'animated'));
    }

    /* ---------- seasonal decorations: snow, leaves, bats, petals, bubbles ---------- */
    const DECOR = { run: 0, raf: 0, kind: '', mode: '' };

    function startDecor(kind, mode) {
        if (DECOR.kind === kind && DECOR.mode === mode && (kind ? document.getElementById('decor') : true)) return;
        DECOR.kind = kind;
        DECOR.mode = mode;
        DECOR.run++;
        cancelAnimationFrame(DECOR.raf);

        let cv = document.getElementById('decor');
        if (!kind || mode === 'off') {
            cv?.remove();
            return;
        }
        if (!cv) {
            cv = document.createElement('canvas');
            cv.id = 'decor';
            cv.setAttribute('aria-hidden', 'true');
            document.body.appendChild(cv);
        }

        const ctx = cv.getContext('2d');
        const run = DECOR.run;
        const dpr = Math.min(2, devicePixelRatio || 1);
        const W = () => innerWidth;
        const H = () => innerHeight;
        const R = (a, b) => a + Math.random() * (b - a);
        const dark = THEMES[kind]?.dark;

        const size = () => {
            cv.width = W() * dpr;
            cv.height = H() * dpr;
            cv.style.width = W() + 'px';
            cv.style.height = H() + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        size();
        addEventListener('resize', () => {
            if (run !== DECOR.run) return;
            size();
            if (mode === 'still') draw(0);
        });

        const kinds = {
            christmas: { n: 55, make: () => ({ t: Math.random() < 0.18 ? '❄' : 'dot', r: R(1.5, 3.6), vy: R(0.35, 1.1), vx: R(-0.3, 0.3), sway: R(0.4, 1.4), a: R(0.45, 0.9), s: R(12, 20) }) },
            winter: { n: 60, make: () => ({ t: Math.random() < 0.15 ? '❄' : 'dot', r: R(1.5, 3.4), vy: R(0.35, 1), vx: R(-0.3, 0.3), sway: R(0.4, 1.4), a: R(0.45, 0.9), s: R(12, 20) }) },
            halloween: { n: 16, make: () => ({ t: Math.random() < 0.35 ? '🦇' : Math.random() < 0.5 ? '🍂' : '🎃', vy: R(0.25, 0.7), vx: R(-0.6, 0.6), sway: R(0.6, 1.8), a: R(0.35, 0.7), s: R(14, 22), rot: R(0, 6), vr: R(-0.02, 0.02) }) },
            spring: { n: 22, make: () => ({ t: Math.random() < 0.8 ? '🌸' : '🦋', vy: R(0.3, 0.8), vx: R(0.1, 0.6), sway: R(0.6, 1.6), a: R(0.4, 0.75), s: R(12, 18), rot: R(0, 6), vr: R(-0.02, 0.02) }) },
            fall: { n: 22, make: () => ({ t: Math.random() < 0.55 ? '🍂' : '🍁', vy: R(0.3, 0.8), vx: R(-0.4, 0.4), sway: R(0.8, 2), a: R(0.45, 0.8), s: R(13, 20), rot: R(0, 6), vr: R(-0.025, 0.025) }) },
            summer: { n: 24, make: () => ({ t: Math.random() < 0.12 ? '☀️' : 'bubble', r: R(3, 9), vy: -R(0.25, 0.7), vx: R(-0.2, 0.2), sway: R(0.4, 1.2), a: R(0.25, 0.5), s: R(14, 20) }) },
            japan: { n: 40, make: () => ({ t: 'dot', r: R(0.6, 1.6), vy: R(0.08, 0.3), vx: R(-0.15, 0.15), sway: R(0.3, 1.2), a: R(0.08, 0.3), s: 12 }) },
        };
        const K = kinds[kind];
        if (!K) return;

        const ps = Array.from({ length: Math.round(K.n * Math.min(1.5, W() / 1300)) }, () => ({
            ...K.make(), x: R(0, W()), y: R(0, H()), ph: R(0, 6.28),
        }));

        function one(p, t) {
            ctx.globalAlpha = p.a;
            if (p.t === 'dot') {
                ctx.fillStyle = dark ? '#ffffff' : '#9fc3e3';
                ctx.beginPath();
                ctx.arc(p.x + Math.sin(t / 900 + p.ph) * 6 * p.sway, p.y, p.r, 0, 6.28);
                ctx.fill();
                return;
            }
            if (p.t === 'bubble') {
                ctx.strokeStyle = '#4fb3d9';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(p.x + Math.sin(t / 1100 + p.ph) * 5 * p.sway, p.y, p.r, 0, 6.28);
                ctx.stroke();
                return;
            }
            ctx.save();
            ctx.translate(p.x + Math.sin(t / 1000 + p.ph) * 8 * p.sway, p.y);
            if (p.rot != null) ctx.rotate(p.rot);
            ctx.font = `${p.s}px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = p.t === '❄' && !dark ? '#7fb0dc' : '#fff';
            ctx.fillText(p.t, 0, 0);
            ctx.restore();
        }

        function draw(t) {
            ctx.clearRect(0, 0, W(), H());
            for (const p of ps) one(p, t);
            ctx.globalAlpha = 1;
        }

        if (mode === 'still') {
            draw(0);
            return;
        }

        let last = performance.now();
        const tick = (now) => {
            if (run !== DECOR.run) return;
            const dt = Math.min(3, (now - last) / 16.7);
            last = now;
            if (!document.hidden) {
                for (const p of ps) {
                    p.y += p.vy * dt;
                    p.x += p.vx * dt;
                    if (p.rot != null) p.rot += p.vr * dt;
                    if (p.vy > 0 && p.y > H() + 20) { p.y = -20; p.x = R(0, W()); }
                    if (p.vy < 0 && p.y < -20) { p.y = H() + 20; p.x = R(0, W()); }
                    if (p.x > W() + 30) p.x = -30;
                    if (p.x < -30) p.x = W() + 30;
                }
                draw(now);
            }
            DECOR.raf = requestAnimationFrame(tick);
        };
        DECOR.raf = requestAnimationFrame(tick);
    }

    /* ---------- the Theme window ---------- */
    let dialog;

    function swatch(key) {
        const sw = document.createElement('span');
        sw.className = 'tp-sw';
        if (key === 'seasonal') {
            sw.classList.add('tp-mix');
            return sw;
        }
        const v = THEMES[key].v;
        sw.style.setProperty('--n', v.topbar);
        sw.style.setProperty('--b', v.base);
        sw.style.setProperty('--a', v.accent);
        return sw;
    }

    function buildDialog() {
        dialog = document.createElement('dialog');
        dialog.id = 'theme-dialog';
        dialog.setAttribute('aria-labelledby', 'tp-title');
        dialog.innerHTML = `
            <div class="tp-head">
                <h2 id="tp-title">Theme</h2>
                <button type="button" class="tp-close" aria-label="Close">✕</button>
            </div>
            <div class="tp-body">
                <div class="tp-grid"></div>

                <div class="tp-label">Seasonal decorations (snow, leaves, petals...)</div>
                <div class="tp-seg">
                    <button type="button" data-dec="animated">Animated</button>
                    <button type="button" data-dec="still">Still</button>
                    <button type="button" data-dec="off">Off</button>
                </div>

                <div class="tp-label">Main color (buttons, today, highlights)</div>
                <div class="tp-acc"></div>
            </div>
            <div class="tp-foot">
                <button type="button" class="tp-done">Done</button>
            </div>`;
        document.body.append(dialog);

        const close = () => dialog.close();
        dialog.querySelector('.tp-close').onclick = close;
        dialog.querySelector('.tp-done').onclick = close;
        // Clicking the dark area around the window closes it
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) close();
        });

        dialog.querySelector('.tp-seg').onclick = (e) => {
            const b = e.target.closest('[data-dec]');
            if (!b) return;
            set(KEY_DECOR, b.dataset.dec);
            applyTheme();
            render();
        };
    }

    function render() {
        const chosen = get(KEY_THEME, 'classic');

        // Theme cards
        const grid = dialog.querySelector('.tp-grid');
        grid.replaceChildren();
        for (const key of LIST) {
            if (key !== 'seasonal' && THEMES[key].priv && !privOK()) continue;

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'tp-item' + (chosen === key ? ' on' : '');

            const label = document.createElement('span');
            if (key === 'seasonal') {
                label.textContent = 'Seasonal ';
                const now = document.createElement('small');
                now.textContent = `(now: ${THEMES[seasonFor()].name})`;
                label.append(now);
            } else {
                label.textContent = THEMES[key].name + ' ';
                if (THEMES[key].priv) {
                    const priv = document.createElement('small');
                    priv.textContent = '(just you)';
                    label.append(priv);
                }
            }

            card.append(swatch(key), label);
            card.onclick = () => {
                set(KEY_THEME, key);
                applyTheme();
                render();
            };
            grid.append(card);
        }

        // Decorations
        const decor = get(KEY_DECOR, 'animated');
        dialog.querySelectorAll('[data-dec]').forEach((b) => b.classList.toggle('on', b.dataset.dec === decor));

        // Main color dots
        const cur = get(KEY_ACCENT, '');
        const row = dialog.querySelector('.tp-acc');
        row.replaceChildren();
        for (const [color, name] of ACCENTS) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'tp-dot' + (cur === color ? ' on' : '');
            dot.title = name;
            if (color) dot.style.background = color;
            else {
                dot.classList.add('tp-theme');
                dot.textContent = 'Theme';
            }
            dot.onclick = () => {
                set(KEY_ACCENT, color);
                applyTheme();
                render();
            };
            row.append(dot);
        }

        // "+" lets you pick any color
        const own = document.createElement('label');
        own.className = 'tp-dot tp-own' + (cur && !ACCENTS.some((a) => a[0] === cur) ? ' on' : '');
        own.title = 'Pick any color';
        const picker = document.createElement('input');
        picker.type = 'color';
        picker.value = /^#[0-9a-f]{6}$/i.test(cur) ? cur : THEMES[currentKey()].v.accent;
        picker.oninput = () => document.documentElement.style.setProperty('--accent', picker.value);
        picker.onchange = () => {
            set(KEY_ACCENT, picker.value);
            applyTheme();
            render();
        };
        own.append(picker, '+');
        row.append(own);
    }

    function openThemePicker() {
        if (!dialog) buildDialog();
        render();
        dialog.showModal();
    }

    /* ---------- start ---------- */
    applyTheme(); // colors right away, before the page draws

    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(); // now the decorations can start too
        document.getElementById('theme-btn')?.addEventListener('click', openThemePicker);
    });

    // Re-check after sign-in, in case the name changed (for the private theme)
    window.applyTheme = applyTheme;
})();