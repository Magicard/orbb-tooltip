// Judge a clamscan --allmatch log. ClamAV flags the official Electron 32.1.2
// electron.exe as Win.Packed.Mikey-9859688-0, a false positive that our copy of
// it inherits. Accept only that, and only once our copy is shown to be the
// official program with nothing but its resources (icon, name) changed.
// Usage: check-scan.mjs <log> <ORBBToolTip.exe> <official electron.exe>
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const [log, ours, official] = process.argv.slice(2);
const expected = /[\\/](ORBBToolTip|ORBBToolTip-RU-Setup-x64)\.exe: Win\.Packed\.Mikey-9859688-0 FOUND$/;

const lines = readFileSync(log, "utf8").split(/\r?\n/);
if (!lines.some(line => /^Scanned files: [1-9]/.test(line))) throw Error("The scan did not complete");
const found = lines.filter(line => line.endsWith(" FOUND"));
const unexpected = found.filter(line => !expected.test(line));
if (unexpected.length) throw Error("Threats found:\n" + unexpected.join("\n"));

function program(path) {
  const file = readFileSync(path);
  const pe = file.readUInt32LE(60);
  const table = pe + 24 + file.readUInt16LE(pe + 20);
  const parts = { entry: file.readUInt32LE(pe + 40) };
  for (let i = 0; i < file.readUInt16LE(pe + 6); i++) {
    const at = table + 40 * i;
    const name = file.toString("latin1", at, at + 8).replace(/\0+$/, "");
    if (name === ".rsrc") continue;
    const start = file.readUInt32LE(at + 20);
    parts[name] = createHash("sha256").update(file.subarray(start, start + file.readUInt32LE(at + 16))).digest("hex");
  }
  return parts;
}
if (JSON.stringify(program(ours)) !== JSON.stringify(program(official))) {
  throw Error(ours + " is not the official Electron program");
}
console.log(found.length ? `Only the known Electron false positive (${found.length} files)` : "No threats found");
