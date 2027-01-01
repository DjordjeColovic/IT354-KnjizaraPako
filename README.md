# Pako

Projekat iz predmeta IT354 Veb sistemi 1, školska 2026/2027. godina.

Student: Đorđe Čolović 6124

## Tema

Pako je online knjižara. Kupac pregleda katalog, pretražuje i filtrira knjige, stavlja ih u korpu, poručuje uz plaćanje pouzećem, prati svoje porudžbine i piše recenzije. Administrator uređuje knjige, autore i žanrove, menja status porudžbina, upravlja korisnicima i prati prodaju.

Entiteti: korisnik, žanr, autor, knjiga, porudžbina, stavka porudžbine i recenzija.

## Faze

| Faza | Podfolder | Tehnologije | Status |
|---|---|---|---|
| 1 | faza-1 | HTML, CSS, JavaScript, fetch | završena |
| 2 | faza-2 | React, React Router, običan CSS | završena |
| 3 | faza-3 | Tailwind CSS, useContext | u izradi |
| 4 | faza-4 | nova biblioteka | nije započeta |
| 5 | faza-5 | AI servis preko API-ja | nije započeta |

## Faza 1

Urađeno:

- struktura projekta i početni podaci
- stilovi za sve stranice
- zajedničke funkcije za rad sa servisom, sesijom i korpom
- prijava korisnika
- registracija novog naloga
- početna stranica
- katalog sa pretragom, filterima i sortiranjem
- detalji knjige i recenzije
- korpa i poručivanje
- pregled i otkazivanje porudžbina
- administratorski panel: pregled, knjige, autori i žanrovi
- administratorski panel: porudžbine i korisnici
- optimizacija učitavanja i upisa podataka

## Faza 2

Urađeno:

- Vite projekat sa React-om i React Router-om
- stilovi i zajedničke funkcije za servis, sesiju i korpu
- glavna komponenta sa stanjem, zaglavljem i rutama
- prijava i registracija
- početna stranica
- katalog sa pretragom, filterima i sortiranjem
- detalji knjige i recenzije
- korpa i poručivanje
- pregled i otkazivanje porudžbina
- optimizacija učitavanja i upisa podataka
- administratorski panel: pregled i knjige
- administratorski panel: autori i žanrovi
- administratorski panel: porudžbine i korisnici

## Faza 3

Urađeno:

- Vite projekat sa Tailwind CSS-om
- kontekst za korisnika i korpu i zajedničke funkcije
- glavna komponenta sa zaglavljem i rutama

## Servis za podatke

Sve faze koriste isti json-server. Početni podaci se nalaze u fajlu `server/db.json`.

```
cd server
npm install
npm start
```

Servis radi na adresi http://localhost:3000. Ako se `db.json` menja ručno, servis treba ponovo pokrenuti.

## Optimizacije

Iste izmene važe u fazi 1 i fazi 2:

- Stranice učitavaju samo podatke koji su im potrebni. Stranica knjige učitava samo autore recenzija, a ne sve korisnike sa lozinkama. Korpa i poručivanje učitavaju samo knjige iz korpe, a stranica Moje porudžbine samo stavke porudžbina prijavljenog kupca. Upit oblika `id=12&id=5` pravi funkcija `upitPoId`.
- Upisi koji ne zavise jedan od drugog šalju se istovremeno pomoću `Promise.all`. Tako se šalju stavke porudžbine i umanjenje stanja, vraćanje stanja pri otkazivanju i brisanje recenzija uz knjigu ili korisnika.
- Servis se pokreće bez opcije `--watch`. Sa njom se json-server ponovo pokretao posle svakog upisa u `db.json`, pa zahtev poslat u tom trenutku nije uspevao.

## Pokretanje faze 1

Faza 1 se pokreće zajedno sa servisom, jer json-server poslužuje i HTML stranice iz foldera `faza-1`:

```
cd server
npm install
npm run faza1
```

Aplikacija je dostupna na adresi http://localhost:3000.

## Pokretanje faze 2

Prvo se u jednom terminalu pokreće servis za podatke:

```
cd server
npm install
npm start
```

Zatim se u drugom terminalu pokreće React aplikacija:

```
cd faza-2
npm install
npm run dev
```

Aplikacija je dostupna na adresi http://localhost:5173.

## Pokretanje faze 3

Servis za podatke se pokreće isto kao za fazu 2. Zatim se u drugom terminalu pokreće treća faza:

```
cd faza-3
npm install
npm run dev
```

Aplikacija je dostupna na adresi http://localhost:5173. Faze 2 i 3 koriste isti port, pa se pokreće jedna po jedna.

## Test nalozi

| Uloga | Email | Lozinka |
|---|---|---|
| administrator | admin@pako.rs | admin123 |
| kupac | marko@pako.rs | marko123 |
| kupac | ana@pako.rs | ana123 |
