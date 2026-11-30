const KLJUC_SESIJE = "pakoKorisnik";

export function ucitajKorisnika() {
  const sacuvan = localStorage.getItem(KLJUC_SESIJE);
  if (!sacuvan) {
    return null;
  }
  return JSON.parse(sacuvan);
}

export function sacuvajKorisnika(korisnik) {
  localStorage.setItem(KLJUC_SESIJE, JSON.stringify(korisnik));
}

export function obrisiKorisnika() {
  localStorage.removeItem(KLJUC_SESIJE);
}

function kljucKorpe(korisnik) {
  return "pakoKorpa-" + (korisnik ? korisnik.id : "gost");
}

export function ucitajKorpu(korisnik) {
  const sacuvana = localStorage.getItem(kljucKorpe(korisnik));
  if (!sacuvana) {
    return [];
  }
  return JSON.parse(sacuvana);
}

export function sacuvajKorpu(korisnik, korpa) {
  localStorage.setItem(kljucKorpe(korisnik), JSON.stringify(korpa));
}
