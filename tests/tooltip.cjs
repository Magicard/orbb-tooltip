// Run with node -r ts-node/register/transpile-only --test tests/tooltip.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const log = require("electron-log");
log.transports.file.level = false;
log.transports.console.level = false;
const Items = require("../models/Items").default;
const { fleaPrice, fleaQuote, getItemsPricePerSlot } = require("../utils");
const { seasonPrice } = require("../models/seasonPrices");
const { formatNumber, itemShortName, taskName, traderName, translate } = require("../models/i18n");
const { getLanguage } = require("../models/UserConfig");

function catalog() {
  const items = new Items();
  items.items = [
    ["gpu", "Graphics card", "GPU", "Видеокарта", "GPU"],
    ["power", "Power supply unit", "PSU", "Блок питания", "БП"],
    ["rifle", "Colt M4A1 5.56x45 assault rifle", "M4A1", "Штурмовая винтовка Colt M4A1 5.56x45", "M4A1"],
    ["rifle2", "M4A1 default", "M4A1", "Штурмовая винтовка Colt M4A1 5.56x45 По умолчанию", "M4A1"],
    ["pack", "Cartridge pack", "pack", "Пачка патронов", "Пачка"],
    ["other", "Other pack", "pack", "Пачка патронов", "Пачка"],
    ["key", "Backup hideout key", "Hideout", "Ключ от запасного убежища", "Убежище"],
  ].map(([id, name, shortName, ruName, ruShortName]) => ({ id, name, shortName, ruName, ruShortName }));
  items.initializeSearchIndex();
  return items;
}

test("bilingual full names, mixed scripts, OCR repairs and trader price lines", () => {
  const items = catalog();
  for (const text of ["Graphics card", "ВИДЕОКАРТА", "GPU", "Видеокарта ₽12 000", "Видеокарта €305", "Видеoкартa", "Видеокрта"]) {
    assert.equal(items.search(text, 50)?.id, "gpu", text);
  }
  assert.equal(items.search("  Блок   питания  Р250", 50)?.id, "power");
  assert.equal(items.search("Штурмовая винтовка Colt М4А1 5.56х45", 50)?.id, "rifle");
  assert.equal(items.search("Штурмовая винтовка Colt M4A1 5.56x45 По умолчанию", 50)?.id, "rifle2");
});

test("a trader's refusal or a detached price sign after the name is ignored", () => {
  const items = catalog();
  const note = "Торговец не покупает этот предмет";
  assert.equal(items.search(`Видеокарта ${note}`, 50)?.id, "gpu");
  assert.equal(items.search("Штурмовая винтовка Colt M4A1 5.56x45 Торговeц нe пoкупаeт этот предмет", 50)?.id, "rifle");
  assert.equal(items.search("Блок питания Торговец не покупаст этот", 50)?.id, "power");
  assert.equal(items.search("Блок питания Р 55 158", 50)?.id, "power");
  // A leftover fragment is still not enough to guess from
  for (const text of [note, `card) ${note}`, `Graphics ${note}`]) {
    assert.equal(items.search(text, 0), null, text);
  }
});

test("unidentified menu text and duplicate IDs do not choose a variant", () => {
  const items = catalog();
  for (const text of ["HIDEOUT", "Убежище", "stash", "Схрон", "Пачка патронов", "M4A1", "Пачка", "pack", "БП", "12345", "Неверная вещь GPU"]) {
    assert.equal(items.search(text, 50), null, text);
  }
});

test("native seasonal quotes, stale data and RUB comparisons", () => {
  const data = {
    items: { eur: { buyFromTrader: [{ currency: "RUB", price: 184 }] },
      gpu: { avg24hPrice: 99999, lastLowPrice: 1 } },
    fleaMarket: { allowedCurrencies: ["EUR"] },
  };
  const feed = { data: { currencies: { EUR: "eur" }, prices: {
    gpu: { EUR: { avg24hPrice: 205, lastLowPrice: 210, lastScan: "2020-01-01" } },
  } } };
  const quote = seasonPrice("gpu", data, feed);
  assert.equal(quote.symbol, "€");
  assert.equal(quote.stale, true);
  const item = { prices: { ...quote, trader: { price: 8420 } }, availableOnFleaMarket: true, slots: 2 };
  assert.equal(fleaQuote(item), 205);
  assert.equal(fleaPrice(item), 37720);
  assert.equal(getItemsPricePerSlot(item), 18860);
  delete feed.data.prices.gpu;
  assert.equal(seasonPrice("gpu", data, feed), null);
  data.fleaMarket.allowedCurrencies = ["USD", "RUB"];
  assert.equal(seasonPrice("gpu", data), null);
});

