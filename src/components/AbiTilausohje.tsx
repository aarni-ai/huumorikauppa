import { yritystiedot } from "@/config/yritys";
import { ABI_TAKARAJA_TEKSTI, PENKKARIT_TEKSTI, RYHMA_PORTAAT, RYHMA_TOIMITUSAIKA } from "@/data/ryhmapaidat";

/**
 * Abipaitojen tiivis tilausohje (2026-12-22) sivuille /abipaidat ja /abipaidat/<kaupunki>: hinnat, oma teksti,
 * kokojakauma, viimeinen tilauspäivä ja yhteydenotto. Luvut vakioista (src/data/ryhmapaidat.ts), ei käsin.
 */
export function AbiTilausohje() {
  const email = yritystiedot().email;
  const perus = RYHMA_PORTAAT[0];
  const halvin = RYHMA_PORTAAT[RYHMA_PORTAAT.length - 1];
  return (
    <section aria-label="Näin tilaatte abipaidat" className="max-w-3xl rounded-lg border border-primary/40 bg-primary/5 p-4 mb-8" data-abi-tilausohje="">
      <h2 className="font-display text-xl text-foreground mb-3">Näin tilaatte abipaidat</h2>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-foreground">
        <li><strong>Vetäjä suunnittelee paidan</strong> alla olevalla työkalulla: ryhmän nimi, vuosiluku, oma teksti tai logo etupuolelle ja paidan väri.</li>
        <li><strong>Hinta määräytyy paitamäärästä:</strong> {perus.min}-{perus.max} paitaa {perus.hintaTeksti} kpl, {halvin.min} paidasta alkaen {halvin.hintaTeksti} kpl. Hinnasto portaittain on työkalussa, ja toimitus vetäjälle sisältyy hintaan.</li>
        <li><strong>Jakakaa jäsenlinkki vuosikurssille.</strong> Jokainen kirjoittaa oman nimensä selkään ja valitsee koon, joten kokojakauma kertyy kokotaulukkoon itsestään.</li>
        <li><strong>Lukitkaa tilaus viimeistään {ABI_TAKARAJA_TEKSTI}.</strong> Paidat painetaan EU:ssa ja toimitetaan {RYHMA_TOIMITUSAIKA} arkipäivässä, joten ne ovat perillä ennen penkkareita {PENKKARIT_TEKSTI}.</li>
        <li><strong>Kysyttävää?</strong> Kirjoittakaa osoitteeseen <a href={`mailto:${email}`} className="text-primary underline">{email}</a>.</li>
      </ol>
    </section>
  );
}
