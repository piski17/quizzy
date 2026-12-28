# Quizzy – návod pre Claude Code

Online kvízová hra. Každý hráč hrá na svojom mobile. Hra je inšpirovaná televíznymi kvízmi, no názov, vzhľad aj otázky sú vlastné, nič neskopírované.

- **Živá verzia:** https://piski17.github.io/quizzy/ (GitHub Pages, vetva `main`, koreň repozitára)
- **Majiteľ:** Michal (GitHub `piski17`). Komunikuj **po slovensky**, stručne a ľudsky. Zmeny chce rovno nasadené.
- Repozitár sa predtým volal `piski17/kvizzo`, takže staré odkazy a kľúče v localStorage majú ešte názov `kvizzo*` / `trivio1*`. Kľúče nemeň, inak by hráči prišli o uložené dáta.

## Súbory

| Súbor | Čo to je |
|---|---|
| `online.html` | Hlavná hra (online, MQTT). Upravuje sa priamo tento súbor. |
| `index.html` | **Presná kópia** `online.html`. Po každej úprave spusti `cp online.html index.html`. |
| `jedno.html` | Stará hra na jednom zariadení (verejne neodkazovaná, používa ju režim „Všetci na jednom zariadení“ pri tímoch). |
| `fx.js` | Spoločné veci: animácie, šampión (QChamp), tabuľka hráčov vo Firebase (QTab), partie (QParty), Google prihlásenie (QAuth), synchronizácia odohraných otázok (QSeen). |
| `otazky*.js` | Otázky (pozri nižšie). |
| `sw.js` | Service worker. **Pri každom nasadení zvýš verziu** v `const C='kvizzo-vNNN'`. Nový súbor otázok pridaj aj do zoznamu `F`. |
| `lib/` | mqtt.min.js, qrcode.js a Firebase SDK (compat). |

## Ako hra funguje (rozhodnutia Michala, nemeniť bez jeho pokynu)

- 2 kolá a finále. Každé kolo má tabuľu so **6 témami × 5 otázok** (1. kolo 20 – 100 €, 2. kolo 50 – 250 €, sú to hracie peniaze).
- **V každom kole je presne 1 športová téma** (skupina `'s'` v objekte `GRP` v online.html aj jedno.html). Ostatné skupiny (`f` film, `m` hudba, `c` krajiny/hlavné mestá, `a` umenie, `v` vesmír, `y` mýty, `g` hry) môžu byť v kole najviac raz.
- **3 bonusové otázky** v každom kole (`H.dd`). Na bonusovú otázku hráč stavia a odpovedá iba on.
- Odpovedajú všetci naraz. Za správnu odpoveď sú body, za zlú mínus. Najrýchlejší správny hráč vyberá ďalšiu otázku a pri ≥ 2 správnych odpovediach dostane bonus.
- **Najviac 8 hráčov** (`MAXP`). Rozloženie musí sedieť na mobiloch od 320 px šírky (CSS blok `#p8`).
- Hlas (speechSynthesis zariadenia) číta otázku. Po otázke povie „Najrýchlejšia správna odpoveď: X.“, na tabuli „Vyberá X.“ a pri zmene kola „Koniec prvého kola. Začína druhé kolo.“ Zároveň sa zobrazí veľký nápis „2. kolo“ (`roundSplash`).
- **Odohraná otázka sa už nikdy nemá vrátiť.** Pamäť odohraných otázok je v localStorage a vo Firebase `/seen/{id}`. Hostiteľ zlúči pamäť všetkých hráčov. Riešením proti opakovaniu je **pridávať nové otázky**.
- Tímový režim, režim TV (tlačidlo je skryté) a šampión už existujú.
- **Neponúkať znova:** odpovedanie hlasom, prepínač mužského hlasu, vlastný alebo nahratý hlas. Michal ich odmietol.

## Otázky

- Formát v novších súboroch (`otazky3`, `otazky7` až `otazky11`, `otazky13`, `otazky14`): `[sk, cs, en, správna, zlá, zlá, zlá]`. Odpoveď je buď `"sk|cs|en"`, alebo jeden text pre všetky jazyky. 3 otázky na každú úroveň, 5 úrovní.
- `otazky.js` (KAT) má formát `[[sk,cs,en],[správna,zlá,zlá,zlá]]`. `otazky2.js` (KAT2) má zlé možnosti v poli `W2`. `otazky5.js` obsahuje finálové otázky (FINALE). `otazky12.js` generuje otázky o krajinách z tabuľky.
- Ďalší nový súbor bude `otazky15.js`. Pridaj ho do `<script>` v online.html, index.html aj jedno.html a do `sw.js`. Športové témy zapíš aj do `GRP` ako `'s'`.
- Pravidlá pre otázky:
  - Píš **spisovnou slovenčinou**, aby sa otázka dala dobre prečítať nahlas.
  - Žiadne otázky typu „kto teraz hrá za…“. Fakty viaž na konkrétny rok alebo úspech.
  - Žiadna opakovaná otázka ani rovnaká správna odpoveď v tej istej téme.
  - Témy zo Slovenska a Česka sa do kôl nevyberajú (Michal chce „témy z celého sveta“).
- Pred nasadením over:
  - `node --check` všetkých súborov,
  - načítanie stránky bez chýb (Playwright),
  - simuláciu ~30 volaní `makeBoards()`: koľko hier prejde bez opakovania a či má každé kolo 1 šport.

## Tabuľky hráčov (Firebase RTDB, projekt quizzy-6222c)

- Konfigurácia Firebase je verejná, to je v poriadku.
- Verejná tabuľka je v `/tab`. Partia cez odkaz `?tabulka=KÓD` je v `/ltab/KÓD`. Partie pod Google účtom sú v `/ptab/{uid}`.
- Bežný odkaz ukazuje vždy verejnú tabuľku. Tajný odkaz platí len v karte, kde sa otvoril (sessionStorage). Pozvánka `?k=` nikdy nenesie kód tabuľky.
- **Tajné kódy partií (`nasa-…`) nikdy nedávaj do repozitára ani do správ.**

## Testovanie

Hra používa verejný MQTT broker (HiveMQ). Lokálne sa dá testovať s vlastným brokerom (napr. `aedes` na porte 9001) a parametrom `?mq=ws://127.0.0.1:9001`. Na testy cez Playwright je k dispozícii háčik `window.__on` (S, setDD, pub…).

## Commity

Commity podpisuj ako Michal: `git -c user.name=Michal -c user.email=96801837+piski17@users.noreply.github.com commit`. Správu píš po slovensky.
