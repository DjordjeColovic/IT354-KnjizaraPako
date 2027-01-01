export const PORUKE = {
  prijava: { tekst: "Za pristup ovoj stranici potrebno je da se prijavite.", tip: "info" },
  odjava: { tekst: "Uspešno ste se odjavili.", tip: "uspeh" },
  registracija: { tekst: "Nalog je napravljen. Sada se možete prijaviti.", tip: "uspeh" },
  poruceno: { tekst: "Porudžbina je primljena. Hvala na kupovini!", tip: "uspeh" },
  nepostoji: { tekst: "Tražena knjiga ne postoji.", tip: "greska" }
};

export function procitajParametar(naziv) {
  const delovi = window.location.search.slice(1).split("&");
  for (const deo of delovi) {
    const [kljuc, vrednost] = deo.split("=");
    if (kljuc === naziv) {
      return decodeURIComponent(vrednost || "");
    }
  }
  return null;
}

export function porukaIzAdrese() {
  const kod = procitajParametar("poruka");
  return kod && PORUKE[kod] ? PORUKE[kod] : null;
}

export function greska(tekst) {
  return { tekst, tip: "greska" };
}

export function uspeh(tekst) {
  return { tekst, tip: "uspeh" };
}

export function formatCena(cena) {
  return cena + " din";
}

export function formatDatum(datum) {
  return new Date(datum).toLocaleDateString("sr-RS");
}

export function imeAutora(autor) {
  return autor ? autor.ime + " " + autor.prezime : "Nepoznat autor";
}

export function prosecnaOcena(recenzije) {
  if (recenzije.length === 0) {
    return 0;
  }
  const zbir = recenzije.reduce((ukupno, recenzija) => ukupno + recenzija.ocena, 0);
  return zbir / recenzije.length;
}

export function zvezdice(ocena) {
  const pune = Math.round(ocena);
  return "★".repeat(pune) + "☆".repeat(5 - pune);
}

export function izracunajDostavu(iznos) {
  return iznos >= 3000 || iznos === 0 ? 0 : 300;
}

export function upitPoId(polje, vrednosti) {
  return vrednosti.map((vrednost) => polje + "=" + vrednost).join("&");
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const TELEFON_REGEX = /^06\d{7,8}$/;
export const POSTANSKI_REGEX = /^\d{5}$/;
