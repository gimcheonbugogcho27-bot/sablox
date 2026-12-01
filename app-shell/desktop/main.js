const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const URL = 'https://sablox.onrender.com';

const offline = `data:text/html;charset=utf-8,${encodeURIComponent(
  '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#0b0f1e;color:#fff;font-family:system-ui;text-align:center">' +
  '<div><h1>SABLOX</h1><p>인터넷에 연결할 수 없어요.<br>연결을 확인하면 자동으로 다시 시도해요.</p></div></body>'
)}`;

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 500,
    backgroundColor: '#0b0f1e', title: 'SABLOX',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadURL(URL);
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(URL)) shell.openExternal(url);
    return { action: url.startsWith(URL) ? 'allow' : 'deny' };
  });
  win.webContents.on('did-fail-load', (_e, code, _d, _u, isMain) => {
    if (!isMain || code === -3) return;
    win.loadURL(offline);
    setTimeout(() => win.loadURL(URL), 5000);
  });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
