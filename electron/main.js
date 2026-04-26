const { app, BrowserWindow, ipcMain, session, dialog, Menu, shell } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const Store = require('electron-store');
const fs = require('fs').promises;
const { spawn } = require('child_process');
const http = require('http');
const https = require('https');
const { URL } = require('url');

const store = new Store({
  name: 'warpfox-settings',
  encryptionKey: 'warpfox-secure-key-2024'
});

let mainWindow;
let vpnProcess = null;
let localProxyPort = 1080;

// VLESS сервера
const VLESS_SERVERS = [
  {
    id: 'moscow-1',
    name: 'Москва (Белый список 3) 🇷🇺',
    location: 'Москва, Россия',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.151.182.34:443?type=tcp&security=reality&pbk=WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE&fp=chrome&sni=sun6-20.userapi.com&sid=b8f9f01b',
    host: '45.151.182.34',
    port: 443,
    type: 'tcp',
    security: 'reality',
    sni: 'sun6-20.userapi.com',
    pbk: 'WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE',
    sid: 'b8f9f01b',
    fp: 'chrome',
  },
  {
    id: 'moscow-2',
    name: 'Москва (Белый список T2) 🇷🇺',
    location: 'Москва, Россия',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.151.182.34:443?type=tcp&security=reality&pbk=WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE&fp=chrome&sni=msk.t2.ru&sid=b8f9f01b',
    host: '45.151.182.34',
    port: 443,
    type: 'tcp',
    security: 'reality',
    sni: 'msk.t2.ru',
    pbk: 'WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE',
    sid: 'b8f9f01b',
    fp: 'chrome',
  },
  {
    id: 'moscow-3',
    name: 'Москва (Белый список Мегафон) 🇷🇺',
    location: 'Москва, Россия',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.151.182.34:443?type=tcp&security=reality&pbk=WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE&fp=chrome&sni=moscow.megafon.ru&sid=b8f9f01b',
    host: '45.151.182.34',
    port: 443,
    type: 'tcp',
    security: 'reality',
    sni: 'moscow.megafon.ru',
    pbk: 'WMy1KN-awWYkz-3jct8VM4qvCeK3ICvJj3wzam6pAyE',
    sid: 'b8f9f01b',
    fp: 'chrome',
  },
  {
    id: 'helsinki',
    name: 'Хельсинки 🇫🇮',
    location: 'Хельсинки, Финляндия',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.66.163.19:443?type=xhttp&encryption=none&path=%2F&host=&mode=auto&security=reality&pbk=CEdNI4wyGBJwgga3R91C4uQlF3Pack_KZWBLN_d8xWU&fp=chrome&sni=google.com&sid=983a',
    host: '45.66.163.19',
    port: 443,
    type: 'xhttp',
    security: 'reality',
    sni: 'google.com',
    pbk: 'CEdNI4wyGBJwgga3R91C4uQlF3Pack_KZWBLN_d8xWU',
    sid: '983a',
    fp: 'chrome',
  },
  {
    id: 'izmir',
    name: 'Измир 🇹🇷',
    location: 'Измир, Турция',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.12.143.15:443?type=tcp&security=reality&pbk=Vv9kj5P4TqlbVtzQo3XZYryt5gqZhj5_-Rrxc2q20kk&fp=chrome&sni=www.google.com&sid=65f10267&flow=xtls-rprx-vision',
    host: '45.12.143.15',
    port: 443,
    type: 'tcp',
    security: 'reality',
    sni: 'www.google.com',
    pbk: 'Vv9kj5P4TqlbVtzQo3XZYryt5gqZhj5_-Rrxc2q20kk',
    sid: '65f10267',
    fp: 'chrome',
  },
  {
    id: 'warsaw',
    name: 'Варшава 🇵🇱',
    location: 'Варшава, Польша',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.136.126.24:443?type=xhttp&encryption=none&path=%2F&host=&mode=auto&security=reality&pbk=q-3S8Ti62bz33J-ndBWaZe3cyIM7f2_KzkCt6cZbOyU&fp=chrome&sni=yahoo.com&sid=776ba31e',
    host: '45.136.126.24',
    port: 443,
    type: 'xhttp',
    security: 'reality',
    sni: 'yahoo.com',
    pbk: 'q-3S8Ti62bz33J-ndBWaZe3cyIM7f2_KzkCt6cZbOyU',
    sid: '776ba31e',
    fp: 'chrome',
  },
  {
    id: 'washington',
    name: 'Вашингтон 🇺🇸',
    location: 'Вашингтон, США',
    url: 'vless://988dd615-3e44-4efd-9f1d-f0415333b265@45.86.74.34:443?type=xhttp&encryption=none&path=%2F&host=&mode=auto&security=reality&pbk=xfnZ3LY3YHQJmj0QF2UVY9etH6yMMlLdluY2OUq0Mz4&fp=firefox&sni=google.com&sid=a847e348',
    host: '45.86.74.34',
    port: 443,
    type: 'xhttp',
    security: 'reality',
    sni: 'google.com',
    pbk: 'xfnZ3LY3YHQJmj0QF2UVY9etH6yMMlLdluY2OUq0Mz4',
    sid: 'a847e348',
    fp: 'firefox',
  },
];