test("season ignores optional API key, refresh replaces prices and names, failed translation preserves cached names", async (t) => {
  const items = new Items();
  items.getItemTasksMap = async () => null;
  const original = global.fetch;
  t.after(() => { global.fetch = original; });
  let price = 420;
  let alias = "Видеокарта";
  global.fetch = async (url) => {
    assert.ok(url.startsWith("https://json.tarkov.dev/pvp-season/"));
    const name = url.split("/").pop();
    if (!alias && name === "items_ru") throw Error("offline");
    const responses = {
      items: { items: { a: { id: "a", width: 1, height: 1, types: [] } }, fleaMarket: { allowedCurrencies: ["RUB"] } },
      items_en: { "a Name": "Graphics card", "a ShortName": "GPU" },
      items_ru: { "a Name": alias },
      traders: {}, traders_en: {},
      prices: { prices: { a: { RUB: { avg24hPrice: price, lastScan: new Date().toISOString() } } } },
    };
    return { ok: true, json: async () => ({ data: responses[name] }) };
  };
  await items.fetchItems("ignored", "pvp-season");
  assert.equal(items.search(alias).prices.avgDay, 420);
  price = 456;
  alias = null;
  await items.fetchItems("ignored", "pvp-season");
  assert.equal(items.search("Видеокарта").prices.avgDay, 456);
  alias = "Проверка обновления";
  await items.fetchItems("ignored", "pvp-season");
  assert.equal(items.search(alias).id, "a");
  assert.equal(items.search("Видеокарта"), null);
  assert.equal(items.search("Graphics card").id, "a");
});

test("trader, quest and hideout names load in both languages and fall back to English", async (t) => {
  const original = global.fetch;
  t.after(() => { global.fetch = original; });
  let offline = false;
  const responses = {
    items: { items: { a: { id: "a", width: 1, height: 1, types: [], sellToTrader: [{ trader: "m", priceRUB: 11519 }] } } },
    items_en: { "a Name": "AK-74M rifle", "a ShortName": "AK-74M" },
    items_ru: { "a Name": "Автомат АК-74М", "a ShortName": "АК-74М" },
    traders: { m: { id: "m", name: "m Nickname" } },
    traders_en: { "m Nickname": "Mechanic" }, traders_ru: { "m Nickname": "Механик" },
    tasks: { tasks: { q: { id: "q", name: "q name", objectives: [{ type: "giveItem", items: ["a", "b"], count: 1 }] } } },
    tasks_en: { "q name": "The Punisher - Part 5" }, tasks_ru: { "q name": "Каратель. Часть 5" },
    hideout: { h: { id: "h", name: "area", levels: [{ id: "h1", level: 2, itemRequirements: [{ item: "a", count: 3 }] }] } },
    hideout_en: { area: "Workbench" }, hideout_ru: { area: "Верстак" },
  };
  global.fetch = async (url) => {
    const name = url.split("/").pop();
    if (offline && name.endsWith("_ru")) throw Error("offline");
    return { ok: true, json: async () => ({ data: responses[name] }) };
  };
  const load = async () => {
    const items = new Items();
    await items.fetchItems();
    await items.attachItemTasks(items.getItemTasksMap("regular"), items.fetchGeneration);
    return items;
  };
  const names = (item, lang) => [itemShortName(lang, item), traderName(lang, item.prices.trader), ...item.tasks.map(task => taskName(lang, task))];
  const english = ["AK-74M", "Mechanic", "The Punisher - Part 5 (any of 2)", "Workbench 2"];
  const item = (await load()).getItemById("a");
  assert.deepEqual(names(item, "ru"), ["АК-74М", "Механик", "Каратель. Часть 5 (любой из 2)", "Верстак 2"]);
  assert.deepEqual(names(item, "en"), english);
  offline = true;
  const items = await load();
  assert.deepEqual(names(items.getItemById("a"), "ru"), english);
  // The failed download is retried rather than cached for the session
  offline = false;
  await items.fetchItems();
  await items.attachItemTasks(items.getItemTasksMap("regular"), items.fetchGeneration);
  assert.equal(taskName("ru", items.getItemById("a").tasks[1]), "Верстак 2");
});

