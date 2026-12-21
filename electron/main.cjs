const {
  app,
  BrowserWindow,
  Menu,
  Notification,
  Tray,
  ipcMain,
  nativeImage,
  shell,
} = require("electron");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const DEV_URL = process.env.ELECTRON_START_URL;
const APP_PORT = 47831;
const DIST = path.join(__dirname, "..", "dist");
const ICON = path.join(__dirname, "..", DEV_URL ? "public" : "dist", "favicon.ico");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

let mainWindow = null;
let tray = null;
let quitting = false;

app.setAppUserModelId("com.crave.deck");

// Serves the built app from this computer only, so the app keeps
// one stable address and its saved data survives restarts.
function startLocalServer() {
  return new Promise((resolve) => {
    const server = http.createServer((request, response) => {
      try {
        const pathname = decodeURIComponent((request.url || "/").split("?")[0]);
        let file = path.normalize(path.join(DIST, pathname));

        if (file !== DIST && !file.startsWith(DIST + path.sep)) {
          response.writeHead(403);
          response.end();
          return;
        }

        if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
          file = path.join(DIST, "index.html");
        }

        const stream = fs.createReadStream(file);
        stream.on("error", () => response.destroy());
        response.writeHead(200, {
          "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        });
        stream.pipe(response);
      } catch {
        response.writeHead(400);
        response.end();
      }
    });

    server.once("error", () => {
      server.listen(0, "127.0.0.1", () => resolve(server.address().port));
    });
    server.listen(APP_PORT, "127.0.0.1", () => resolve(APP_PORT));
  });
}

function showWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1100,
    minHeight: 700,
    title: "Crave Deck",
    backgroundColor: "#ffffff",
    icon: ICON,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once("ready-to-show", () => mainWindow.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  // Closing the window keeps Crave Deck running in the tray,
  // so new-order alerts still arrive.
  mainWindow.on("close", (event) => {
    if (!quitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  if (DEV_URL) {
    await mainWindow.loadURL(DEV_URL);
  } else {
    const port = await startLocalServer();
    await mainWindow.loadURL("http://127.0.0.1:" + port + "/");
  }
}

function sendNotification(payload) {
  const data = payload && typeof payload === "object" ? payload : {};
  const route = typeof data.route === "string" && data.route.startsWith("/") ? data.route : null;

  const notification = new Notification({
    title: String(data.title || "Crave Deck").slice(0, 120),
    body: String(data.body || "").slice(0, 300),
    icon: ICON,
  });

  notification.on("click", () => {
    showWindow();
    if (route && mainWindow) mainWindow.webContents.send("crave:navigate", route);
  });

  notification.show();

  if (mainWindow && !mainWindow.isFocused()) mainWindow.flashFrame(true);
}

function createTray() {
  const icon = nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip("Crave Deck");
  tray.on("click", showWindow);

  const items = [
    { label: "Open Crave Deck", click: showWindow },
    {
      label: "Send test notification",
      click: () =>
        sendNotification({
          title: "New order waiting",
          body: "CRV-4821 · Jollof Rice × 2 · ₦12,400",
          route: "/orders",
        }),
    },
    { type: "separator" },
  ];

  if (app.isPackaged) {
    items.push({
      label: "Start with Windows",
      type: "checkbox",
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => app.setLoginItemSettings({ openAtLogin: item.checked }),
    });
    items.push({ type: "separator" });
  }

  items.push({
    label: "Quit Crave Deck",
    click: () => {
      quitting = true;
      app.quit();
    },
  });

  tray.setContextMenu(Menu.buildFromTemplate(items));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", showWindow);

  app.whenReady().then(async () => {
    ipcMain.handle("crave:notify", (_event, payload) => sendNotification(payload));
    createTray();
    await createWindow();
  });

  app.on("before-quit", () => {
    quitting = true;
  });

  app.on("window-all-closed", () => {
    // stay alive in the tray
  });
}
