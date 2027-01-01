const OKVIR_POLJA = "rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 focus:border-teal-800 focus:outline-2 focus:outline-teal-800";

export const POLJE = "w-full " + OKVIR_POLJA;
export const POLJE_KOLICINA = "w-20 " + OKVIR_POLJA;
export const POLJE_IZBOR = "w-auto " + OKVIR_POLJA;
export const OZNAKA = "mb-1 block font-bold";
export const RED_POLJA = "grid gap-x-4 sm:grid-cols-2";
export const DNO_OBRASCA = "flex flex-wrap items-center gap-3";

export const KARTICA = "mb-5 rounded-lg border border-stone-200 bg-white p-5 shadow-sm";
export const NASLOV = "mb-5 font-serif text-3xl font-bold";
export const PODNASLOV = "mb-3 font-serif text-xl font-bold";
export const LINK = "text-teal-800 underline hover:text-teal-900";
export const PRAZNO = "p-8 text-center text-stone-500";
export const NAPOMENA = "text-sm text-stone-500";
export const AUTOR = "mb-2 text-sm text-stone-500";
export const CENA = "text-lg font-bold text-teal-800";
export const OCENA = "text-sm text-orange-500";
export const NEMA_NA_STANJU = "text-sm text-red-700";
export const CELIJA = "border-b border-stone-200 p-2.5 align-middle";

const VRSTE_DUGMETA = {
  glavno: "bg-orange-500 text-white hover:bg-orange-600",
  sporedno: "bg-teal-800 text-white hover:bg-teal-900",
  svetlo: "border border-teal-800 text-teal-800 hover:bg-teal-50",
  opasno: "bg-red-700 text-white hover:bg-red-800",
  zaglavlje: "border border-white text-white hover:bg-teal-900"
};

export function dugme(vrsta, malo) {
  const velicina = malo ? "px-2.5 py-1 text-sm" : "px-4 py-2";
  return "inline-block cursor-pointer rounded-lg text-center disabled:cursor-not-allowed disabled:bg-stone-300 " + velicina + " " + VRSTE_DUGMETA[vrsta];
}

const BOJE_PORUKA = {
  greska: "border-red-200 bg-red-50 text-red-700",
  uspeh: "border-green-200 bg-green-50 text-green-700",
  info: "border-sky-200 bg-sky-50 text-sky-800"
};

export function klasaPoruke(tip) {
  return "mb-5 rounded-lg border px-4 py-3 " + BOJE_PORUKA[tip];
}

const BOJE_STATUSA = {
  nova: "bg-sky-100 text-sky-800",
  poslata: "bg-orange-100 text-orange-800",
  isporučena: "bg-green-100 text-green-800",
  otkazana: "bg-stone-200 text-stone-600"
};

export function klasaStatusa(status) {
  return "inline-block rounded-full px-2.5 py-0.5 text-sm font-bold " + BOJE_STATUSA[status];
}