test("closing or minimizing hides to the tray, Exit quits, and without a tray closing quits", (t) => {
  const { EventEmitter } = require("node:events");
  const key = require.resolve("electron");
  const old = require.cache[key];
  t.after(() => { if (old) require.cache[key] = old; else delete require.cache[key]; });
  let menu, trayFails = false, quits = 0;
  const app = Object.assign(new EventEmitter(), { quit: () => { quits++; app.emit("before-quit"); } });
  class Tray extends EventEmitter {
    constructor() { super(); if (trayFails) throw Error("no tray"); }
    setToolTip() {}
    setContextMenu(value) { menu = value; }
  }
  require.cache[key] = { exports: { app, Tray, Menu: { buildFromTemplate: (template) => template } } };
  const AppTray = require("../main/services/tray").default;
  const start = () => {
    const calls = [];
    const win = Object.assign(new EventEmitter(), { minimized: false, isDestroyed: () => false,
      isMinimized: () => win.minimized, webContents: { send: (channel) => calls.push(channel) } });
    for (const name of ["hide", "show", "focus", "restore"]) win[name] = () => calls.push(name);
    const tray = new AppTray(() => win, "icon.ico", "ru");
    tray.attach(win);
    const close = () => { let prevented = false; win.emit("close", { preventDefault: () => { prevented = true; } }); return prevented; };
    return { calls, win, tray, close };
  };
  const { calls, win, tray, close } = start();
  assert.equal(close(), true);
  win.emit("minimize");
  assert.deepEqual(calls.splice(0), ["hide", "hide"]);
  win.minimized = true;
  menu.find(item => item.label === "Настройки").click();
  assert.deepEqual(calls.splice(0), ["restore", "show", "focus", "open-settings"]);
  tray.setLanguage("en");
  assert.deepEqual(menu.map(item => item.label), ["Open ORBB ToolTip", "Settings", undefined, "Exit"]);
  assert.equal(quits, 0);
  menu.find(item => item.label === "Exit").click();
  assert.equal(quits, 1);
  assert.equal(close(), false);
  trayFails = true;
  assert.equal(start().close(), false);
  assert.equal(quits, 2);
});

test("language setting, placeholders and number grouping", () => {
  assert.equal(getLanguage({}), "ru");
  assert.equal(getLanguage({ language: "en" }), "en");
  assert.equal(translate("ru", "lvl {n}", 25), "ур. 25");
  assert.equal(translate("en", "+{n} more", 3), "+3 more");
  assert.equal(formatNumber("ru", 1234567), "1\u00a0234\u00a0567");
  assert.equal(formatNumber("en", 11519), "11,519");
});

test("UTF-8 lines survive chunking, stale cursor reads are ignored and movement clears the overlay", async (t) => {
  const key = require.resolve("electron");
  const old = require.cache[key];
  const screen = {
    getCursorScreenPoint: () => ({ x: 42, y: 55 }),
    getDisplayNearestPoint: () => ({ scaleFactor: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 } }),
  };
  require.cache[key] = { exports: { screen, BrowserWindow: class {} } };
  t.after(() => { if (old) require.cache[key] = old; else delete require.cache[key]; });
  const OCR = require("../models/OCRProcess").default;
  const reader = new OCR(catalog(), { isVisible: () => false });
  const sent = [];
  let bounds;
  reader.getMousePos = screen.getCursorScreenPoint;
  reader.tooltipWindow = {
    isDestroyed: () => false, webContents: { send: (_, item) => sent.push(item) },
    setPosition: () => {}, setBounds: (value) => { bounds = value; },
  };
  reader.onNewData("IGNORE||CONFIG FILE FOUND\nВидеокарта||40,40\nБлок пи");
  assert.equal(sent.length, 0);
  reader.onNewData("тания||42,55\r\n");
  // Both names are sent: the overlay picks one by the language setting
  assert.equal(itemShortName("ru", sent[0]), "БП");
  assert.equal(itemShortName("en", sent[0]), "PSU");
  reader.onNewData("MOUSEMOVE\n");
  assert.equal(sent[1], null);
  assert.equal(reader.getHoveredItem(), null);
  await new Promise(resolve => setTimeout(resolve, 45));
  assert.equal(bounds.width, 0);
});
