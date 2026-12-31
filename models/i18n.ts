// Interface text and name selection for the two supported languages. The
// English text is the key, so a missing entry is a type error, not a blank.
import Item, { ItemTask } from "./Item";
import { Language } from "./UserConfig";
import { numberWithCommas } from "../utils";

const RU = {
  // Overlay
  "Old quote": "Старая цена",
  "lvl {n}": "ур. {n}",
  "/slot": "/слот",
  "Unavailable on Flea": "Недоступно на барахолке",
  "+{n} more": "ещё {n}",
  "(later)": "(позже)",
  ARMOR: "БРОНЯ",
  DMG: "УРОН",

  // Main window
  "Initial Screen Calibration Needed": "Требуется калибровка экрана",
  "Please press F6 to start the screen scanning configuration process. This is a simple 30 second process to calibrate the OCR for your screen.":
    "Нажмите F6, чтобы начать настройку сканирования. Калибровка распознавания под ваш экран займёт около 30 секунд.",
  "Fetching Item Prices from Database": "Загрузка цен на предметы",
  "Fetching Items from Database Failed": "Не удалось загрузить предметы",
  "Please try restarting the application and trying again or try again later.":
    "Перезапустите приложение или повторите попытку позже.",
  "Screen Configuration Initializing": "Подготовка к калибровке",
  "Screen Configuration Started": "Калибровка началась",
  "Please hover over any item with the item's tooltip visible as shown below then press F6.":
    "Наведите курсор на любой предмет, чтобы появилась его подсказка, как показано ниже, и нажмите F6.",
  "Scanning Single Row Dimensions": "Определение размеров строки",
  "DON'T MOVE YOUR MOUSE": "НЕ ДВИГАЙТЕ МЫШЬ",
  "Configuration Complete": "Калибровка завершена",
  "PLEASE RESTART THIS APPLICATION TO SAVE CHANGES (TRAY ICON > EXIT, THEN START IT AGAIN)":
    "ПЕРЕЗАПУСТИТЕ ПРИЛОЖЕНИЕ, ЧТОБЫ ПРИМЕНИТЬ ИЗМЕНЕНИЯ (ЗНАЧОК В ТРЕЕ > ВЫХОД, ЗАТЕМ ЗАПУСК)",
  "If you are still running into issues, open an issue on GitHub (Settings > help).":
    "Если проблема осталась, сообщите о ней на GitHub (Настройки > Справка).",
  "LVL {n}": "УР. {n}",
  "Calibrate the tooltip scanner (F6)": "Калибровка сканера подсказок (F6)",
  "Search log": "Журнал поиска",
  "click a row to remove it": "нажмите на строку, чтобы удалить",
  "Hover an item in the game with the tooltip open and it lands here.":
    "Наведите курсор на предмет в игре, и он появится здесь.",
  "Market total": "Барахолка, всего",
  "Trader total": "Торговцы, всего",
  "Last scanned (F3 removes, F4 adds one)":
    "Последний предмет (F3 — удалить, F4 — добавить ещё один)",
  "Lowest value (F2 removes)": "Самый дешёвый (F2 — удалить)",
  "Click to remove": "Нажмите, чтобы удалить",
  Market: "Барахолка",
  Trader: "Торговец",
  "n/a": "нет",

  // Tray menu
  "Open ORBB ToolTip": "Открыть ORBB ToolTip",
  Exit: "Выход",

  // Settings
  Settings: "Настройки",
  Help: "Справка",
  "Close settings": "Закрыть настройки",
  "Keyboard Shortcuts": "Горячие клавиши",
  "Toggle main window visibility": "Показать или скрыть главное окно",
  "Delete lowest value item": "Удалить самый дешёвый предмет",
  "Delete last scanned item": "Удалить последний предмет",
  "Add +1 to last scanned item count": "Добавить +1 к последнему предмету",
  "Start scanning calibration": "Начать калибровку",
  "Need help?": "Нужна помощь?",
  "For help or more info about the project, see": "Помощь и сведения о проекте:",
  "Made by Sammer": "Автор: Sammer",
  "Sound Effects": "Звуковые эффекты",
  "Play a sound when items are scanned": "Звук при сканировании предмета",
  Volume: "Громкость",
  "Enable Tooltips": "Включить подсказки",
  "Show item price tooltips when hovering over items in-game":
    "Показывать цену при наведении на предмет в игре",
  "Frameless Mode": "Окно без рамки",
  "Hide the window frame and title bar": "Скрыть рамку и заголовок окна",
  "Always On Top": "Поверх всех окон",
  "Keep the application window above all other windows. Toggle off and on to force refresh.":
    "Держать окно приложения поверх остальных. Если не сработало, выключите и включите снова.",
  "Tarkov Market API Key": "API-ключ Tarkov Market",
  "Enter your Tarkov Market API key (optional)":
    "Введите ключ Tarkov Market (необязательно)",
  "Enter API key...": "Введите ключ...",
  "Please enter an API key": "Введите API-ключ",
  "✓ API key validated and items updated!": "✓ Ключ принят, предметы обновлены",
  "✗ Invalid API key": "✗ Неверный API-ключ",
  "✗ Validation failed - please try again": "✗ Проверка не удалась, попробуйте ещё раз",
  "✓ API key cleared - using Tarkov.dev fallback":
    "✓ Ключ удалён, используются данные Tarkov.dev",
  "✗ Failed to clear API key": "✗ Не удалось удалить ключ",
  "Game Mode": "Режим игры",
  "Which flea market to price from: regular PvP, the seasonal PvP wipe, or PvE (tarkov.dev data only)":
    "Цены какой барахолки показывать: обычный PvP, сезонный PvP или PvE (только данные tarkov.dev)",
  PvP: "PvP",
  "Season PvP": "Сезон PvP",
  PvE: "PvE",
  "Show Price Per Slot": "Цена за слот",
  "Tooltips always show what the whole item sells for; this adds the value per inventory slot for items bigger than 1x1":
    "Кроме полной цены показывать цену за один слот для предметов больше 1x1",
  "Search Sensitivity": "Точность поиска",
  "Lower = more results (potentially wrong), Higher = more accurate results (fewer matches)":
    "Меньше — больше результатов, но возможны ошибки. Больше — точнее, но совпадений меньше.",
  "Border Color Override": "Цвет рамки подсказки",
  "Override the default border color used for scanning (RGB values 0-255,":
    "Цвет рамки, по которому сканер ищет подсказку (RGB 0-255,",
  "requires restart": "нужен перезапуск",
  Red: "Красный",
  Green: "Зелёный",
  Blue: "Синий",
  "Main Window Toggle (F1)": "Главное окно (F1)",
  "Delete Lowest Item (F2)": "Удалить самый дешёвый (F2)",
  "Delete the lowest value item from the list": "Удалить из списка самый дешёвый предмет",
  "Delete Last Item (F3)": "Удалить последний (F3)",
  "Delete the most recently scanned item": "Удалить последний отсканированный предмет",
  "Increment Last Item (F4)": "Добавить к последнему (F4)",
  "Add +1 to the most recently scanned item count":
    "Добавить +1 к количеству последнего предмета",
  "Screen Calibration (F6)": "Калибровка экрана (F6)",
  "Start the scanning calibration process": "Начать калибровку сканирования",
};

export type TextKey = keyof typeof RU;

export function translate(lang: Language, key: TextKey, n?: number): string {
  const text = lang === "ru" ? RU[key] : key;
  return n === undefined ? text : text.replace("{n}", String(n));
}

// "12,345" reads as a decimal in Russian, which groups with a space
export function formatNumber(lang: Language, value: number): string {
  const text = String(numberWithCommas(value ?? 0));
  return lang === "ru" ? text.replace(/,/g, "\u00a0") : text;
}

// Names come from tarkov.dev in both languages. English is the fallback for
// anything it has no Russian name for, or if that download failed.
export function itemShortName(lang: Language, item: Pick<Item, "shortName" | "ruShortName">): string {
  return (lang === "ru" && item.ruShortName) || item.shortName;
}

export function traderName(lang: Language, trader?: Item["prices"]["trader"]): string {
  return (lang === "ru" && trader?.ruName) || trader?.name || "";
}

export function taskName(lang: Language, task: Pick<ItemTask, "task" | "ruTask">): string {
  return (lang === "ru" && task.ruTask) || task.task;
}
