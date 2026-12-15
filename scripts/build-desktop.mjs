import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const mode = args.includes('--start')
  ? 'start'
  : args.includes('--portable')
  ? 'portable'
  : 'installer';

function run(cmd, cwd = rootDir) {
  console.log(`\n> ${cmd}`);
  const cleanEnv = {
    ...process.env,
    CSC_IDENTITY_AUTO_DISCOVERY: 'false'
  };
  delete cleanEnv.ELECTRON_RUN_AS_NODE;
  execSync(cmd, {
    cwd,
    stdio: 'inherit',
    env: cleanEnv
  });
}

function hasPackage(pkgName) {
  try {
    const pkgPath = path.join(rootDir, 'node_modules', ...pkgName.split('/'), 'package.json');
    return fs.existsSync(pkgPath);
  } catch {
    return false;
  }
}

function getInstalledElectronVersion() {
  try {
    const electronPkgPath = path.join(rootDir, 'node_modules', 'electron', 'package.json');
    if (fs.existsSync(electronPkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(electronPkgPath, 'utf8'));
      if (pkg && pkg.version) return pkg.version;
    }
  } catch {
    // fallback below
  }
  return '35.0.0';
}

/**
 * Fixes electron-builder's winCodeSign-2.6.0.7z extraction error on non-Admin Windows PowerShell.
 * The upstream winCodeSign archive contains macOS symlinks inside darwin/10.12/lib/*.dylib
 * which cause 7za.exe -snld to fail with "ERROR: Cannot create symbolic link : A required privilege is not held".
 * Pre-extracting winCodeSign-2.6.0 while excluding darwin/* solves this permanently from the root.
 */
function ensureWinCodeSignCacheReady() {
  if (process.platform !== 'win32') return;
  try {
    const localAppData =
      process.env.LOCALAPPDATA ||
      path.join(process.env.USERPROFILE || '', 'AppData', 'Local');
    if (!localAppData) return;

    const winCodeSignCacheDir = path.join(
      localAppData,
      'electron-builder',
      'Cache',
      'winCodeSign'
    );
    const targetDir = path.join(winCodeSignCacheDir, 'winCodeSign-2.6.0');
    const rceditCheck = path.join(targetDir, 'rcedit-x64.exe');

    if (fs.existsSync(rceditCheck)) {
      return;
    }

    console.log('      Preparing Windows CodeSign & Icon Resource tools (excluding macOS symlinks)...');
    fs.mkdirSync(winCodeSignCacheDir, { recursive: true });

    const entries = fs.readdirSync(winCodeSignCacheDir);
    for (const entry of entries) {
      const fullPath = path.join(winCodeSignCacheDir, entry);
      if (
        entry !== 'winCodeSign-2.6.0' &&
        fs.statSync(fullPath).isDirectory() &&
        fs.existsSync(path.join(fullPath, 'rcedit-x64.exe'))
      ) {
        fs.cpSync(fullPath, targetDir, { recursive: true });
        if (fs.existsSync(rceditCheck)) {
          console.log('      Windows CodeSign cache ready.');
          return;
        }
      }
    }

    const sevenZipExe = path.join(
      rootDir,
      'node_modules',
      '7zip-bin',
      'win',
      'x64',
      '7za.exe'
    );
    if (!fs.existsSync(sevenZipExe)) return;

    let archivePath = entries
      .filter((e) => e.endsWith('.7z'))
      .map((e) => path.join(winCodeSignCacheDir, e))[0];

    if (!archivePath || !fs.existsSync(archivePath)) {
      archivePath = path.join(winCodeSignCacheDir, 'winCodeSign-2.6.0.7z');
      const downloadUrl =
        'https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z';
      execSync(
        `powershell -NoProfile -Command "Invoke-WebRequest -Uri '${downloadUrl}' -OutFile '${archivePath}'"`,
        { stdio: 'inherit' }
      );
    }

    fs.mkdirSync(targetDir, { recursive: true });
    execSync(
      `"${sevenZipExe}" x -bd -y -xr!darwin "${archivePath}" "-o${targetDir}"`,
      { stdio: 'ignore' }
    );
    console.log('      Windows CodeSign cache ready.');
  } catch (err) {
    console.warn('      [Warning] Could not pre-populate winCodeSign cache:', err?.message || err);
  }
}