// AdBlock
let adblockRules = new Set();
let adblockEnabled = true;
let currentVPNConfig = null;
let vpnConnected = false;

async function loadAdblockFilters(ses) {
  const ADBLOCK_FILTERS = [
    'https://easylist.to/easylist/easylist.txt',
    'https://easylist.to/easylist/easyprivacy.txt',
  ];
  
  for (const filterUrl of ADBLOCK_FILTERS) {
    try {
      const response = await fetch(filterUrl);
      const text = await response.text();
      const lines = text.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('!') && !trimmed.startsWith('[') && !trimmed.startsWith('#')) {
          if (trimmed.startsWith('||')) {
            const domain = trimmed.substring(2).split('^')[0].split('$')[0];
            if (domain && !domain.includes('*') && domain.includes('.')) {
              adblockRules.add(domain);
            }
          }
        }
      }
    } catch (error) {}
  }
  console.log(`[AdBlock] Loaded ${adblockRules.size} rules`);
}

function shouldBlockUrl(url) {
  if (!adblockEnabled) return false;
  try {
    const hostname = new URL(url).hostname;
    for (const rule of adblockRules) {
      if (hostname.includes(rule) || rule.includes(hostname)) return true;
    }
  } catch (e) {}
  return false;
}

function setupProxy(ses) {
  const proxySettings = store.get('proxySettings', { enabled: false });
  ses.setProxy({ proxyRules: '' }).catch(() => {});
  
  if (proxySettings.enabled) {
    const proxyRules = `socks5://127.0.0.1:${localProxyPort}`;
    ses.setProxy({ proxyRules, proxyBypassRules: '<local>' })
      .then(() => console.log('[Proxy] Configured:', proxyRules))
      .catch(err => console.error('[Proxy] Setup failed:', err));
  }
}

function connectToVPNServer(serverConfig) {
  return new Promise((resolve, reject) => {
    // В реальном приложении здесь запуск VLESS клиента
    // Сейчас эмулируем подключение
    console.log('[VPN] Connecting to:', serverConfig.name);
    
    // Сохраняем конфигурацию
    currentVPNConfig = serverConfig;
    vpnConnected = true;
    
    // Обновляем настройки прокси
    store.set('proxySettings', { enabled: true, mode: 'vpn', server: serverConfig });
    
    const ses = session.fromPartition('persist:warpfox');
    setupProxy(ses);
    
    resolve({ success: true, server: serverConfig });
  });
}

