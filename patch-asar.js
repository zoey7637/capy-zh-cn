const fs = require('fs');
const crypto = require('crypto');

const args = process.argv.slice(2);
const mode = args[0];
const asarPath = args[1];
const bootstrapPath = args[2];

function parseAsar(buf) {
  const headerSize = buf.readUInt32LE(4);
  const jsonSize = buf.readUInt32LE(12);
  const header = JSON.parse(buf.slice(16, 16 + jsonSize).toString('utf8'));
  const base = 8 + headerSize;
  const files = [];
  function walk(node, rel) {
    for (const [k, v] of Object.entries(node.files || {})) {
      const p = rel ? rel + '/' + k : k;
      if (v.files) walk(v, p);
      else files.push({ path: p, entry: v, data: buf.slice(base + Number(v.offset), base + Number(v.offset) + v.size) });
    }
  }
  walk(header, '');
  return { header, files };
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function buildAsar(header, files) {
  let offset = 0;
  for (const f of files) {
    f.entry.size = f.data.length;
    f.entry.offset = String(offset);
    const blocks = [];
    const blockSize = 4194304;
    if (f.data.length === 0) blocks.push(sha256(Buffer.alloc(0)));
    else for (let i = 0; i < f.data.length; i += blockSize) blocks.push(sha256(f.data.slice(i, i + blockSize)));
    f.entry.integrity = { algorithm: 'SHA256', hash: sha256(f.data), blockSize, blocks };
    offset += f.data.length;
  }
  const json = Buffer.from(JSON.stringify(header), 'utf8');
  const jsonSize = json.length;
  let pad = (4 - ((4 + jsonSize) % 4)) % 4;
  const stringPickleSize = 4 + jsonSize + pad;
  const headerSize = 4 + stringPickleSize;
  const head = Buffer.alloc(16);
  head.writeUInt32LE(4, 0);
  head.writeUInt32LE(headerSize, 4);
  head.writeUInt32LE(stringPickleSize, 8);
  head.writeUInt32LE(jsonSize, 12);
  const padBuf = Buffer.alloc(pad);
  const parts = [head, json, padBuf];
  for (const f of files) parts.push(f.data);
  return Buffer.concat(parts);
}

if (mode === 'list') {
  const buf = fs.readFileSync(asarPath);
  const { files } = parseAsar(buf);
  for (const f of files) console.log(String(f.data.length).padStart(10), f.path);
} else if (mode === 'patch') {
  const buf = fs.readFileSync(asarPath);
  const { header, files } = parseAsar(buf);
  const main = files.find((f) => f.path === 'out/main/main.js');
  if (!main) throw new Error('out/main/main.js not found');
  const boot = fs.readFileSync(bootstrapPath, 'utf8');
  if (main.data.toString('utf8').includes('CAPY-ZH-CN-BOOTSTRAP')) {
    console.log('already patched');
    process.exit(0);
  }
  main.data = Buffer.concat([Buffer.from(boot, 'utf8'), Buffer.from('\n', 'utf8'), main.data]);
  const out = buildAsar(header, files);
  fs.writeFileSync(asarPath, out);
  console.log('patched asar', out.length, 'bytes');
} else if (mode === 'verify') {
  const buf = fs.readFileSync(asarPath);
  const { files } = parseAsar(buf);
  const main = files.find((f) => f.path === 'out/main/main.js');
  console.log('files', files.length, 'main.js bytes', main.data.length, 'has bootstrap', main.data.toString('utf8').includes('CAPY-ZH-CN-BOOTSTRAP'));
}
