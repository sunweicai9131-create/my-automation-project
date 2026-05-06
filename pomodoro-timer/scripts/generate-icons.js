// Generate simple colored PNG icons for the pomodoro timer
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, '..', 'src', 'assets', 'icons');

function createPNG(width, height, r, g, b) {
  // Raw pixel data (RGBA)
  const rawData = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      // Add a simple highlight effect for center pixels
      const cx = width / 2, cy = height / 2;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / (width / 2);
      const bright = Math.max(0, 1 - dist * 0.5);
      rawData[i] = Math.min(255, Math.round(r * bright));
      rawData[i + 1] = Math.min(255, Math.round(g * bright));
      rawData[i + 2] = Math.min(255, Math.round(b * bright));
      rawData[i + 3] = 255;
    }
  }

  // Add filter byte before each row (filter = 0 = None)
  const rowData = Buffer.alloc(width * 4 + 1);
  const filtered = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    filtered[y * (width * 4 + 1)] = 0; // filter byte
    rawData.copy(filtered, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(filtered);

  // PNG chunks
  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const typeB = Buffer.from(type, 'ascii');
    const crcData = Buffer.concat([typeB, data]);
    const crc = crc32(crcData);
    const crcB = Buffer.alloc(4);
    crcB.writeUInt32BE(crc);
    return Buffer.concat([len, typeB, data, crcB]);
  }

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // color type (RGBA)
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Generate icons
// App icon - 256x256 tomato red
fs.writeFileSync(path.join(OUT, 'app-icon.png'), createPNG(256, 256, 231, 76, 60));
// Tray icons - 32x32
fs.writeFileSync(path.join(OUT, 'tray-focus.png'), createPNG(32, 32, 231, 76, 60));  // red
fs.writeFileSync(path.join(OUT, 'tray-break.png'), createPNG(32, 32, 46, 204, 113));  // green
fs.writeFileSync(path.join(OUT, 'tray-idle.png'), createPNG(32, 32, 120, 120, 120));  // grey

console.log('Icons generated successfully!');
