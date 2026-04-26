const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  minimize: () => ipcRenderer.invoke('window-minimize'),
  maximize: () => ipcRenderer.invoke('window-maximize'),
  close: () => ipcRenderer.invoke('window-close'),
  
  getVPNServers: () => ipcRenderer.invoke('get-vpn-servers'),
  connectVPN: (serverId) => ipcRenderer.invoke('connect-vpn', serverId),
  disconnectVPN: () => ipcRenderer.invoke('disconnect-vpn'),
  getVPNStatus: () => ipcRenderer.invoke('get-vpn-status'),
  
  setAdBlock: (enabled) => ipcRenderer.invoke('set-adblock', enabled),
  getAdBlockStats: () => ipcRenderer.invoke('get-adblock-stats'),
  
  getProxy: () => ipcRenderer.invoke('get-proxy'),
  setProxy: (settings) => ipcRenderer.invoke('set-proxy', settings),
  
  getWhitelist: () => ipcRenderer.invoke('get-whitelist'),
  setWhitelist: (list) => ipcRenderer.invoke('set-whitelist', list),
  getBypass: () => ipcRenderer.invoke('get-bypass'),
  setBypass: (enabled) => ipcRenderer.invoke('set-bypass', enabled),
  
  downloadFile: (url, filename) => ipcRenderer.invoke('download-file', { url, filename }),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  
  getHistory: (filter) => ipcRenderer.invoke('get-history', filter),
  saveHistory: (item) => ipcRenderer.invoke('save-history', item),
  
  getBookmarks: () => ipcRenderer.invoke('get-bookmarks'),
  setBookmarks: (bookmarks) => ipcRenderer.invoke('set-bookmarks', bookmarks),
  
  getDownloads: () => ipcRenderer.invoke('get-downloads'),
  saveDownload: (info) => ipcRenderer.invoke('save-download', info),
});