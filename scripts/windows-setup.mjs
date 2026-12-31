// Package an already-built Electron Forge folder, including the two rebuilt helpers.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";

const app = resolve(process.argv[2] || "out/ORBBToolTip-win32-x64");
const output = resolve("out/setup");
const redist = resolve(process.argv[3] || "out/VC_redist.x64.exe");
// The release workflow passes the tag, e.g. 1.5.2-ru.1 (1.5.2.1 as a file version)
const version = process.env.ORBB_VERSION || "1.5.2-ru.1";
const parts = /^(\d+\.\d+\.\d+)-ru\.(\d+)$/.exec(version);
if (!parts) throw Error("Unexpected version " + version);
const digest = path => createHash("sha256").update(readFileSync(path)).digest("hex");
if (digest(redist) !== "cc0ff0eb1dc3f5188ae6300faef32bf5beeba4bdd6e8e445a9184072096b713b") {
  throw Error("Expected Microsoft's Visual C++ 14.44.35211 x64 redistributable");
}
for (const file of ["ORBBToolTip.exe", "resources/app.asar", "resources/ocr/configure_screen.exe",
  "resources/ocr/ocr_cpp.exe", "resources/ocr/eng.traineddata", "resources/ocr/rus.traineddata"]) {
  if (!existsSync(join(app, file))) throw Error("Missing " + file);
}
if (!readFileSync(join(app, "resources/ocr/ocr_cpp.exe")).includes("--check-languages")) {
  throw Error("Rebuild ocr_cpp from the Russian branch before packaging");
}

// Remove only the shipped files on uninstall. Preserve user settings and logs.
mkdirSync(output, { recursive: true });
const commands = [];
function listFiles(dir) {
  for (const entry of readdirSync(join(app, dir), { withFileTypes: true })) {
    if (/["$\r\n]/.test(entry.name) || entry.isSymbolicLink()) throw Error(entry.name);
    const path = join(dir, entry.name);
    if (entry.isDirectory()) listFiles(path);
    commands.push(`${entry.isDirectory() ? "RMDir" : "Delete"} "$INSTDIR\\app\\${path.replaceAll("/", "\\")}"`);
  }
}
listFiles("");
writeFileSync(join(output, "uninstall.nsh"), commands.join("\n"));
const prefix = process.platform === "win32" ? "/" : "-";
execFileSync("makensis", [
  prefix + "DAPP=" + app, prefix + "DOUTPUT=" + output, prefix + "DREDIST=" + redist,
  prefix + "DVERSION=" + version, prefix + "DFILEVERSION=" + parts[1] + "." + parts[2],
  resolve("scripts/windows-setup.nsi"),
], { stdio: "inherit" });
const name = "ORBBToolTip-RU-Setup-x64.exe";
writeFileSync(join(output, name + ".sha256"), digest(join(output, name)) + "  " + name + "\n");
