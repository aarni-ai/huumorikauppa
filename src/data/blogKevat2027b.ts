import { BlogPost } from "@/types/blog";
import { TOIMITUSAIKA_TEKSTI, TOIMITUSMAKSU_LAUSE } from "@/config/toimitus";
import { ABIKAUPUNKI_POLKU } from "./abikaupungit/polut";
import {
  ABI_AIKATAULU, ABI_TAKARAJA_TEKSTI, PENKKARIT_TEKSTI, RYHMA_HINTALAUSE, RYHMA_SAANNOT, RYHMA_TOIMITUSAIKA, RYHMA_MIN_KPL,
  RYHMA_MAX_KPL, SELKA_NIMI_MAX, RYHMA_NIMI_MAX,
} from "./ryhmapaidat";

/**
 * Kevätkauden 2027 artikkelit, toinen erä (2026-12-22). Aiheet Search Consolen hakulausekkeista, joilla oli näyttöjä,
 * sijoitus 8-30 eikä omaa sivua (28 päivän vienti 23.11.2026, .cowork/syote): läksiäislahja työkaverille, 30v lahja
 * (painotus naiselle; miesten sivu /lahjat/30-vuotiaalle-miehelle on jo olemassa), 40v lahja (painotus naiselle ja
 * vaimolle; miesten sivu /lahjat/40-vuotiaalle-miehelle), eläkelahja työntekijälle ja abipaidat.
 * Säännöt kuten ensimmäisessä erässä (src/data/blogKevat2027.ts): ei ajatusviivoja, ei epävarmuussanoja, ei keksittyjä
 * faktoja, euromäärät vain vakioista, 800-1200 sanaa. Tarkistus: src/data/blogKevat2027b.test.ts.
 */
const TOIMITUS = `${TOIMITUSMAKSU_LAUSE} Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta.`;
const kaupunki = (slug: string, nimi: string) => `[${nimi}](${ABIKAUPUNKI_POLKU(slug)})`;

/** Artikkelin slug -> pääavainsana (ensimmäinen tagi). */
export const KEVAT2027B_HAKUSANAT: Record<string, string> = {
  "laksiaislahja-tyokaverille": "läksiäislahja työkaverille",
  "30v-lahja-naiselle-ja-miehelle": "30v lahja",
  "40v-lahja-naiselle-ja-miehelle": "40v lahja",
  "elakelahja-tyontekijalle": "eläkelahja työntekijälle",
  "abipaidat-penkkareihin-2027": "abipaidat",
};

/** Artikkelin slug -> tuoteteema (src/data/blogProducts.ts BLOG_PRODUCT_THEMES-avain). */
export const KEVAT2027B_TEEMAT: Record<string, string> = {
  "laksiaislahja-tyokaverille": "tyokaveri",
  "30v-lahja-naiselle-ja-miehelle": "ika30",
  "40v-lahja-naiselle-ja-miehelle": "ika40",
  "elakelahja-tyontekijalle": "elake",
  "abipaidat-penkkareihin-2027": "abit",
};

/** Suora vastaus H1:n alle (src/data/blogVastaukset.ts). */
export const KEVAT2027B_VASTAUKSET: Record<string, string> = {
  "laksiaislahja-tyokaverille":
    "Hyvä läksiäislahja työkaverille on hauska paita tai huppari, jonka vitsi liittyy yhteiseen työarkeen: palavereihin, kahviin tai lounastaukoon. Se sopii yhteislahjaksi, ja kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen.",
  "30v-lahja-naiselle-ja-miehelle":
    "Hyvä 30v lahja on hauska paita tai huppari, jonka vitsi kääntää kolmekymppisyyden juhlaksi, kuten 30v paranen iän myötä kuin viini. Sama lahja sopii naiselle ja miehelle, ja alla ovat kolme valintaa heti tilattavaksi.",
  "40v-lahja-naiselle-ja-miehelle":
    "Hyvä 40v lahja on hauska paita tai huppari, joka juhlii neljääkymppiä tyylillä, kuten 40 ja fabulous. Vaimolle, ystävälle ja miehelle sopivat ideat ovat artikkelissa, ja alla ovat kolme valintaa heti tilattavaksi.",
  "elakelahja-tyontekijalle":
    "Hyvä eläkelahja työntekijälle kiittää vuosista ja juhlii vapaata aikaa: hauska eläkepaita tai huppari, johon voi lisätä työpaikan oman tekstin. Yritys voi tilata lahjat yhdellä kertaa, ja yritysten tilaukset hoituvat sivulla Yrityksille.",
  "abipaidat-penkkareihin-2027":
    `Abipaidat tilataan ryhmänä: etupuolelle porukan nimi ja oma teksti, selkään jokaisen nimi, ja jokainen maksaa oman paitansa. Penkkareihin ${PENKKARIT_TEKSTI} ehtii, kun tilaus lukitaan viimeistään ${ABI_TAKARAJA_TEKSTI}.`,
};

