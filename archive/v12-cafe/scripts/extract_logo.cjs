const fs = require('fs');
const zlib = require('zlib');
const sharp = require('sharp');

const pdfPath = 'C:/Users/admin/.gemini/antigravity-ide/brain/55cb0da4-ac98-44d6-b0d1-4523adabf41c/.user_uploaded/media_1792150462299.pdf';
const buffer = fs.readFileSync(pdfPath);
const regex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;

let streams = [];
let match;
while ((match = regex.exec(buffer.toString('binary'))) !== null) {
  try {
    const decomp = zlib.inflateSync(Buffer.from(match[1], 'binary')).toString('utf8');
    streams.push(decomp);
  } catch (e) {}
}

function parseStreamWithColors(streamText, H = 600) {
  const lines = streamText.split('\n');
  let currentR = 0, currentG = 0, currentB = 0;
  let currentColor = '#000000';
  let elements = [];
  let currentPath = '';
  let coords = [];

  const tokens = streamText.trim().split(/\s+/);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (/^-?[\d.]+$/.test(tok)) {
      coords.push(parseFloat(tok));
    } else if (tok === 'scn' || tok === 'rg') {
      if (coords.length >= 3) {
        const b = Math.round(coords.pop() * 255);
        const g = Math.round(coords.pop() * 255);
        const r = Math.round(coords.pop() * 255);
        currentColor = `rgb(${r},${g},${b})`;
        // Check if orange
        if (r > 180 && g > 80 && b < 70) {
          currentColor = '#F26A21';
        }
      }
      coords = [];
    } else if (tok === 'm') {
      const y = coords.pop();
      const x = coords.pop();
      currentPath += `M ${x.toFixed(2)} ${(H - y).toFixed(2)} `;
      coords = [];
    } else if (tok === 'l') {
      const y = coords.pop();
      const x = coords.pop();
      currentPath += `L ${x.toFixed(2)} ${(H - y).toFixed(2)} `;
      coords = [];
    } else if (tok === 'c') {
      const y3 = coords.pop();
      const x3 = coords.pop();
      const y2 = coords.pop();
      const x2 = coords.pop();
      const y1 = coords.pop();
      const x1 = coords.pop();
      currentPath += `C ${x1.toFixed(2)} ${(H - y1).toFixed(2)} ${x2.toFixed(2)} ${(H - y2).toFixed(2)} ${x3.toFixed(2)} ${(H - y3).toFixed(2)} `;
      coords = [];
    } else if (tok === 'h') {
      currentPath += 'Z ';
      coords = [];
    } else if (tok === 'f' || tok === 'f*' || tok === 'B' || tok === 'B*') {
      if (currentPath.trim()) {
        elements.push({ d: currentPath.trim(), fill: currentColor });
        currentPath = '';
      }
      coords = [];
    } else {
      coords = [];
    }
  }
  return elements;
}

// 1. Process Page 1 (Stream 0) - Official Wordmark
const p1Elements = parseStreamWithColors(streams[0]);
// For light background (dark letters)
const svgP1Dark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="121 245 600 117">
  <g fill="#121212" fill-rule="evenodd">
    ${p1Elements.map(el => `<path d="${el.d}" fill="${el.fill === '#F26A21' ? '#F26A21' : '#121212'}" />`).join('\n    ')}
  </g>
</svg>`;

// For dark background (light letters #F6F1E8)
const svgP1Light = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="121 245 600 117">
  <g fill-rule="evenodd">
    ${p1Elements.map(el => `<path d="${el.d}" fill="${el.fill === '#F26A21' ? '#F26A21' : '#F6F1E8'}" />`).join('\n    ')}
  </g>
</svg>`;

fs.writeFileSync('public/assets/images/v12-wordmark-light.svg', svgP1Light);
fs.writeFileSync('public/assets/images/v12-wordmark-dark.svg', svgP1Dark);

// 2. Process Page 2/3 (Stream 2) - Tachometer Emblem
const p2Elements = parseStreamWithColors(streams[2]);
const svgP2Light = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="236 195 370 214">
  <g fill-rule="evenodd">
    ${p2Elements.map(el => `<path d="${el.d}" fill="${el.fill === '#F26A21' ? '#F26A21' : '#F6F1E8'}" />`).join('\n    ')}
  </g>
</svg>`;

const svgP2Dark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="236 195 370 214">
  <g fill-rule="evenodd">
    ${p2Elements.map(el => `<path d="${el.d}" fill="${el.fill === '#F26A21' ? '#F26A21' : '#121212'}" />`).join('\n    ')}
  </g>
</svg>`;

fs.writeFileSync('public/assets/images/v12-emblem-light.svg', svgP2Light);
fs.writeFileSync('public/assets/images/v12-emblem-dark.svg', svgP2Dark);

// Generate high-density raster PNGs with alpha for maximum fidelity and crispness
async function generatePngs() {
  await sharp(Buffer.from(svgP1Light)).png().toFile('public/assets/images/v12-official-wordmark-light.png');
  await sharp(Buffer.from(svgP1Dark)).png().toFile('public/assets/images/v12-official-wordmark-dark.png');
  await sharp(Buffer.from(svgP2Light)).png().toFile('public/assets/images/v12-official-emblem-light.png');
  await sharp(Buffer.from(svgP2Dark)).png().toFile('public/assets/images/v12-official-emblem-dark.png');
  console.log('Successfully generated all official SVG and PNG assets directly from the original PDF vector stream!');
}

generatePngs();
