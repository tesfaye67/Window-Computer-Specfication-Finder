import { BrowserWindow as e, app as t, ipcMain as n } from "electron";
import r from "path";
import i from "systeminformation";
//#region electron/main.ts
var a = null;
function o() {
	a = new e({
		width: 1200,
		height: 800,
		webPreferences: {
			preload: r.join(t.getAppPath(), "dist-electron", "preload.mjs"),
			contextIsolation: !0,
			nodeIntegration: !1
		},
		backgroundColor: "#0a0a0f",
		titleBarStyle: "hidden",
		titleBarOverlay: {
			color: "#0a0a0f",
			symbolColor: "#4c8bf5"
		}
	}), a.webContents.openDevTools(), process.env.VITE_DEV_SERVER_URL ? a.loadURL(process.env.VITE_DEV_SERVER_URL) : a.loadFile(r.join(t.getAppPath(), "dist", "index.html"));
}
t.whenReady().then(() => {
	o(), n.handle("get-cpu-info", async () => await i.cpu()), n.handle("get-ram-info", async () => ({
		mem: await i.mem(),
		memLayout: await i.memLayout()
	})), n.handle("get-storage-info", async () => ({
		diskLayout: await i.diskLayout(),
		fsSize: await i.fsSize()
	})), n.handle("get-battery-info", async () => await i.battery()), n.handle("get-os-info", async () => await i.osInfo()), n.handle("get-gpu-info", async () => await i.graphics()), t.on("activate", () => {
		e.getAllWindows().length === 0 && o();
	});
}), t.on("window-all-closed", () => {
	process.platform !== "darwin" && t.quit();
});
//#endregion
