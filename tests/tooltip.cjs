// Run with node -r ts-node/register/transpile-only --test tests/tooltip.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const log = require("electron-log");
log.transports.file.level = false;
log.transports.console.level = false;
const Items = require("../models/Items").default;
const { fleaPrice, fleaQuote, getItemsPricePerSlot } = require("../utils");
const { seasonPrice } = require("../models/seasonPrices");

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
  assert.equal(sent[0].shortName, "БП");
  reader.onNewData("MOUSEMOVE\n");
  assert.equal(sent[1], null);
  assert.equal(reader.getHoveredItem(), null);
  await new Promise(resolve => setTimeout(resolve, 45));
  assert.equal(bounds.width, 0);
});
