// Original SVG art for the night garden (viewBox 0 0 100 100 unless noted).
const PETALS = ['#7a5cff', '#ff6fa8', '#4fc3c7', '#ff9f5a', '#b06cff', '#5c9cff', '#ff7a7a', '#59c98a', '#e86cd0'];
export function bloom(i: number) {
  const c = PETALS[i % PETALS.length];
  const petals = Array.from({ length: 6 }, (_, k) => {
    const a = (k / 6) * 360 + (i * 17) % 60;
    return `<ellipse cx="50" cy="28" rx="15" ry="24" fill="${c}" transform="rotate(${a} 50 52)" opacity=".92"/>`;
  }).join('');
  return `<svg class="bloom" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="92" rx="34" ry="6" fill="rgba(0,0,0,.28)"/>
    <path d="M30 96 q-14 -10 -6 -24 q10 8 12 22z M70 96 q14 -10 6 -24 q-10 8 -12 22z" fill="#2f7a4a"/>
    ${petals}
    <circle cx="50" cy="52" r="17" fill="#2a1f4a"/>
    <circle cx="50" cy="52" r="13" fill="#3b2d66"/>
  </svg>`;
}
export const FLY = `<svg viewBox="0 0 60 60" aria-hidden="true">
  <ellipse cx="18" cy="22" rx="12" ry="8" fill="rgba(220,240,255,.55)" transform="rotate(-25 18 22)"/>
  <ellipse cx="42" cy="22" rx="12" ry="8" fill="rgba(220,240,255,.55)" transform="rotate(25 42 22)"/>
  <circle cx="30" cy="44" r="13" fill="#f4ff9a"/><circle cx="30" cy="44" r="8" fill="#ffffff" opacity=".7"/>
  <circle cx="30" cy="25" r="10" fill="#3a3466"/>
  <path d="M25 17 q-4 -8 -8 -9 M35 17 q4 -8 8 -9" stroke="#3a3466" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="26" cy="25" r="2.6" fill="#fff"/><circle cx="34" cy="25" r="2.6" fill="#fff"/>
  <circle cx="26.6" cy="25.4" r="1.3" fill="#1a1a33"/><circle cx="34.6" cy="25.4" r="1.3" fill="#1a1a33"/>
</svg>`;
export const GOLD = `<svg viewBox="0 0 60 60" aria-hidden="true">
  <path d="M30 30 q-24 -22 -26 -2 q2 16 26 8z M30 30 q24 -22 26 -2 q-2 16 -26 8z" fill="#ffcf4a" stroke="#ffa420" stroke-width="1.5"/>
  <circle cx="14" cy="26" r="4" fill="#fff3b0"/><circle cx="46" cy="26" r="4" fill="#fff3b0"/>
  <ellipse cx="30" cy="38" rx="6" ry="13" fill="#ffe7a0"/>
  <circle cx="30" cy="24" r="7" fill="#c88a1a"/>
  <path d="M27 18 q-5 -7 -10 -6 M33 18 q5 -7 10 -6" stroke="#c88a1a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="27.5" cy="24" r="1.8" fill="#fff"/><circle cx="32.5" cy="24" r="1.8" fill="#fff"/>
</svg>`;
export const BEE = `<svg viewBox="0 0 60 60" aria-hidden="true">
  <ellipse cx="22" cy="18" rx="9" ry="12" fill="rgba(230,240,255,.7)" transform="rotate(-20 22 18)"/>
  <ellipse cx="38" cy="18" rx="9" ry="12" fill="rgba(230,240,255,.7)" transform="rotate(20 38 18)"/>
  <ellipse cx="30" cy="36" rx="18" ry="15" fill="#ffc83a"/>
  <path d="M19 26 q11 6 22 0 M14 36 q16 7 32 0 M17 46 q13 5 26 0" stroke="#2a2440" stroke-width="5" fill="none"/>
  <path d="M22 34 q3 -3 6 0 M32 34 q3 -3 6 0" stroke="#2a2440" stroke-width="2" fill="none" stroke-linecap="round"/>
  <text x="44" y="16" font-size="11" font-weight="900" fill="#c9cdf2" font-family="system-ui">z</text>
  <text x="50" y="8" font-size="8" font-weight="900" fill="#c9cdf2" font-family="system-ui">z</text>
</svg>`;
