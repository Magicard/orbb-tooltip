import { app, BrowserWindow, Menu, Tray } from "electron";
import log from "electron-log";
import { translate } from "../../models/i18n";
import IpcConstants from "../../models/IpcConstants";
import { Language } from "../../models/UserConfig";

// Closing or minimizing the main window leaves the app in the tray, with the
// overlay still working. Exit in the tray menu (or any app.quit()) ends it.
export default class AppTray {
  // Held here because Electron removes the icon of a collected Tray
  private tray: Tray | null = null;
  private quitting = false;

  constructor(private getWindow: () => BrowserWindow, iconPath: string, lang: Language) {
    app.on("before-quit", () => {
      this.quitting = true;
    });
    try {
      this.tray = new Tray(iconPath);
      this.tray.setToolTip("ORBB ToolTip");
      this.tray.on("click", () => this.showWindow());
      this.setLanguage(lang);
    } catch (error) {
      log.error("Tray icon unavailable, closing the window will quit", error);
      this.tray = null;
    }
  }

  setLanguage(lang: Language): void {
    this.tray?.setContextMenu(
      Menu.buildFromTemplate([
        { label: translate(lang, "Open ORBB ToolTip"), click: () => this.showWindow() },
        { label: translate(lang, "Settings"), click: () => this.openSettings() },
        { type: "separator" },
        { label: translate(lang, "Exit"), click: () => app.quit() },
      ])
    );
  }

  // For every main window, including the one Frameless Mode replaces it with
  attach(win: BrowserWindow): void {
    win.on("close", (event) => {
      if (this.quitting) return;
      if (!this.tray) {
        app.quit();
        return;
      }
      event.preventDefault();
      win.hide();
    });
    win.on("minimize", () => {
      if (this.tray) win.hide();
    });
  }

  showWindow(): void {
    const win = this.getWindow();
    if (!win || win.isDestroyed()) return;
    // Hidden by minimizing: showing alone would leave it minimized
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  }

  private openSettings(): void {
    this.showWindow();
    this.getWindow().webContents.send(IpcConstants.OpenSettings);
  }
}
