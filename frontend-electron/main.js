const { app, BrowserWindow, Tray, Menu } = require('electron');
const path = require('path');
const axios = require('axios');
const { generateToken } = require('./auth.js');

let tray, win;
const userId = "user123";
const token = generateToken(userId);

function createWindow() {
  win = new BrowserWindow({ width: 400, height: 300, show: false });
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  tray = new Tray(path.join(__dirname, 'icon.png'));
  tray.setToolTip('Sharing bandwidth...');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Dashboard', click: () => win.show() },
    { label: 'Quit', click: () => app.quit() }
  ]));

  setInterval(async () => {
    try {
      await axios.post('http://localhost:3000/report-usage', {
        userId, gb: 0.001
      }, { headers: { Authorization: `Bearer ${token}` }});
    } catch (err) {
      console.error('Usage report failed:', err.message);
    }
  }, 30000);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});