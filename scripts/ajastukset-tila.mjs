#!/usr/bin/env node
/**
 * Tuotannon ajastukset (21.12.2026): hakee Vercelin projektista rekisteröidyt ajastukset ja vertaa niitä
 * vercel.crons.json-tiedostoon. Tunnus luetaan Vercel CLI:n kirjautumistiedostosta, eikä sitä tulosteta.
 * Käyttö: node scripts/ajastukset-tila.mjs   (julkaise-uusi.sh ajaa promoten jälkeen)
 * Poistumiskoodi 1, jos yksikin vercel.crons.json-ajastus puuttuu tuotannosta.
 */
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const JUURI = join(dirname(fileURLToPath(import.meta.url)), "..");
const projekti = JSON.parse(readFileSync(join(JUURI, ".vercel/project.json"), "utf8"));
const odotetut = JSON.parse(readFileSync(join(JUURI, "vercel.crons.json"), "utf8")).crons;
const authPolut = [
  join(homedir(), "Library/Application Support/com.vercel.cli/auth.json"),
  join(homedir(), ".local/share/com.vercel.cli/auth.json"),
];
let tunnus = process.env.VERCEL_TOKEN || "";
for (const p of authPolut) {
  if (tunnus) break;
  try { tunnus = JSON.parse(readFileSync(p, "utf8")).token || ""; } catch { /* seuraava polku */ }
}
if (!tunnus) { console.log("Ajastukset: Vercel-tunnusta ei löytynyt, tarkistus ohitettu"); process.exit(0); }

// Promote päivittää projektin ajastukset viiveellä: muutama yritys.
let maaritykset = [];
for (let i = 0; i < 6; i++) {
  const r = await fetch(`https://api.vercel.com/v9/projects/${projekti.projectId}?teamId=${projekti.orgId}`, {
    headers: { Authorization: `Bearer ${tunnus}` },
  });
  const d = await r.json().catch(() => ({}));
  maaritykset = d?.crons?.definitions || [];
  if (maaritykset.length >= odotetut.length) break;
  await new Promise((ok) => setTimeout(ok, 10_000));
}
const rekisteroidyt = new Set(maaritykset.map((c) => `${c.path} ${c.schedule}`));
const puuttuvat = odotetut.filter((c) => !rekisteroidyt.has(`${c.path} ${c.schedule}`));
console.log(`Ajastukset tuotannossa: ${maaritykset.length}/${odotetut.length}`);
if (puuttuvat.length) {
  console.log(`VAROITUS: puuttuvat ajastukset: ${puuttuvat.map((c) => c.path).join(", ")}`);
  process.exit(1);
}
