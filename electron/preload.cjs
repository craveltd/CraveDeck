const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("craveDesktop", {
  isDesktop: true,
  notify: (payload) => ipcRenderer.invoke("crave:notify", payload),
  onNavigate: (callback) => {
    const handler = (_event, route) => callback(route);
    ipcRenderer.on("crave:navigate", handler);
    return () => ipcRenderer.removeListener("crave:navigate", handler);
  },
});
