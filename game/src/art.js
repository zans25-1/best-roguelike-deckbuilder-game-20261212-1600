// Original SVG art, drawn in code: the diver and every creature of the trench.
export function diverSvg() {
  return `<svg viewBox="0 0 200 220" class="creature-svg" role="img" aria-label="You, the lantern diver">
    <defs><radialGradient id="lamp" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffe9a8"/><stop offset="55%" stop-color="#ffb347" stop-opacity=".85"/>
      <stop offset="100%" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
    <circle cx="150" cy="128" r="58" fill="url(#lamp)" class="lamp-glow"/>
    <path d="M70 196 q-26 10 -34 -6 q22 -8 30 -22 z" fill="#2b6f8e"/>
    <path d="M96 198 q-4 16 -24 16 q10 -14 8 -26 z" fill="#3590b5"/>
    <path d="M78 92 q34 -14 48 16 q10 42 -12 74 q-26 12 -44 -6 q-14 -44 8 -84z" fill="#1f7a8c"/>
    <path d="M78 92 q34 -14 48 16 l-6 10 q-22 -18 -44 -6z" fill="#f4a259"/>
    <circle cx="102" cy="62" r="34" fill="#d9a05b"/>
    <circle cx="102" cy="62" r="34" fill="none" stroke="#8a5a2b" stroke-width="7"/>
    <circle cx="102" cy="62" r="24" fill="#bfe9f5"/>
    <circle cx="94" cy="58" r="4" fill="#17303d"/><circle cx="112" cy="58" r="4" fill="#17303d"/>
    <path d="M94 74 q8 6 16 0" stroke="#17303d" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="84" cy="48" r="6" fill="#ffffff" opacity=".65"/>
    <path d="M122 108 q26 4 28 20" stroke="#1f7a8c" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="138" y="112" width="24" height="32" rx="5" fill="#5b3a1e"/>
    <rect x="143" y="118" width="14" height="20" rx="3" fill="#ffd166"/>
    <path d="M138 112 q12 -14 24 0" stroke="#5b3a1e" stroke-width="5" fill="none"/>
    <circle cx="52" cy="40" r="5" fill="#cfeffb" opacity=".8"/><circle cx="40" cy="66" r="3.5" fill="#cfeffb" opacity=".7"/>
    <circle cx="168" cy="52" r="4" fill="#cfeffb" opacity=".7"/>
  </svg>`;
}
const body = (hue, inner) => `<svg viewBox="0 0 200 200" class="creature-svg" role="img">${inner(hue)}</svg>`;
export function creatureSvg(kind, hue) {
  const c = `hsl(${hue} 70% 62%)`, dark = `hsl(${hue} 65% 34%)`, glow = `hsl(${hue} 95% 72%)`;
  const eyes = (x1, x2, y, r = 6) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="${r / 2}" fill="#101820"/><circle cx="${x2}" cy="${y + 1}" r="${r / 2}" fill="#101820"/>`;
  switch (kind) {
    case 'jelly': return body(hue, () => `
      <path d="M40 96 q0 -62 60 -62 q60 0 60 62 q-16 -12 -30 0 q-14 -12 -30 0 q-16 -12 -30 0 q-14 -12 -30 0z" fill="${c}" opacity=".92"/>
      <path d="M58 100 q-8 34 4 58 M86 102 q-6 38 4 66 M114 102 q6 38 -4 66 M142 100 q8 34 -4 58" stroke="${glow}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
      <circle cx="76" cy="66" r="9" fill="${glow}"/><circle cx="122" cy="52" r="6" fill="${glow}"/>${eyes(82, 118, 82)}`);
    case 'crab': return body(hue, () => `
      <ellipse cx="100" cy="118" rx="58" ry="40" fill="${c}"/><path d="M52 104 q48 -26 96 0 l-8 18 q-40 -18 -80 0z" fill="${dark}"/>
      <circle cx="34" cy="78" r="24" fill="${c}"/><circle cx="166" cy="78" r="24" fill="${c}"/>
      <path d="M20 66 l26 10 M180 66 l-26 10" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M48 150 l-24 22 M76 156 l-12 26 M124 156 l12 26 M152 150 l24 22" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M84 84 v-20 M116 84 v-20" stroke="${dark}" stroke-width="6"/>${eyes(84, 116, 58)}`);
    case 'angler': return body(hue, () => `
      <path d="M28 108 q10 -52 74 -54 q62 0 70 44 q-4 44 -66 50 q-68 2 -78 -40z" fill="${dark}"/>
      <path d="M150 84 l34 -22 -6 40 6 34 -36 -20z" fill="${c}"/>
      <path d="M96 54 q4 -34 40 -38" stroke="${c}" stroke-width="6" fill="none"/>
      <circle cx="140" cy="16" r="13" fill="${glow}"/><circle cx="140" cy="16" r="24" fill="${glow}" opacity=".28"/>
      <path d="M34 116 q30 16 62 8 l-8 14 q-32 4 -54 -8z" fill="#fff"/>
      <path d="M48 118 l6 16 8 -14 M72 122 l6 15 8 -14" fill="#fff"/>${eyes(66, 96, 88, 7)}`);
    case 'eel': return body(hue, () => `
      <path d="M22 150 q44 -66 84 -30 q36 32 66 -14" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M22 150 q44 -66 84 -30 q36 32 66 -14" stroke="${glow}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>
      <circle cx="172" cy="104" r="24" fill="${c}"/><path d="M186 112 l18 6 -18 8z" fill="#fff"/>${eyes(164, 182, 96, 5)}
      <circle cx="70" cy="116" r="5" fill="${glow}"/><circle cx="112" cy="122" r="5" fill="${glow}"/>`);
    case 'squid': return body(hue, () => `
      <path d="M100 14 q44 30 40 84 l-80 0 q-4 -54 40 -84z" fill="${c}"/>
      <path d="M62 98 q-14 44 2 74 M86 100 q-6 48 6 78 M114 100 q6 48 -6 78 M138 98 q14 44 -2 74" stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="76" cy="52" r="7" fill="${glow}"/><circle cx="124" cy="40" r="5" fill="${glow}"/>${eyes(80, 120, 76, 8)}`);
    case 'wraith': return body(hue, () => `
      <path d="M100 16 q52 8 50 70 q-2 52 -22 84 l-14 -22 -14 24 -14 -24 -14 22 q-20 -32 -22 -84 q-2 -62 50 -70z" fill="${c}" opacity=".88"/>
      <ellipse cx="78" cy="78" rx="10" ry="16" fill="#0b1622"/><ellipse cx="122" cy="78" rx="10" ry="16" fill="#0b1622"/>
      <ellipse cx="100" cy="116" rx="9" ry="15" fill="#0b1622"/>
      <path d="M52 96 q-30 10 -34 36 M148 96 q30 10 34 36" stroke="${glow}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>`);
    case 'golem': return body(hue, () => `
      <path d="M52 66 l28 -34 40 0 28 34 -6 84 -84 0z" fill="${dark}"/>
      <path d="M52 66 l-30 44 22 14 16 -34 M148 66 l30 44 -22 14 -16 -34" fill="${c}"/>
      <path d="M70 150 l-6 34 M130 150 l6 34" stroke="${dark}" stroke-width="20" stroke-linecap="round"/>
      <circle cx="66" cy="44" r="12" fill="${glow}"/><circle cx="140" cy="52" r="9" fill="${glow}"/><circle cx="100" cy="26" r="8" fill="${glow}"/>
      ${eyes(82, 118, 82, 7)}<path d="M78 116 h44" stroke="#0e1a24" stroke-width="7" stroke-linecap="round"/>`);
    case 'serpent': return body(hue, () => `
      <path d="M30 168 q60 -20 52 -66 q-6 -40 44 -52" stroke="${dark}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M30 168 q60 -20 52 -66 q-6 -40 44 -52" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="4 18"/>
      <ellipse cx="146" cy="48" rx="34" ry="26" fill="${c}"/>
      <path d="M172 58 l24 4 -22 10z" fill="#fff"/><path d="M128 24 l-8 -18 M148 20 l2 -20" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>
      ${eyes(136, 160, 42, 6)}`);
    case 'king': return body(hue, () => `
      <path d="M46 190 q-6 -84 54 -96 q60 12 54 96z" fill="${dark}"/>
      <path d="M62 96 q38 -20 76 0 l-6 94 -64 0z" fill="${c}" opacity=".55"/>
      <circle cx="100" cy="62" r="36" fill="hsl(${hue} 45% 74%)"/>
      <path d="M66 44 l6 -34 20 22 8 -38 10 36 18 -24 8 38 q-36 -14 -70 0z" fill="#f2c14e"/>
      <circle cx="100" cy="-2" r="1" fill="none"/>
      <ellipse cx="84" cy="62" rx="7" ry="11" fill="#14102a"/><ellipse cx="116" cy="62" rx="7" ry="11" fill="#14102a"/>
      <path d="M78 92 q22 14 44 0 l-4 30 q-18 10 -36 0z" fill="hsl(${hue} 40% 86%)"/>
      <circle cx="100" cy="128" r="13" fill="${glow}"/><circle cx="100" cy="128" r="24" fill="${glow}" opacity=".3"/>
      <path d="M46 120 q-30 16 -28 48 M154 120 q30 16 28 48" stroke="${dark}" stroke-width="16" fill="none" stroke-linecap="round"/>`);
    default: return body(hue, () => `<circle cx="100" cy="100" r="62" fill="${c}"/>${eyes(78, 122, 92, 8)}`);
  }
}
