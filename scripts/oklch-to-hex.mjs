#!/usr/bin/env node
// One-off OKLCH -> sRGB hex/rgba converter for void-tokens.css companions.
// Usage: node scripts/oklch-to-hex.mjs "0.62 0.16 240" [alpha]
const [L, C, H] = process.argv[2].split(/\s+/).map(Number);
const alpha = process.argv[3] ? Number(process.argv[3]) : null;

const hRad = (H * Math.PI) / 180;
const a = C * Math.cos(hRad);
const b = C * Math.sin(hRad);

const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
const s_ = L - 0.0894841775 * a - 1.291485548 * b;

const l = l_ ** 3;
const m = m_ ** 3;
const s = s_ ** 3;

const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

const gamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
const to255 = (x) => Math.round(Math.min(1, Math.max(0, gamma(x))) * 255);
const hex = (v) => v.toString(16).padStart(2, '0');

const [R, G, B] = [to255(r), to255(g), to255(bl)];
console.log(alpha === null ? `#${hex(R)}${hex(G)}${hex(B)}` : `rgba(${R}, ${G}, ${B}, ${alpha})`);
