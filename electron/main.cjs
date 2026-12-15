const { app, BrowserWindow, shell, Menu, nativeImage } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

const STATIC_ASSET_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.svg',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.pdf',
  '.map'
]);

let serverInstance = null;
let serverOrigin = '';
let mainWindow = null;

function startOfflineStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let pathname = decodeURIComponent(parsedUrl.pathname);

        // Normalize nested route relative asset requests (e.g. /about/assets/... -> /assets/...)
        const assetsIdx = pathname.indexOf('/assets/');
        if (assetsIdx > 0) {
          pathname = pathname.slice(assetsIdx);
        }

        const safeRelPath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
        let filePath = path.join(distDir, safeRelPath);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }

        const reqExt = path.extname(filePath).toLowerCase();

        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          if (STATIC_ASSET_EXTENSIONS.has(reqExt)) {
            res.writeHead(404, {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store'
            });
            res.end('Asset Not Found');
            return;
          }
          // SPA fallback to index.html for navigation routes (/studio, /cms, /about/, etc.)
          filePath = path.join(distDir, 'index.html');
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        const data = fs.readFileSync(filePath);
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': data.length,
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        });
        res.end(data);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Offline Server Error');
      }
    });

    const preferredPorts = [45678, 45679, 45680, 0];
    let portIdx = 0;

    const tryListen = () => {
      const port = preferredPorts[portIdx];
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && portIdx < preferredPorts.length - 1) {
          portIdx++;
          tryListen();
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => {
        const address = server.address();
        serverInstance = server;
        serverOrigin = `http://127.0.0.1:${address.port}`;
        resolve(serverOrigin);
      });
    };

    tryListen();
  });
}

function resolveWindowIcon(distDir) {
  const candidates = [
    path.join(distDir, 'edusite-studio-icon.png'),
    path.join(distDir, 'edusite-studio-icon.ico'),
    path.join(distDir, 'assets', 'aistudio', 'EduSite_Icon_6a20a1df.png')
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const img = nativeImage.createFromPath(candidate);
        if (img && !img.isEmpty()) {
          return img;
        }
      }
    } catch {
      // try next candidate
    }
  }
  return undefined;
}

async function createWindow() {
  const distDir = path.join(__dirname, '../dist');
  let origin = '';
  try {
    origin = serverOrigin || (await startOfflineStaticServer(distDir));
  } catch (err) {
    console.error('Fallback to local file protocol:', err);
  }

  const windowIcon = resolveWindowIcon(distDir);

  if (process.platform === 'win32') {
    app.setAppUserModelId('com.softdows.edusitestudio');
  }

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: true,
    title: 'EduSite Studio — Offline Website Builder & CMS',
    ...(windowIcon ? { icon: windowIcon } : {}),
    backgroundColor: '#f8fafc',
    autoHideMenuBar: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow = win;
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });

  // Clear HTTP disk cache from previous builds while preserving IndexedDB, localStorage, and origin storage
  try {
    await win.webContents.session.clearCache();
  } catch {
    // ignore session cleanup errors
  }

  const menuTemplate = [
    {
      label: 'EduSite Studio',
      submenu: [
        {
          label: 'Studio Workspace (All Websites)',
          accelerator: 'CmdOrCtrl+1',
          click: () => {
            if (origin) win.loadURL(`${origin}/studio`);
          }
        },
        {
          label: 'Website Editor Dashboard (CMS)',
          accelerator: 'CmdOrCtrl+2',
          click: () => {
            if (origin) win.loadURL(`${origin}/cms`);
          }
        },
        {
          label: 'Live Website Preview (Home)',
          accelerator: 'CmdOrCtrl+3',
          click: () => {
            if (origin) win.loadURL(`${origin}/`);
          }
        },
        { type: 'separator' },
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            win.reload();
          }
        },
        {
          label: 'Developer Tools (DevTools)',
          accelerator: 'CmdOrCtrl+Shift+I',
          click: () => {
            win.webContents.toggleDevTools();
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'Alt+F4',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  if (origin) {
    win.loadURL(`${origin}/studio`).catch(() => {
      win.loadFile(path.join(distDir, 'index.html'));
    });
  } else {
    win.loadFile(path.join(distDir, 'index.html'));
  }

  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  // Open external links in system browser while allowing local loopback navigation
  win.webContents.on('will-navigate', (event, url) => {
    if (
      (url.startsWith('http://') || url.startsWith('https://')) &&
      (!origin || !url.startsWith(origin))
    ) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (
      (url.startsWith('http://') || url.startsWith('https://')) &&
      (!origin || !url.startsWith(origin))
    ) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow().catch((err) => {
      console.error('Failed to create window:', err);
    });
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow().catch(() => {});
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (serverInstance) {
    try {
      serverInstance.close();
    } catch {}
  }
  if (process.platform !== 'darwin') app.quit();
});
