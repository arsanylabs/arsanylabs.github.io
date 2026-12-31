/* Static copy of the record-sleeve artwork drawn in public/index.html, shared by
   linkedin-banner.html and og.html. Usage: <div class="sleeve" data-i="0"></div> */
const SLEEVES = [
  ['Wayve', '#ff522c', '#1c1615', 'SHIFT UTILISATION   /   SIDE A'],
  ['Dentica', '#72b9ff', '#102a69', 'CLINICAL HISTORY   /   SIDE A'],
  ['Viorette', '#ffaac9', '#55102b', 'STERLING SILVER   /   SIDE A'],
  ['Karouz', '#eab251', '#602818', 'CAIRO MIDNIGHT'],
];
function sleeve(i) {
  const [name, color, ink, side] = SLEEVES[i];
  let art = '';
  for (let j = 0; j < 37; j++) {
    const n = j / 36;
    if (i === 0) art += `<path d="M${j * 20 - 200} 475 C ${580 + j * 10} 240 ${80 + j * 5} 300 ${195 + j * 2} 152" stroke-width="${2 + n * 4}"/>`;
    if (i === 1) art += `<path transform="translate(250 292) scale(${1 - n * .98})" d="M0 -118 C230 -195 106 162 64 155 Q45 156 30 56 Q0 -12 -30 56 Q-45 156 -64 155 C-106 162 -230 -195 0 -118Z" stroke-width="2.6"/>`;
    if (i === 2) art += `<ellipse cx="250" cy="292" rx="162" ry="62" transform="rotate(${j * 5} 250 292)" stroke-width="2"/>`;
    if (i === 3) art += `<path stroke-width="2" d="M${20 + j * 5} 460 V300 Q${20 + j * 5} ${220 + j * 4} 250 ${145 + j * 6} Q${480 - j * 5} ${220 + j * 4} ${480 - j * 5} 300 V460"/>`;
  }
  const serif = i === 2;
  return `<svg viewBox="0 0 500 500" style="background:${color}"><defs><filter id="grain${i}"><feTurbulence baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<g fill="${ink}" font-family="Arial"><text x="20" y="31" font-size="14" letter-spacing="3">ARSANY MILAD   /   AM–00${i + 1}</text><text x="480" y="31" font-size="17" text-anchor="end">الإسكندرية</text>
<text x="14" y="133" font-family="${serif ? 'Georgia' : 'Arial'}" font-style="${serif ? 'italic' : 'normal'}" font-weight="900" font-size="124" letter-spacing="-9" textLength="455" lengthAdjust="spacingAndGlyphs">${name.toUpperCase()}</text>
<g stroke="${ink}" fill="none">${art}</g><rect y="474" width="500" height="26"/><text x="18" y="492" font-size="13" fill="${color}" letter-spacing="2">${side}</text></g>
<rect width="500" height="500" filter="url(#grain${i})" opacity=".17"/></svg>`;
}
document.querySelectorAll('.sleeve').forEach(e => { e.innerHTML = sleeve(+e.dataset.i); });