function disconnectVPN() {
  return new Promise((resolve) => {
    vpnConnected = false;
    currentVPNConfig = null;
    store.set('proxySettings', { enabled: false, mode: 'none' });
    
    const ses = session.fromPartition('persist:warpfox');
    ses.setProxy({ proxyRules: '' }).catch(() => {});
    
    console.log('[VPN] Disconnected');
    resolve({ success: true });
  });
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1024, minHeight: 768,
    frame: false, titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0f0f1a', symbolColor: '#74b9ff', height: 40 },
    webPreferences: {
      nodeIntegration: false, contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, partition: 'persist:warpfox',
      webviewTag: true,
    },
    icon: path.join(__dirname, '../public/icon.png'),
    backgroundColor: '#0f0f1a', show: false
  });

  const ses = session.fromPartition('persist:warpfox');
  
  loadAdblockFilters(ses);
  
  ses.webRequest.onBeforeRequest({ urls: ['*://*/*'] }, (details, callback) => {
    if (adblockEnabled && shouldBlockUrl(details.url)) {
      callback({ cancel: true });
      return;
    }
    callback({ cancel: false });
  });
  
  ses.webRequest.onBeforeSendHeaders({ urls: ['*://*/*'] }, (details, callback) => {
    if (vpnConnected) {
      delete details.requestHeaders['X-Forwarded-For'];
      delete details.requestHeaders['X-Real-IP'];
      delete details.requestHeaders['True-Client-IP'];
    }
    callback({ requestHeaders: details.requestHeaders });
  });
  
  ses.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(['notifications', 'media', 'geolocation'].includes(permission));
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../out/index.html'));
  }

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
};

// IPC Handlers
ipcMain.handle('window-minimize', () => mainWindow?.minimize());
ipcMain.handle('window-maximize', () => mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize());
ipcMain.handle('window-close', () => mainWindow?.close());

ipcMain.handle('get-vpn-servers', () => VLESS_SERVERS);
ipcMain.handle('connect-vpn', async (event, serverId) => {
  const server = VLESS_SERVERS.find(s => s.id === serverId);
  if (!server) return { success: false, error: 'Server not found' };
  return await connectToVPNServer(server);
});
ipcMain.handle('disconnect-vpn', () => disconnectVPN());
ipcMain.handle('get-vpn-status', () => ({
  connected: vpnConnected,
  server: currentVPNConfig,
  servers: VLESS_SERVERS,
}));

ipcMain.handle('set-adblock', (event, enabled) => { adblockEnabled = enabled; return true; });
ipcMain.handle('get-adblock-stats', () => ({ enabled: adblockEnabled }));

ipcMain.handle('get-proxy', () => store.get('proxySettings', { enabled: false }));
ipcMain.handle('set-proxy', (event, settings) => { store.set('proxySettings', settings); return true; });

ipcMain.handle('get-whitelist', () => store.get('whitelist', []));
ipcMain.handle('set-whitelist', (event, list) => { store.set('whitelist', list); return true; });
ipcMain.handle('get-bypass', () => store.get('bypassEnabled', false));
ipcMain.handle('set-bypass', (event, enabled) => { store.set('bypassEnabled', enabled); return true; });

ipcMain.handle('download-file', async (event, { url, filename }) => {
  const downloadsPath = store.get('downloadsPath') || app.getPath('downloads');
  const filePath = path.join(downloadsPath, filename);
  try {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    await fs.writeFile(filePath, Buffer.from(buffer));
    return { success: true, path: filePath, size: buffer.byteLength };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('open-external', (event, url) => shell.openExternal(url));

ipcMain.handle('get-history', (event, filter) => {
  const history = store.get('history', []);
  if (filter?.limit) return history.slice(0, filter.limit);
  return history;
});
ipcMain.handle('save-history', (event, item) => {
  const history = store.get('history', []);
  const existing = history.findIndex(h => h.url === item.url);
  if (existing !== -1) {
    history[existing] = { ...history[existing], ...item, lastVisited: new Date().toISOString(), visitCount: (history[existing].visitCount || 1) + 1 };
  } else {
    history.unshift({ ...item, id: Date.now(), visitCount: 1, firstVisited: new Date().toISOString(), lastVisited: new Date().toISOString() });
  }
  store.set('history', history.slice(0, 1000));
  return true;
});

ipcMain.handle('get-bookmarks', () => store.get('bookmarks', []));
ipcMain.handle('set-bookmarks', (event, bookmarks) => { store.set('bookmarks', bookmarks); return true; });

ipcMain.handle('get-downloads', () => store.get('downloads', []));
ipcMain.handle('save-download', (event, info) => {
  const downloads = store.get('downloads', []);
  downloads.unshift({ ...info, id: Date.now(), timestamp: new Date().toISOString() });
  store.set('downloads', downloads.slice(0, 100));
  return true;
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });