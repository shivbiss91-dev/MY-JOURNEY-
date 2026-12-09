const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('myJourneyDesktop', {
  platform: process.platform,
  runtime: 'electron-webview',
});