// Pure-Node PNG to Multi-Resolution Windows .ICO Converter (256, 128, 64, 48, 32, 16)
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function decodePngRGBA(buf) {
  let offset = 8;
  let width = 0;
  let height = 0;
  const idatChunks = [];
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    }
    offset += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp = 4;
  const stride = width * bpp;
  const pixels = new Uint8Array(width * height * bpp);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  };

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const byte = raw[rowStart + x];
      const a = x >= bpp ? pixels[outStart + x - bpp] : 0;
      const b = y > 0 ? pixels[outStart - stride + x] : 0;
      const c = x >= bpp && y > 0 ? pixels[outStart - stride + x - bpp] : 0;
      let val = byte;
      if (filter === 1) val = (byte + a) & 0xff;
      else if (filter === 2) val = (byte + b) & 0xff;
      else if (filter === 3) val = (byte + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (byte + paeth(a, b, c)) & 0xff;
      pixels[outStart + x] = val;
    }
  }
  return { width, height, pixels };
}

function resizeAreaRGBA(src, srcW, srcH, dstW, dstH) {
  const dst = new Uint8Array(dstW * dstH * 4);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;
  for (let y = 0; y < dstH; y++) {
    const sy0 = y * scaleY;
    const sy1 = (y + 1) * scaleY;
    const yStart = Math.floor(sy0);
    const yEnd = Math.min(srcH - 1, Math.ceil(sy1) - 1);
    for (let x = 0; x < dstW; x++) {
      const sx0 = x * scaleX;
      const sx1 = (x + 1) * scaleX;
      const xStart = Math.floor(sx0);
      const xEnd = Math.min(srcW - 1, Math.ceil(sx1) - 1);
      let r = 0,
        g = 0,
        b = 0,
        a = 0,
        count = 0;
      for (let sy = yStart; sy <= yEnd; sy++) {
        for (let sx = xStart; sx <= xEnd; sx++) {
          const idx = (sy * srcW + sx) * 4;
          const alpha = src[idx + 3];
          r += src[idx] * alpha;
          g += src[idx + 1] * alpha;
          b += src[idx + 2] * alpha;
          a += alpha;
          count++;
        }
      }
      const outIdx = (y * dstW + x) * 4;
      if (a > 0) {
        dst[outIdx] = Math.round(r / a);
        dst[outIdx + 1] = Math.round(g / a);
        dst[outIdx + 2] = Math.round(b / a);
        dst[outIdx + 3] = Math.round(a / count);
      }
    }
  }
  return dst;
}

function encodePngRGBA(width, height, pixels) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(
      raw,
      y * (stride + 1) + 1
    );
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0))
  ]);
}

/**
 * Encodes a 32-bit BGRA Windows DIB (BITMAPINFOHEADER + bottom-up BGRA + 1-bit AND mask)
 * for 100% compatibility with Windows GDI, rcedit, NSIS makensis, and standard .ico parsers.
 */
function encodeBmpDIB(width, height, rgbaPixels) {
  const xorRowBytes = width * 4;
  const xorBytes = xorRowBytes * height;
  const andRowBytes = Math.ceil(width / 32) * 4;
  const andBytes = andRowBytes * height;
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0); // biSize
  header.writeInt32LE(width, 4); // biWidth
  header.writeInt32LE(height * 2, 8); // biHeight (doubled for XOR + AND masks)
  header.writeUInt16LE(1, 12); // biPlanes
  header.writeUInt16LE(32, 14); // biBitCount
  header.writeUInt32LE(0, 16); // biCompression = BI_RGB
  header.writeUInt32LE(xorBytes + andBytes, 20); // biSizeImage

  const xorBuf = Buffer.alloc(xorBytes);
  const andBuf = Buffer.alloc(andBytes, 0);

  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y; // bottom-up
    for (let x = 0; x < width; x++) {
      const srcIdx = (srcY * width + x) * 4;
      const dstIdx = y * xorRowBytes + x * 4;
      xorBuf[dstIdx] = rgbaPixels[srcIdx + 2]; // B
      xorBuf[dstIdx + 1] = rgbaPixels[srcIdx + 1]; // G
      xorBuf[dstIdx + 2] = rgbaPixels[srcIdx]; // R
      xorBuf[dstIdx + 3] = rgbaPixels[srcIdx + 3]; // A
    }
  }

  return Buffer.concat([header, xorBuf, andBuf]);
}