export const kevatOppaat2027b: BlogPost[] = [
  // 1 Läksiäislahja työkaverille ────────────────────────────────────────────────
  {
    slug: "laksiaislahja-tyokaverille",
    title: "Läksiäislahja työkaverille: hauskat ideat lähtevälle kollegalle",
    metaTitle: "Läksiäislahja työkaverille | Huumorikauppa",
    metaDescription: "Läksiäislahja työkaverille: hauskat paidat lähtevälle kollegalle, vinkit yhteislahjaan, korttiin ja läksiäisiin työpaikalla.",
    excerpt: "Kun työkaveri vaihtaa työpaikkaa, lähtee opiskelemaan tai jää eläkkeelle, läksiäislahjan pitää kiittää ja naurattaa. Hauska paita muistuttaa vanhasta työporukasta vielä pitkään.",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    category: "lahjaideat",
    tags: ["läksiäislahja työkaverille", "läksiäislahja", "paras läksiäislahja", "mitä työkaverille läksiäislahjaksi", "läksiäislahja työpaikalle", "hauska läksiäislahja työkaverille", "läksiäislahja pomolle"],
    relatedCategories: ["t-paidat", "hupparit"],
    content: `## Mikä tekee läksiäislahjasta hyvän

Läksiäislahja työkaverille on kiitos yhteisestä ajasta. Se ei ole palkinto eikä muistolaatta, vaan pieni muisto porukasta, jonka kanssa on istuttu samoissa palavereissa, jonotettu kahvinkeittimelle ja selvitty kiireisistä viikoista. Paras läksiäislahja on sellainen, jonka lähtijä ottaa mukaan uuteen elämäänsä ja jota hän käyttää vielä pitkään.

Hauska tekstipaita täyttää nämä ehdot. Vitsi on yhteinen, joten koko työporukka voi allekirjoittaa sen. Paita on käytössä myös läksiäisten jälkeen, ja aina kun lähtijä vetää sen päälleen, hän muistaa vanhan työpaikan. Lisäksi lahja on helppo hankkia yhdessä: yksi tilaa, muut osallistuvat.

## Kenelle lahja on tulossa

Ennen kuin valitset vitsiä, mieti, mistä työkaveri tunnetaan ja minne hän on lähdössä.

**Uuteen työpaikkaan siirtyvä** kollega aloittaa alusta. Hänelle sopii vitsi, joka muistuttaa, että vanhassa porukassa oli hyvä olla.

**Opiskelemaan lähtevä** saa lahjan, joka kulkee mukana luennoille ja kirjastoon.

**Eläkkeelle jäävä** juhlii vapautta. Hänelle on oma oppaansa: [eläkelahja työkaverille](/blogi/elakelahja-tyokaverille).

**Lähtevä esimies** ansaitsee lahjan, jossa on pilkettä silmäkulmassa. Läksiäislahja pomolle saa olla hieman rohkeampi, koska nyt sen voi antaa ilman, että kukaan epäilee mielistelyä.

## Hauskat läksiäislahjat työkaverille

- **Palaverien kriitikolle:** [Tämäkin olisi voinut olla sähköposti](/tuote/hauska-t-paita-palaverien-kritisoijalle-tamakin-olisi-voinut-olla-sahkoposti) on muisto kaikista kokouksista, joihin hänen ei enää tarvitse tulla.
- **Lounastauon vartijalle:** [Tärkeintä työssä on lounastauko](/tuote/hauska-t-paita-lounastaukoa-rakastaville-tarkeinta-tyossa-on-lounastauko) sopii sille, joka muistutti kellosta joka päivä puoli yhdeltätoista.
- **Tiimin liimalle:** [Selviän, työkaverit auttaa](/tuote/hauska-t-paita-tyokaverillle-selvian-tyokaverit-auttaa) kertoo, että porukka piti yhtä.
- **Projektien pelastajalle:** [Tiimipelaaja, vaikka tiimi ei pelaa](/tuote/hauska-t-paita-tiimipelaajalle-tiimipelaaja-vaikka-tiimi-ei-pelaa) on kiitos sille, joka jaksoi vetää.
- **Uuteen vapauteen lähtevälle:** [Virallisesti työtön, epävirallisesti vapaa](/tuote/virallisesti-tyoton-epavirallisesti-vapaa-t-paita) sopii sille, joka pitää välivuoden ennen seuraavaa työpaikkaa.
- **Lähtevälle pomolle:** [Pomo itse sanoo -paita](/tuote/hauska-t-paita-pomolle-maailman-paras-pomo-itse-sanoo) on lempeä piikki, jolle esimies nauraa itsekin.
- **Työsankarille:** [Personoitava paita Legendaarinen työsankari](/tuote/personoitava-t-paita-nimi-legendaarinen-tyosankari) saa lähtijän nimen, joten lahja on hänen omansa.

Lisää työpaikan lahjaideoita löydät sivulta [lahjat työkaverille](/lahjat/tyokaverille), ja esimiehelle sopivia ideoita sivulta [lahjat pomolle](/lahjat/pomolle).

## Oma teksti tekee lahjasta henkilökohtaisen

Jokaisella työpaikalla on omat sisäpiirin vitsinsä: tietty kahvikuppi, legendaarinen palaveri tai lause, jonka joku sanoo joka perjantai. Jos haluat käyttää juuri sitä, valitse [oma teksti -paita](/tuote/oma-tekstikuva-t-paita). Kirjoitat tekstin itse, ja paita painetaan sen mukaan. Pidä teksti lyhyenä, enintään kahdella rivillä, niin se on helppo lukea kauempaakin.

Hyviä aiheita omaan tekstiin ovat lähtijän lempilause, tiimin nimi tai vuodet, jotka hän on ollut talossa. Jos lahja annetaan koko porukan nimissä, lisää loppuun esimerkiksi "terveisin kolmas kerros" tai tiimin nimi.

## Näin järjestät yhteislahjan

Läksiäislahja työpaikalle hankitaan usein yhdessä. Näin se onnistuu ilman säätöä:

1. Yksi henkilö ottaa vastuun ja kertoo muille, mitä ollaan hankkimassa.
2. Sopikaa summa, joka on kaikille sama ja tarpeeksi pieni, jotta kaikki voivat osallistua.
3. Valitkaa paita ja koko. Jos kokoa ei tiedä, kysykää lähimmältä tiimikaverilta.
4. Tilatkaa ajoissa ja kirjoittakaa yhteinen kortti, johon jokainen lisää oman terveisensä.

Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen. Jos porukka haluaa antaa paidan lisäksi toisen pienen lahjan, kuten hupparin tai julisteen, toimituskulut jäävät pois.

## T-paita vai huppari

T-paita on hyvä valinta keväällä ja kesällä, kun moni vaihtaa työpaikkaa tai lähtee lomien jälkeen uusiin tehtäviin. Huppari sopii syksyyn ja talveen ja on turvallinen valinta, jos koko on epävarma, koska se on väljempi. Esimerkiksi [Virallisesti työtön, epävirallisesti vapaa -huppari](/tuote/virallisesti-tyoton-epavirallisesti-vapaa-huppari) on lämmin valinta sille, joka pitää vapaata ennen uutta työtä.

Kokotaulukko on jokaisella tuotesivulla. Vertaa saajan oman paidan leveyttä kainaloiden alta tuotesivun mittoihin, niin osut oikeaan.

## Kortti ja luovutus

Lahja on vain puolet läksiäisistä. Toinen puoli on hetki, jolloin se annetaan. Pitäkää puhe lyhyenä, kertokaa yksi yhteinen muisto ja antakaa paita vasta sen jälkeen. Kun lähtijä avaa paketin ja lukee tekstin ääneen, koko porukka nauraa samalle asialle.

Korttiin kannattaa kirjoittaa jotain konkreettista: mistä häntä tullaan kaipaamaan ja mikä jää ilman häntä tekemättä. Lyhyt ja lämmin viesti toimii paremmin kuin pitkä runo.

## Läksiäislahja ideoita tilanteen mukaan

**Kun lähtijä jatkaa samalla alalla**, lahja saa viitata ammattiin. Ammattipaidoissa on vitsejä esimerkiksi hoitajille, opettajille, rakentajille ja koodareille, ja ne löytyvät sivulta [ammattipaidat](/ammattipaidat). Uudessa työpaikassa paita kertoo heti ensimmäisenä päivänä, millainen tyyppi taloon tuli.

**Kun lähtijä tekee etätöitä**, lahja lähetetään hänen kotiinsa. Kassalla voi valita, että tilaus toimitetaan eri vastaanottajalle kuin maksajalle, joten yhteislahja menee suoraan lähtijälle. Läksiäiset voi pitää videopalaverissa, ja paketti avataan kameran edessä.

**Kun lähtijöitä on useampi**, sama vitsi eri väreissä tai eri nimillä toimii hyvin. Oma teksti -paitaan voi kirjoittaa jokaisen nimen, ja kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen.

**Kun lähtijä on kesätyöntekijä tai harjoittelija**, lahja saa olla kevyt ja hauska. Paita, jossa on tiimin oma vitsi, muistuttaa ensimmäisestä työpaikasta vielä vuosien päästä.

## Läksiäislahja ideoita pienellä vaivalla

Jos aikaa on vähän, valitse paita työarjen vitsillä ja tilaa se suoraan lähtijän kotiin. Kortin voi kierrättää työpaikalla ennen läksiäisiä, ja jokainen kirjoittaa siihen yhden rivin. Näin lahja on valmis ilman isoa järjestelyä, ja lähtijä saa sekä naurun että muiston.

## Mitä välttää

Läksiäislahja annetaan koko porukan edessä, joten vitsin pitää sopia kaikille. Vältä vitsejä, jotka koskevat lähtemisen syytä, palkkaa tai entistä esimiestä nimeltä. Hyväntahtoinen vitsi yhteisestä arjesta on aina turvallisempi kuin piikki, jonka vain osa porukasta ymmärtää.

## Tilaa ajoissa ennen läksiäisiä

Tuotteemme painetaan tilauksesta, joten varaa aikaa ennen läksiäisiä. ${TOIMITUS}`,
    faq: [
      { q: "Mikä on hyvä läksiäislahja työkaverille?", a: "Hyvä läksiäislahja kiittää yhteisestä ajasta ja naurattaa. Hauska paita työarjen vitsillä sopii yhteislahjaksi ja on käytössä vielä pitkään läksiäisten jälkeen." },
      { q: "Mitä työkaverille läksiäislahjaksi, jos en tunne häntä hyvin?", a: "Valitse vitsi, joka liittyy yhteiseen työarkeen, kuten kahviin, palavereihin tai lounastaukoon. Ne ymmärtää koko työporukka." },
      { q: "Millainen läksiäislahja pomolle?", a: "Lempeä piikki toimii: paita, jolle esimies nauraa itsekin. Pitäkää vitsi hyväntahtoisena ja antakaa lahja koko tiimin nimissä." },
      { q: "Kuinka nopeasti tilaus on perillä?", a: `Tuotteet painetaan tilauksesta, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää. Tilaa siis hyvissä ajoin ennen läksiäisiä.` },
    ],
  },

  // 2 30v lahja ─────────────────────────────────────────────────────────────────
  {
    slug: "30v-lahja-naiselle-ja-miehelle",
    title: "30v lahja naiselle ja miehelle: hauskat ideat kolmekymppisille",
    metaTitle: "30v lahja naiselle ja miehelle | Huumorikauppa",
    metaDescription: "30v lahja naiselle, ystävälle, siskolle tai veljelle: hauskat paidat ja hupparit, joissa kolmekymppisyys on juhla eikä vitsin kohde.",
    excerpt: "Kolmekymppiset ovat juhla, jossa vitsi saa osua ikään, mutta lahjan pitää silti tuntua juhlalta. Hauska paita naurattaa juhlissa ja on käytössä vielä pitkään.",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    category: "lahjaideat",
    tags: ["30v lahja", "30v lahja naiselle", "mitä 30v lahjaksi naiselle", "lahja 30v naiselle", "30v lahja veljelle", "30v synttärilahja"],
    relatedCategories: ["t-paidat", "hupparit"],
    content: `## Mitä 30v lahjaksi

Kolmekymppiset ovat ensimmäinen pyöreä ikä, jolloin vitsit iästä alkavat. Selkä rusahtaa, krapula kestää kaksi päivää ja ystävät puhuvat asuntolainoista. Samalla kolmekymppinen on juuri siinä iässä, jossa hän tietää, mitä haluaa. Siksi hyvä 30v lahja tekee kahta asiaa yhtä aikaa: se naurattaa ikävitsillä ja juhlii sankaria.

Hauska tekstipaita on helppo valinta. Se on henkilökohtainen, se toimii juhlissa heti puheenaiheena ja se on käytössä myös arkena. Sama lahja sopii naiselle ja miehelle, joten se on helppo valinta myös silloin, kun ostat lahjan koko porukan nimissä.

## 30v lahja naiselle

Kolmekymppinen nainen ei kaipaa lahjaa, joka muistuttaa ryppyvoiteesta. Paras 30v lahja naiselle kääntää iän voitoksi.

- **Viinin ystävälle:** [30v paranen iän myötä kuin viini](/tuote/30v-paranen-ian-myota-kuin-viini-t-paita) on klassikko, joka sopii tyttöjen iltaan ja synttäreille.
- **Sille, joka vasta aloittaa:** [30 vuotta vasta alkamassa](/tuote/hauska-t-paita-30-vuotiaalle-30-vuotta-vasta-alkamassa) kertoo, että parhaat vuodet ovat edessä.
- **Mukavuuden ystävälle:** [30v paranen iän myötä kuin viini -huppari](/tuote/30v-paranen-ian-myota-kuin-viini-huppari) on sama vitsi lämpimänä versiona sohvailtoihin.
- **Itseironiselle:** [30v selkä alkaa jo rusahdella](/tuote/30v-selka-alkaa-jo-rusahdella-t-paita) sopii sille, joka nauraa itselleen ensimmäisenä.

Jos sankarilla on oma lempinimi tai sisäpiirin vitsi, valitse [oma teksti -paita](/tuote/oma-tekstikuva-t-paita) ja kirjoita siihen juuri hänen juttunsa. Lisää naisille sopivia ideoita löydät sivulta [hauskat lahjat naiselle](/hauskat-lahjat-naiselle).

## 30v lahja ystävälle tai siskolle

Ystävän kolmekymppisille kannattaa valita vitsi, jonka koko porukka tuntee. Jos olette viettäneet kaksikymppiset yhdessä, lahja saa viitata niihin vuosiin. Siskolle sopii lahja, jota hän käyttää vielä vuosien päästä, kun muistelette juhlia.

Hyvä tapa on antaa lahja koko kaveriporukan nimissä. Silloin yksi tilaa ja muut osallistuvat. Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen, joten paidan lisäksi voi tilata toisen lahjan samaan pakettiin. Siskolle on oma sivunsa: [lahjat siskolle](/lahjat/siskolle).

## 30v lahja miehelle ja veljelle

Miehen kolmekymppisille on oma sivu, jolla on kaikki 30-vuotiaalle sopivat paidat ja hupparit: [lahjat 30-vuotiaalle miehelle](/lahjat/30-vuotiaalle-miehelle). Lyhyesti: [30v selkä alkaa jo rusahdella -huppari](/tuote/30v-selka-alkaa-jo-rusahdella-huppari) sopii veljelle, joka valittaa jo nyt salivuoron jälkeen, ja viinivitsi toimii myös miehelle.

## Vitsi, joka osuu oikein

Kolmekymppisten ikävitseissä on yksi sääntö: vitsin pitää olla sellainen, jolle sankari nauraa itse. Hyviä aiheita ovat:

- **Ikä on vain numero:** paita, joka juhlii sitä, että parhaat vuodet ovat vasta tulossa.
- **Kroppa muistuttaa iästä:** rusahtava selkä ja pitkät palautumiset ovat yleinen vitsi, jonka kolmekymppiset tunnistavat.
- **Aikuistuminen:** asuntolaina, aikaiset aamut ja sohvailtojen arvostus.

Vältä vitsejä, jotka koskevat ulkonäköä tai lastensaantia, ellei sankari itse vitsaile niistä.

## 30v synttärilahja juhlien mukaan

**Tyttöjen ilta tai illallinen:** valitse paita, jonka sankari pukee päälleen heti. Viinivitsi sopii iltaan, jossa nostetaan malja.

**Mökkiviikonloppu:** huppari on käytössä laiturilla ja saunan jälkeen. Lämmin lahja on käytössä vielä seuraavana kesänä.

**Yllätysjuhlat:** tilatkaa paita sankarille ja toinen järjestäjälle tai koko porukalle. Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen.

**Kaukana asuva ystävä:** kassalla voi valita, että tilaus toimitetaan eri vastaanottajalle kuin maksajalle. Paketti menee suoraan sankarille, ja voit kirjoittaa hänelle viestin erikseen.

## Lahja pariskunnalle, jossa molemmat täyttävät 30

Jos pariskunta juhlii kolmekymppisiä samana vuonna, yhteinen lahja on hauska ratkaisu. Valitse sama vitsi kahtena paitana tai yksi paita kummallekin: toiselle viinivitsi, toiselle rusahtava selkä. Kun molemmat pukevat paidat juhliin, kuvista tulee juhlan parhaat.

## Mitä 30v lahjaksi, jos sankarilla on jo kaikkea

Kolmekymppisellä on usein jo koti täynnä tavaraa. Silloin paras lahja on sellainen, joka ei lisää turhaa vaan tuo naurun. Paita on käytössä, se ei vie tilaa ja sen vitsi on juuri hänelle valittu. Jos et halua valita itse, [lahjakortti](/lahjakortti) antaa sankarin valita oman vitsinsä.

## 30v lahja työkaverille

Työpaikalla kolmekymppisiä juhlitaan usein kahvien kanssa. Silloin lahjaksi sopii paita, jonka vitsi on hyväntahtoinen ja jonka kaikki ymmärtävät. Viinivitsi ja ensimmäiset rusahdukset selässä ovat turvallisia, koska ne naurattavat sankaria itseään. Työporukan yhteislahjassa yksi henkilö tilaa ja muut osallistuvat, ja korttiin jokainen kirjoittaa oman terveisensä. Lisää työpaikan ideoita löydät sivulta [lahjat työkaverille](/lahjat/tyokaverille).

## Lahjan paketointi ja luovutus

Kun paketti saapuu, kääri paita lahjapaperiin ja kiinnitä mukaan kortti, jossa on paidan teksti vihjeenä. Kun sankari avaa paketin ja lukee tekstin ääneen, koko juhlaporukka nauraa yhdessä.

## Kun et tiedä, mikä vitsi osuu

Jos et ole varma, mistä sankari nauraa, kysy hänen läheiseltä ystävältään tai sisarukseltaan. Toinen vaihtoehto on valita vitsi, joka juhlii ikää yleisesti, kuten 30 vuotta vasta alkamassa. Se sopii lähes kenelle tahansa kolmekymppiselle, koska se katsoo eteenpäin eikä taaksepäin. Varmin vaihtoehto on lahjakortti, jolla sankari valitsee itse.

## T-paita vai huppari

T-paita on hyvä valinta, jos juhlat ovat keväällä tai kesällä tai jos sankari pukee paidan juhlissa päälleen. Huppari on lämmin ja väljempi, joten se on turvallinen valinta, jos koko on epävarma. Kokotaulukko on jokaisella tuotesivulla. Vertaa saajan oman paidan leveyttä kainaloiden alta tuotesivun mittoihin.

## Näin lahja onnistuu juhlissa

Antakaa paita juhlien alussa, niin sankari ehtii pukea sen päälleen. Silloin paita näkyy kuvissa, ja vitsi kiertää koko illan. Kortiksi riittää lyhyt viesti, joka liittyy paidan tekstiin.

Jos juhlia vietetään yllätyksenä, tilatkaa samaan pakettiin kaksi paitaa: toinen sankarille ja toinen järjestäjälle. Kaksi tuotetta saa ilmaisen toimituksen.

## Tilaa ajoissa ennen juhlia

Tuotteet painetaan tilauksesta, joten tilaa hyvissä ajoin ennen syntymäpäiviä. ${TOIMITUS} Jos lahja tarvitaan heti, [lahjakortti](/lahjakortti) lähtee sähköpostilla.`,
    faq: [
      { q: "Mitä 30v lahjaksi naiselle?", a: "Hauska paita, joka kääntää iän voitoksi, kuten 30v paranen iän myötä kuin viini. Se naurattaa juhlissa ja on käytössä myös arkena." },
      { q: "Mikä on hyvä 30v lahja ystävälle?", a: "Paita, jonka vitsi liittyy yhteisiin vuosiin tai sankarin omaan juttuun. Oma teksti -paitaan voi kirjoittaa sisäpiirin vitsin." },
      { q: "Mistä löydän 30v lahjat miehelle?", a: "Miesten paidat ja hupparit ovat sivulla Lahjat 30-vuotiaalle miehelle. Sama viinivitsi sopii myös miehelle." },
      { q: "Kuinka nopeasti tilaus on perillä?", a: `Tuotteet painetaan tilauksesta, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää. Lahjakortti lähtee heti sähköpostilla.` },
    ],
  },

  // 3 40v lahja ─────────────────────────────────────────────────────────────────
  {
    slug: "40v-lahja-naiselle-ja-miehelle",
    title: "40v lahja naiselle, vaimolle ja miehelle: hauskat ideat neljäkymppisille",
    metaTitle: "40v lahja naiselle, vaimolle ja miehelle | Huumorikauppa",
    metaDescription: "40v lahja naiselle, vaimolle, ystävälle tai miehelle: hauskat paidat ja hupparit, jotka juhlivat neljääkymppiä tyylillä.",
    excerpt: "Neljäkymppiset ovat juhla, jossa ikä on ansio. Hauska paita juhlii sankaria, naurattaa vieraita ja on käytössä vielä pitkään juhlien jälkeen.",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    category: "lahjaideat",
    tags: ["40v lahja", "40v lahja naiselle", "40v lahja vaimolle", "hauska 40v lahja", "mitä lahjaksi 40v naiselle", "40v lahja ystävälle"],
    relatedCategories: ["t-paidat", "hupparit"],
    content: `## Mitä 40v lahjaksi

Neljäkymppiset ovat juhla, jossa ikä on ansio. Neljäkymppinen tietää, mitä haluaa, nauraa itselleen ja arvostaa lahjaa, joka on tehty juuri hänelle. Hyvä 40v lahja ei muistuta harmaista hiuksista, vaan juhlii sitä, että sankari on parhaassa iässään.

Hauska tekstipaita on lahja, joka toimii juhlissa heti. Sankari pukee sen päälleen, vieraat lukevat tekstin ja koko ilta saa yhteisen vitsin. Paita on käytössä myös juhlien jälkeen, joten lahja ei jää kaapin perälle.

## 40v lahja naiselle

Neljäkymppinen nainen ansaitsee lahjan, joka juhlii häntä. Nämä paidat tekevät sen tyylillä:

- **Juhlijalle:** [40 ja fabulous](/tuote/40-ja-fabulous-t-paita) on tehty sille, joka juhlii neljääkymppiä isosti.
- **Nuorekkaalle:** [40 vuotta, henkisesti 18](/tuote/40-vuotta-henkisesti-18-t-paita) sopii sille, joka on edelleen ensimmäisenä tanssilattialla.
- **Tyylikkäälle:** [40v henkisesti 18, tyylillä 40](/tuote/40v-henkisesti-18-tyylilla-40-t-paita) yhdistää nuoruuden ja kokemuksen.
- **Klassikolle:** [40v ei keski-ikä, klassikko](/tuote/40v-ei-keski-ika-klassikko-t-paita) kääntää iän arvoksi.
- **Sohvaillan ystävälle:** [40 ja fabulous -huppari](/tuote/40-ja-fabulous-huppari) on sama juhla lämpimänä versiona.

Lisää ideoita naiselle löydät sivulta [hauskat lahjat naiselle](/hauskat-lahjat-naiselle).

## 40v lahja vaimolle

Vaimon neljäkymppisille lahja saa olla henkilökohtainen. Hyvä tapa on yhdistää hauska paita ja yhteinen muisto: anna paita aamulla, ja kerro illalla, mitä olet suunnitellut. Jos teillä on oma sisäpiirin vitsi, valitse [oma teksti -paita](/tuote/oma-tekstikuva-t-paita) ja kirjoita siihen juuri teidän juttunne.

Vaimolle sopii vitsi, joka juhlii häntä eikä vähättele ikää. [40 ja fabulous](/tuote/40-ja-fabulous-t-paita) ja [40v ei vanha, vintage](/tuote/40v-ei-vanha-vintage-t-paita) ovat lahjoja, joille hän nauraa ja joita hän käyttää.

## 40v lahja ystävälle

Ystävän neljäkymppisille lahja annetaan usein porukalla. Silloin yksi tilaa ja muut osallistuvat. Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen, joten paidan lisäksi voi tilata toisen lahjan samaan pakettiin, esimerkiksi hupparin tai toisen paidan juhlien järjestäjälle.

Hyvä ystävän lahja viittaa yhteisiin vuosiin. Jos olette tunteneet parikymppisistä asti, [40 vuotta, henkisesti 18](/tuote/40-vuotta-henkisesti-18-t-paita) muistuttaa illoista, joita juhlitte yhdessä.

## 40v lahja miehelle

Miehen neljäkymppisille on oma sivu, jolla ovat kaikki 40-vuotiaalle miehelle sopivat paidat ja hupparit: [lahjat 40-vuotiaalle miehelle](/lahjat/40-vuotiaalle-miehelle). Lyhyesti: [40v kunnossa niinku 20v](/tuote/40v-kunnossa-niinku-20v-t-paita) sopii urheilijalle, ja [40v ei vanha, vintage](/tuote/40v-ei-vanha-vintage-t-paita) toimii myös miehelle. Kaikki neljäkymppisten lahjat ovat koottuna sivulla [40-vuotislahja](/40-vuotislahja).

## Hauska 40v lahja: vitsin valinta

Neljäkymppisten vitseissä toimii sama sääntö kuin muissakin pyöreissä vuosissa: sankarin pitää nauraa itse. Hyviä aiheita ovat:

- **Ikä on tyyli:** vintage, klassikko ja fabulous kääntävät vuodet arvoksi.
- **Mieli on nuori:** henkisesti 18 on vitsi, jonka jokainen neljäkymppinen tunnistaa.
- **Kunto:** sopii sille, joka käy salilla tai juoksee, ja nauraa omalle palautumiselleen.

Vältä vitsejä ulkonäöstä ja terveydestä, ellei sankari itse vitsaile niistä.

## 40v lahja juhlien mukaan

**Yllätysjuhlat:** antakaa paita heti, kun sankari saapuu, niin hän pukee sen päälleen ja vitsi kiertää koko illan. Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen, joten järjestäjä voi tilata samaan pakettiin oman paitansa.

**Illallinen ystävien kanssa:** valitse tyylikäs vitsi, kuten klassikko tai vintage, joka sopii myös ravintolaan.

**Ystävien yhteinen matka tai mökkiviikonloppu:** huppari on käytössä aamukahvilla ja iltanuotiolla. Samanlaiset hupparit koko porukalle tekevät matkasta muistettavan.

**Työpaikan kahvit:** työkavereiden yhteislahjaksi sopii paita, jonka vitsi on hyväntahtoinen ja sopii koko porukalle.

## Lahja kaukana asuvalle

Jos sankari asuu toisella paikkakunnalla, lahjan voi lähettää suoraan hänelle. Kassalla valitaan, että tilaus toimitetaan eri vastaanottajalle kuin maksajalle. Paketti menee perille, ja sinä kirjoitat onnittelut erikseen viestillä tai kortilla.

## Kortti ja puhe

Neljäkymppisten puheessa toimii sama kaava kuin lahjassa: yksi hauska muisto ja yksi lämmin lause. Kerro, mikä sankarissa on pysynyt samana kaksikymppisestä asti ja mikä on vuosien myötä parantunut. Anna paita puheen jälkeen, niin koko porukka näkee, kun hän lukee tekstin.

## Vitsi, jonka neljäkymppinen nauraa itse

Hyvä 40v lahja ei ole piikki vaan kehu. Siksi tekstipaitojen vitsit kääntävät iän arvoksi: vintage, klassikko, fabulous ja henkisesti 18. Ne ovat lauseita, jotka sankari sanoo mielellään itse ääneen, ja siksi hän käyttää paitaa myös juhlien jälkeen. Jos tunnet sankarin hyvin, voit valita rohkeamman vitsin hänen harrastuksestaan tai työstään. Harrastajille sopivia ideoita on sivulla [lahjat harrastajalle](/lahjat/harrastajalle).

## Yhteislahja kaveriporukalta

Kaveriporukan lahja hoituu helposti: yksi valitsee paidan, tilaa sen ja jakaa summan muille. Kortti kiertää porukassa ennen juhlia, ja jokainen kirjoittaa siihen yhden muiston yhteisiltä vuosilta. Jos porukka haluaa antaa enemmän, paidan rinnalle voi valita hupparin, jolloin toimitus on ilmainen kahdesta tuotteesta.

## Kun et tiedä kokoa

Koon arvaaminen on lahjan ostajan yleisin huoli. Helpoin tapa on katsoa sankarin omaa lempipaitaa ja verrata sen leveyttä kainaloiden alta tuotesivun kokotaulukkoon. Jos tämä ei onnistu, kysy kokoa puolisolta tai ystävältä. Huppari on väljempi kuin t-paita, joten se on turvallisempi valinta silloin, kun koko on arvaus.

## Lahja siskolle tai kälylle

Siskon tai kälyn neljäkymppisille sopii lahja, joka viittaa yhteisiin vuosiin perheen kesken. Jos olette nauraneet samoille asioille lapsuudesta asti, oma teksti -paitaan voi kirjoittaa juuri sen lauseen. Lisää ideoita on sivulla [lahjat siskolle](/lahjat/siskolle).

## T-paita vai huppari

T-paita sopii juhliin, joissa sankari pukee lahjan heti päälleen. Huppari on lämmin ja väljempi, ja se on turvallinen valinta, jos koko on epävarma. Kokotaulukko on jokaisella tuotesivulla. Vertaa saajan oman paidan leveyttä kainaloiden alta tuotesivun mittoihin.

## Tilaa ajoissa ennen juhlia

Tuotteet painetaan tilauksesta, joten tilaa hyvissä ajoin ennen syntymäpäiviä. ${TOIMITUS} Jos lahja tarvitaan heti, [lahjakortti](/lahjakortti) lähtee sähköpostilla.`,
    faq: [
      { q: "Mikä on hyvä 40v lahja naiselle?", a: "Hauska paita, joka juhlii neljääkymppiä tyylillä, kuten 40 ja fabulous. Se toimii juhlissa heti ja on käytössä myös arkena." },
      { q: "Mitä antaa vaimolle 40v lahjaksi?", a: "Henkilökohtainen paita, jolle hän nauraa itse. Oma teksti -paitaan voi kirjoittaa teidän yhteisen sisäpiirin vitsinne." },
      { q: "Mistä löydän 40v lahjat miehelle?", a: "Miesten paidat ja hupparit ovat sivulla Lahjat 40-vuotiaalle miehelle, ja kaikki neljäkymppisten lahjat sivulla 40-vuotislahja." },
      { q: "Kuinka nopeasti tilaus on perillä?", a: `Tuotteet painetaan tilauksesta, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää. Lahjakortti lähtee heti sähköpostilla.` },
    ],
  },

  // 4 Eläkelahja työntekijälle ──────────────────────────────────────────────────
  {
    slug: "elakelahja-tyontekijalle",
    title: "Eläkelahja työntekijälle: näin yritys kiittää eläkkeelle jäävää",
    metaTitle: "Eläkelahja työntekijälle | Huumorikauppa",
    metaDescription: "Eläkelahja työntekijälle: hauskat eläkepaidat, oma teksti ja vinkit siihen, miten yritys järjestää eläkejuhlan ja lahjan.",
    excerpt: "Kun työntekijä jää eläkkeelle, yritys kiittää vuosista. Hauska eläkepaita, johon voi lisätä työpaikan oman tekstin, on lahja, joka naurattaa juhlissa ja on käytössä vuosia.",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    category: "lahjaideat",
    tags: ["eläkelahja työntekijälle", "eläkelahja", "eläköitymislahja", "yrityksen eläkelahja", "eläkelahja ideat"],
    relatedCategories: ["t-paidat", "hupparit"],
    content: `## Mitä eläkelahja työntekijälle kertoo

Eläkelahja työntekijälle on yrityksen kiitos. Se kertoo, että vuodet on huomattu ja että työ on ollut arvokasta. Samalla lahja juhlii sitä, mitä eläkkeelle jäävä on odottanut: vapaita aamuja, omaa tahtia ja aikaa harrastuksille.

Perinteisiä eläkelahjoja ovat kello, kukat ja lahjakortti. Ne ovat turvallisia, mutta harvoin niistä puhutaan vielä vuosien päästä. Hauska eläkepaita on toisenlainen eläköitymislahja: se naurattaa juhlissa, se on käytössä mökillä ja kävelyillä, ja se muistuttaa työyhteisöstä joka kerta, kun eläkeläinen vetää sen päälleen.

## Hauskat eläkepaidat työntekijälle

- **Selkeä viesti:** [Olen eläkkeellä](/tuote/olen-elakkeella-t-paita) kertoo kaiken yhdellä lauseella.
- **Kellosta luopuvalle:** [Eläkkeellä. Kello on vain koru](/tuote/elakkeella-kello-on-vain-koru-t-paita-elakelaiselle) sopii erityisesti, jos yritys antaa perinteisen kellon: paita kertoo, mihin sitä nyt käytetään.
- **Maanantaita inhonneelle:** [Maanantai on nyt vain sana](/tuote/maanantai-on-nyt-vain-sana-t-paita-elakelaiselle) naurattaa koko työyhteisöä.
- **Kiireiselle eläkeläiselle:** [Eläkkeellä. Kiireinen silti](/tuote/elakkeella-kiireinen-silti-t-paita-elakelaiselle) sopii sille, jolla on jo suunnitelmat mökille ja matkoille.
- **Kokeneelle:** [Kokenut eläkeläinen. Neuvoja ilmaiseksi](/tuote/kokenut-elakelainen-neuvoja-ilmaiseksi-t-paita-elakelaiselle) kiittää osaamisesta, jota koko talo on käyttänyt.
- **Lämpimänä versiona:** [Olen eläkkeellä -huppari](/tuote/olen-elakkeella-huppari) on hyvä valinta, jos eläkejuhla on syksyllä tai talvella.

Kaikki eläkeaiheiset tuotteet ovat sivulla [eläkelahjat](/elakelahjat). Jos lahja annetaan työkavereiden nimissä, katso myös opas [eläkelahja työkaverille](/blogi/elakelahja-tyokaverille).

## Yrityksen oma teksti

Yrityksen eläkelahjasta tulee henkilökohtainen, kun siinä on työpaikan oma teksti. [Oma teksti -paitaan](/tuote/oma-tekstikuva-t-paita) voi kirjoittaa esimerkiksi eläkkeelle jäävän nimen, työvuodet tai yksikön nimen. Hyvä teksti on lyhyt ja lämmin: nimi, vuodet ja yksi lause, joka kuvaa häntä.

Jos yritys tilaa useita paitoja kerralla, esimerkiksi kaikille samana keväänä eläkkeelle jääville tai koko tiimille eläkejuhliin, tilaus hoituu sivulla [Yrityksille](/yritykset). Sieltä voi pyytää tarjouksen ja tilata paidat yrityksen logolla.

## Eläkejuhlan järjestäminen

Eläkelahja on vain osa kiitosta. Juhla on se hetki, jonka eläkkeelle jäävä muistaa.

1. **Sopikaa ajankohta ajoissa.** Kysykää eläkkeelle jäävältä, millaisen juhlan hän haluaa: kahvit työpaikalla, lounas tai ilta ravintolassa.
2. **Kootkaa muistot.** Pyytäkää työkavereita kirjoittamaan yksi muisto tai terveinen. Ne voi lukea juhlassa tai koota kortiksi.
3. **Valitkaa lahja ja tilatkaa ajoissa.** Paidat painetaan tilauksesta, joten varatkaa aikaa.
4. **Pitäkää puhe lyhyenä.** Esimies kertoo työvuosista, ja työkaveri kertoo yhden hauskan muiston. Lahja annetaan puheen jälkeen.

## Eläkelahja ideat työntekijän mukaan

**Pitkän uran tehnyt** on ollut talossa vuosikymmeniä. Hänelle sopii lahja, joka kiittää kokemuksesta, kuten neuvoja ilmaiseksi.

**Mökkeilijä** viettää ensimmäisen eläkekesän mökillä. Hänelle sopii huppari iltoihin laiturilla.

**Isovanhempi** odottaa aikaa lastenlasten kanssa. [Täysipäiväinen isovanhempi](/tuote/taysipaivainen-isovanhempi-t-paita-elakelaiselle) kertoo, mikä on uusi työ.

**Aamuvirkku** on ollut aina ensimmäisenä paikalla. Hänelle sopii vitsi herätyskellosta, joka jää nyt hyllylle.

## Kun eläkkeelle jää useampi työntekijä

Joissakin yrityksissä eläkkeelle jää samana keväänä useampi työntekijä. Silloin yhteinen eläkejuhla on luonteva ratkaisu, ja jokainen saa oman paitansa. Sama vitsi eri väreissä tai eri nimillä tekee juhlasta yhtenäisen, ja jokainen eläkkeelle jäävä saa silti oman lahjansa. Kaksi tuotetta samassa tilauksessa saa ilmaisen toimituksen.

## Lahja kaukana asuvalle tai etänä työskennelleelle

Jos eläkkeelle jäävä on tehnyt etätöitä tai asuu toisella paikkakunnalla, lahja lähetetään hänen kotiinsa. Kassalla voi valita, että tilaus toimitetaan eri vastaanottajalle kuin maksajalle. Eläkekahvit voi pitää videopalaverissa, ja paketti avataan kameran edessä.

## Mitä välttää

Eläkelahja annetaan koko työyhteisön edessä, joten vitsin pitää olla hyväntahtoinen. Vältä vitsejä terveydestä, iästä tai siitä, että työ jää nyt muille. Paras vitsi juhlii vapaata aikaa: kahvia, päiväunia, mökkiä ja aamuja ilman herätyskelloa.

## Kortti ja kiitospuhe

Esimiehen puheessa kannattaa mainita työvuodet, yksi konkreettinen asia, jonka eläkkeelle jäävä on tehnyt talon hyväksi, ja toive eläkepäiville. Työkaverit voivat kirjoittaa korttiin omat terveisensä. Lahja annetaan puheen jälkeen, ja eläkkeelle jäävä saa lukea paidan tekstin ääneen.

## Eläkelahja tiimin nimissä

Usein eläkkeelle jäävän lähin tiimi haluaa antaa oman lahjansa yrityksen lahjan lisäksi. Tiimin lahjaksi sopii paita, jonka vitsi liittyy yhteiseen arkeen: kahvihuoneeseen, palavereihin tai maanantaiaamuihin. Yksi tiimiläinen tilaa ja muut osallistuvat, ja kortti kiertää tiimissä ennen juhlaa. Näin eläkkeelle jäävä saa kaksi muistoa: yrityksen kiitoksen ja tiimin naurun.

## Eläköitymislahja, joka on käytössä

Eläkkeellä vaatteiden käyttö muuttuu. Työvaatteet jäävät kaappiin, ja tilalle tulevat rennot vaatteet mökille, kävelyille ja lastenlasten kanssa touhuamiseen. Siksi paita tai huppari on eläköitymislahja, joka pääsee käyttöön heti ensimmäisellä eläkeviikolla. Kun sen rinnassa lukee hauska teksti eläkkeestä, se kertoo naapureillekin, että nyt on vapaata.

## Aikataulu eläkejuhlaan

Kun eläkkeelle jäämisen päivä on tiedossa, aikataulun voi laskea taaksepäin. Valitkaa lahja ja tilatkaa se viimeistään kolme viikkoa ennen juhlaa, jolloin enimmäistoimitusaikakin mahtuu aikatauluun. Kortti kiertää työpaikalla juhlaa edeltävällä viikolla, ja puhe valmistellaan muutamaa päivää ennen.

## Lahja, joka jää muistoksi

Kello tai kukat ovat perinteisiä, mutta paita, jossa on oma teksti ja työvuodet, on lahja, joka on käytössä vielä vuosien päästä. Kun eläkeläinen pukee sen kesämökillä tai lastenlasten kanssa, hän muistaa työyhteisön, joka kiitti häntä. Paidan voi antaa myös perinteisen lahjan rinnalla.

## T-paita vai huppari

Moni jää eläkkeelle keväällä tai kesällä, jolloin t-paita on käytössä heti. Huppari sopii syksyn ja talven juhliin ja on väljempi, joten se on turvallinen valinta, jos kokoa ei tiedä. Kokotaulukko on jokaisella tuotesivulla.

## Tilaa ajoissa ennen eläkejuhlaa

Tuotteet painetaan tilauksesta, joten tilatkaa hyvissä ajoin ennen juhlaa. ${TOIMITUS} Lisää työpaikan lahjaideoita löydät sivulta [lahjat työkaverille](/lahjat/tyokaverille).`,
    faq: [
      { q: "Mikä on hyvä eläkelahja työntekijälle?", a: "Hyvä eläkelahja kiittää vuosista ja juhlii vapaata aikaa. Hauska eläkepaita, johon voi lisätä työpaikan oman tekstin, on käytössä vielä vuosia juhlan jälkeen." },
      { q: "Voiko yritys tilata eläkelahjat yhdellä kertaa?", a: "Voi. Yritysten tilaukset ja tarjouspyynnöt hoituvat sivulla Yrityksille, ja paitoihin voi lisätä yrityksen logon tai oman tekstin." },
      { q: "Mitä eläkepaitaan voi kirjoittaa?", a: "Eläkkeelle jäävän nimi, työvuodet ja yksi lause, joka kuvaa häntä. Lyhyt teksti on helppo lukea, ja se tekee lahjasta henkilökohtaisen." },
      { q: "Kuinka nopeasti tilaus on perillä?", a: `Tuotteet painetaan tilauksesta, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää. Tilatkaa hyvissä ajoin ennen eläkejuhlaa.` },
    ],
  },

  // 5 Abipaidat penkkareihin ────────────────────────────────────────────────────
  {
    slug: "abipaidat-penkkareihin-2027",
    title: "Abipaidat penkkareihin 2027: näin tilaatte abipaidat porukalle",
    metaTitle: "Abipaidat penkkareihin 2027 | Huumorikauppa",
    metaDescription: "Abipaidat penkkareihin 2027: oma teksti eteen, nimet selkään, kokotaulukko ja jokainen maksaa oman paitansa. Aikataulu ja hinnat.",
    excerpt: "Penkkareissa koko vuosikurssi on samassa paidassa. Tässä oppaassa käydään läpi, miten abipaidat suunnitellaan, miten koot ja maksut kerätään ja milloin tilaus pitää lukita.",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    category: "lahjaideat",
    tags: ["abipaidat", "abipaita", "abihupparit", "abivaatteet", "penkkaripaidat", "penkkarit 2027"],
    relatedCategories: ["t-paidat", "hupparit"],
    content: `## Abipaidat ovat penkkaripäivän asu

Penkkareissa abit ajavat kaupungin halki, heittävät karkkeja ja juhlivat lukion viimeistä koulupäivää ennen kirjoituksia. Abipaita on päivän asu: koko vuosikurssi samassa värissä, etupuolella porukan nimi ja vuosiluku, selässä jokaisen oma nimi tai lempinimi. Kuvissa porukka erottuu kadulla, ja paita jää muistoksi lukiovuosista.

Penkkarit 2027 osuvat helmikuun puoliväliin. Abipaidat tilataan ryhmätilauksena sivulla [abipaidat](/abipaidat), jossa porukka suunnittelee paidan, kerää koot ja maksut yhdellä linkillä ja lukitsee tilauksen.

## Aikataulu: milloin abipaidat pitää tilata

${ABI_AIKATAULU}

Kokotaulukko kannattaa avata heti, kun porukka on sopinut paidasta. Silloin jokainen ehtii täyttää oman rivinsä, eikä viimeisellä viikolla tarvitse jahdata puuttuvia kokoja.

## Näin abipaidat tilataan

1. **Suunnitelkaa etupuoli.** Abiporukan nimi, vuosiluku ja oma teksti tai lukion logo. Ryhmän nimessä on enintään ${RYHMA_NIMI_MAX} merkkiä.
2. **Valitkaa väri.** Esikatselu näyttää paidan etu- ja selkäpuolelta.
3. **Vetäjä luo ryhmän.** Hän valitsee maksutavan ja saa jäsenlinkin, jonka voi jakaa luokan ryhmächattiin.
4. **Jokainen täyttää oman rivinsä.** Selkänimi (enintään ${SELKA_NIMI_MAX} merkkiä) ja koko, ja maksu samalla, jos jokainen maksaa itse.
5. **Tilaus lähtee painoon.** Kun kaikki ovat maksaneet tai kun vetäjä lukitsee tilauksen.

Tilauksessa on vähintään ${RYHMA_MIN_KPL} ja enintään ${RYHMA_MAX_KPL} paitaa. Paidat toimitetaan vetäjän osoitteeseen ${RYHMA_TOIMITUSAIKA} arkipäivässä.

## Hinnat ja määräalennus

${RYHMA_HINTALAUSE}

${RYHMA_SAANNOT[3]}

## Maksu ilman rahojen keräämistä

Abipaitojen hankalin osa on yleensä rahojen kerääminen. Siksi vetäjä valitsee maksutavan:

- ${RYHMA_SAANNOT[0]}
- ${RYHMA_SAANNOT[1]}
- ${RYHMA_SAANNOT[2]}

Kun jokainen maksaa itse, kukaan ei joudu maksamaan muiden puolesta, ja vetäjä näkee yhdestä näkymästä, kuka on maksanut.

## Ideoita abipaidan tekstiin

Hyvä abipaidan teksti on lyhyt ja luettavissa ohi ajavasta lava-autosta. Toimivia aiheita ovat:

- **Vuosikurssin oma nimi** tai lempinimi, jonka koko porukka tuntee.
- **Lukion viimeinen päivä:** teksti, joka kertoo, että koulu jäi taakse.
- **Kirjoitukset:** vitsi edessä olevista ylioppilaskokeista.
- **Selkänimet:** jokaisen oma nimi, lempinimi tai numero.

Jos käytätte lukion logoa, kysykää koululta lupa ennen kuin tilaus lukitaan.

## Abihupparit ja muut abivaatteet

Ryhmätilauksen paita on t-paita, ja hinnat yllä koskevat sitä. Helmikuun penkkareissa paidan voi pukea lämpimän kerraston päälle, jolloin teksti näkyy kadulla. Jos joku porukasta haluaa lisäksi oman hupparin, [oma teksti -huppari](/tuote/oma-tekstikuva-huppari) tilataan erikseen tavallisena tilauksena, ja siihen voi kirjoittaa saman tekstin kuin abipaitaan.

## Vetäjän muistilista

Abipaitojen vetäjä pitää langat käsissä. Tämä lista auttaa:

- **Sopikaa väri ja teksti yhdessä.** Tehkää äänestys ryhmächatissa, niin kaikki ovat mukana päätöksessä.
- **Avatkaa kokotaulukko ajoissa.** Jakakaa jäsenlinkki heti, kun paita on suunniteltu.
- **Kertokaa takaraja.** Kirjoittakaa ryhmächattiin päivä, jolloin tilaus lukitaan, ja muistuttakaa siitä viikkoa ennen.
- **Seuratkaa maksuja.** Vetäjän näkymä näyttää, kuka on maksanut ja kuka ei.
- **Lukitkaa ajoissa.** Jos joku ei ehdi maksaa, vetäjä voi lukita tilauksen ilman häntä tai maksaa hänen paitansa lukituksen yhteydessä.

## Koot oikein ensimmäisellä kerralla

Kokotaulukko on suunnittelutyökalussa ja tuotesivuilla. Jokainen voi verrata omaa paitaansa taulukon mittoihin: leveys kainaloiden alta ja pituus olkasaumasta helmaan. Jos aikoo pukea abipaidan paksun paidan päälle, kannattaa valita koko isompana.

## Penkkaripäivän vinkit

Jakakaa paidat porukalle muutama päivä ennen penkkareita, niin jokainen ehtii kokeilla omaansa. Sopikaa yhteinen kokoontumispaikka ja ottakaa ryhmäkuva ennen kuin lava-auto lähtee. Penkkareiden jälkeen paita jää muistoksi lukiovuosista.

## Pieni porukka tai koko vuosikurssi

Abipaitojen tilaus toimii yhtä hyvin pienelle kaveriporukalle kuin koko vuosikurssille. Pieni porukka pääsee alkuun ${RYHMA_MIN_KPL} paidalla, ja iso vuosikurssi saa määräalennuksen, kun paitoja on enemmän. Jos lukiossa on useampi ryhmä, jokainen voi tehdä oman tilauksensa omalla tekstillään, tai koko vuosikurssi tilaa saman paidan yhdellä linkillä.

## Kun joku liittyy mukaan myöhässä

Myöhässä liittyvä abi voi täyttää oman rivinsä jäsenlinkillä ja maksaa paitansa niin kauan kuin tilaus on auki. Kun vetäjä lukitsee tilauksen, uusia rivejä ei enää lisätä. Siksi takarajasta kannattaa muistuttaa ryhmächatissa ajoissa.

## Etupuoli, selkä ja väri

Etupuolelle tulee ryhmän nimi, vuosiluku ja oma teksti tai logo. Selkään tulee jokaisen oma nimi, lempinimi tai numero, jonka jokainen kirjoittaa itse kokotaulukon riville. Väri valitaan suunnittelutyökalussa, ja esikatselu näyttää heti, miltä teksti näyttää valitulla värillä. Valitkaa väri, joka erottuu talvisella kadulla ja jossa teksti on helppo lukea.

## Kenelle abipaidat sopivat

Abipaidat tilaa yleensä abitoimikunta tai vuosikurssin oma vetäjä. Tilaus sopii myös pienemmälle porukalle, kuten saman ryhmän tai harrastuksen abeille. Jokainen porukka saa oman tekstinsä, omat selkänimensä ja oman jäsenlinkkinsä.

## Kaupunkisivut

Abipaidoille on omat sivut kaupungeittain. Niissä on paikallisia ideoita tekstiin ja sama suunnittelutyökalu:

- ${kaupunki("helsinki", "Abipaidat Helsinki")}
- ${kaupunki("tampere", "Abipaidat Tampere")}
- ${kaupunki("turku", "Abipaidat Turku")}
- ${kaupunki("oulu", "Abipaidat Oulu")}
- ${kaupunki("jyvaskyla", "Abipaidat Jyväskylä")}
- ${kaupunki("kuopio", "Abipaidat Kuopio")}
- ${kaupunki("espoo", "Abipaidat Espoo")}

Kaikki kaupungit löytyvät sivulta [abipaidat](/abipaidat).

## Penkkareiden jälkeen

Kevään juhlat jatkuvat kirjoitusten jälkeen. Valmistujaisiin sopivia lahjoja on oppaassa [hauskat valmistujaislahjat](/blogi/hauskat-valmistujaislahjat-2026), ja kaverille sopivia ideoita sivulla [lahjat kaverille](/lahja-kaverille). Jos haluatte tilata ryhmäpaidat myös muuhun porukkaan, katsokaa [ryhmätilaukset](/ryhmatilaukset).`,
    faq: [
      { q: "Milloin abipaidat pitää tilata penkkareihin?", a: ABI_AIKATAULU },
      { q: "Paljonko abipaidat maksavat?", a: RYHMA_HINTALAUSE },
      { q: "Voiko jokainen maksaa oman abipaitansa?", a: `Voi. ${RYHMA_SAANNOT[0]} ${RYHMA_SAANNOT[1]}` },
      { q: "Montako paitaa abipaitojen tilaukseen tarvitaan?", a: `Tilauksessa on vähintään ${RYHMA_MIN_KPL} ja enintään ${RYHMA_MAX_KPL} paitaa.` },
    ],
  },
];