function isValidBmpIco(icoPath) {
  try {
    if (!fs.existsSync(icoPath)) return false;
    const buf = fs.readFileSync(icoPath);
    if (buf.length < 102) return false;
    const firstOffset = buf.readUInt32LE(6 + 12);
    // First entry at firstOffset should be a 40-byte BITMAPINFOHEADER (biSize === 40)
    return buf.readUInt32LE(firstOffset) === 40;
  } catch {
    return false;
  }
}

function ensureDesktopIconsReady() {
  const publicDir = path.join(rootDir, 'public');
  const icoPath = path.join(publicDir, 'edusite-studio-icon.ico');
  const pngPath = path.join(publicDir, 'edusite-studio-icon.png');
  const sourcePngCandidates = [
    path.join(publicDir, 'assets', 'aistudio', 'EduSite_Icon_6a20a1df.png'),
    pngPath
  ];

  const srcPng = sourcePngCandidates.find((p) => fs.existsSync(p));
  if (!srcPng) return fs.existsSync(icoPath) ? icoPath : null;

  try {
    if (!isValidBmpIco(icoPath) || !fs.existsSync(pngPath)) {
      console.log('      Generating standard multi-resolution Windows .ico & 512px .png app icons...');
      const srcBuf = fs.readFileSync(srcPng);
      const { width, height, pixels } = decodePngRGBA(srcBuf);

      if (!fs.existsSync(pngPath)) {
        const png512 = encodePngRGBA(512, 512, resizeAreaRGBA(pixels, width, height, 512, 512));
        fs.writeFileSync(pngPath, png512);
      }

      const sizes = [256, 128, 64, 48, 32, 16];
      const entries = sizes.map((sz) => ({
        size: sz,
        data: encodeBmpDIB(sz, sz, resizeAreaRGBA(pixels, width, height, sz, sz))
      }));

      const header = Buffer.alloc(6);
      header.writeUInt16LE(0, 0);
      header.writeUInt16LE(1, 2);
      header.writeUInt16LE(entries.length, 4);

      const dirEntries = [];
      let dataOffset = 6 + entries.length * 16;
      for (const item of entries) {
        const dir = Buffer.alloc(16);
        dir[0] = item.size >= 256 ? 0 : item.size;
        dir[1] = item.size >= 256 ? 0 : item.size;
        dir[2] = 0;
        dir[3] = 0;
        dir.writeUInt16LE(1, 4);
        dir.writeUInt16LE(32, 6);
        dir.writeUInt32LE(item.data.length, 8);
        dir.writeUInt32LE(dataOffset, 12);
        dirEntries.push(dir);
        dataOffset += item.data.length;
      }

      const icoBuf = Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.data)]);
      fs.writeFileSync(icoPath, icoBuf);
    }
  } catch (err) {
    console.warn('      [Warning] Could not auto-generate .ico:', err?.message || err);
  }

  return fs.existsSync(icoPath) ? icoPath : null;
}

async function main() {
  console.log('==========================================================');
  console.log('  EduSite Studio — Complete Windows PC Software Builder');
  console.log('==========================================================');

  // Ensure .ico and .png icons exist in public/ before Vite builds dist/
  const readyIcoPath = ensureDesktopIconsReady();
  if (args.includes('--icons-only')) {
    console.log('      Icons ready:', readyIcoPath);
    return;
  }

  // 1. Build frontend production bundle with relative asset paths (--base=./)
  console.log('\n[1/4] Building EduSite Studio production bundle (dist)...');
  run('npx vite build --base=./');

  // 2. Ensure Electron & Packaging tools are installed
  const missingPkgs = [];
  if (!hasPackage('electron')) missingPkgs.push('electron@^35.0.0');
  if (mode === 'installer' && !hasPackage('electron-builder')) {
    missingPkgs.push('electron-builder@^26.0.12');
  }
  if (mode === 'portable' && !hasPackage('@electron/packager')) {
    missingPkgs.push('@electron/packager@^18.3.6');
  }

  if (missingPkgs.length > 0) {
    console.log(`\n[2/4] Installing required desktop build tools (${missingPkgs.join(', ')})...`);
    run(`npm install -D ${missingPkgs.join(' ')} --legacy-peer-deps`);
  } else {
    console.log('\n[2/4] Desktop build tools already installed.');
  }

  if (mode === 'start') {
    console.log('\n[3/4] Launching EduSite Studio Desktop Application...');
    run('npx electron electron/main.cjs');
    return;
  }

  const electronVersion = getInstalledElectronVersion();
  console.log(`      Detected installed Electron runtime version: v${electronVersion}`);

  // Pre-populate winCodeSign-2.6.0 cache without macOS symlinks so non-Admin PowerShell never fails
  if (mode === 'installer') {
    ensureWinCodeSignCacheReady();
  }

  // 3. Stage clean minimal application directory
  const stageDir = path.join(rootDir, '.desktop-stage');
  console.log('\n[3/4] Preparing clean desktop staging directory...');
  if (fs.existsSync(stageDir)) {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
  fs.mkdirSync(stageDir, { recursive: true });

  // Copy dist/ and electron/
  fs.cpSync(path.join(rootDir, 'dist'), path.join(stageDir, 'dist'), { recursive: true });
  fs.cpSync(path.join(rootDir, 'electron'), path.join(stageDir, 'electron'), { recursive: true });

  const hasIco = Boolean(readyIcoPath && fs.existsSync(readyIcoPath));
  if (hasIco) {
    fs.copyFileSync(readyIcoPath, path.join(stageDir, 'icon.ico'));
  }

  // Write runtime package.json with full electron-builder NSIS Installer configuration
  const stagePkg = {
    name: 'edusite-studio',
    productName: 'EduSite Studio',
    version: '2.5.0',
    description: 'EduSite Studio — Offline Educational Website Builder & Static Multi-Page Generator',
    main: 'electron/main.cjs',
    author: {
      name: 'EduSite Studio',
      email: 'support@softdows.com'
    },
    homepage: 'https://softdows.com',
    license: 'MIT',
    devDependencies: {
      electron: electronVersion
    },
    build: {
      appId: 'com.softdows.edusitestudio',
      productName: 'EduSite Studio',
      copyright: 'Copyright © 2026 EduSite Studio',
      asar: false,
      directories: {
        output: path.join(rootDir, 'release')
      },
      files: ['dist/**/*', 'electron/**/*'],
      win: {
        target: [
          {
            target: 'nsis',
            arch: ['x64']
          }
        ],
        artifactName: 'EduSite-Studio-Setup-${version}.${ext}',
        ...(hasIco ? { icon: 'icon.ico' } : {})
      },
      nsis: {
        oneClick: false,
        perMachine: false,
        allowElevation: true,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true,
        shortcutName: 'EduSite Studio',
        uninstallDisplayName: 'EduSite Studio',
        runAfterFinish: true,
        ...(hasIco
          ? {
              installerIcon: 'icon.ico',
              uninstallerIcon: 'icon.ico',
              installerHeaderIcon: 'icon.ico'
            }
          : {})
      }
    }
  };
  fs.writeFileSync(path.join(stageDir, 'package.json'), JSON.stringify(stagePkg, null, 2), 'utf8');

  try {
    if (mode === 'portable') {
      console.log('\n[4/4] Packaging Portable Windows Application Folder...');
      const iconArg = hasIco ? ` --icon="${readyIcoPath}"` : '';
      run(
        `npx @electron/packager .desktop-stage "EduSite Studio" --platform=win32 --arch=x64 --electron-version=${electronVersion} --no-prune${iconArg} --out=release --overwrite`
      );
      const portablePath = path.join(rootDir, 'release', 'EduSite Studio-win32-x64', 'EduSite Studio.exe');
      console.log('\n==========================================================');
      console.log('  SUCCESS! Portable App Built!');
      console.log(`  Location: ${portablePath}`);
      console.log('==========================================================\n');
    } else {
      console.log('\n[4/4] Building Complete Windows Setup Installer (EduSite-Studio-Setup-2.5.0.exe)...');
      run('npx electron-builder --projectDir .desktop-stage --win nsis --x64 --publish never');
      const setupPath = path.join(rootDir, 'release', 'EduSite-Studio-Setup-2.5.0.exe');
      console.log('\n==========================================================');
      console.log('  SUCCESS! Complete Windows PC Software Installer Built!');
      console.log(`  Installer Location: ${setupPath}`);
      console.log('==========================================================\n');
    }
  } finally {
    if (fs.existsSync(stageDir)) {
      fs.rmSync(stageDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error('\n[ERROR] Desktop build failed:', err?.message || err);
  process.exit(1);
});
