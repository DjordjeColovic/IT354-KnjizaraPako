function Zabranjeno() {
  return (
    <>
      <div className="poruka poruka-greska">Nemate pravo pristupa administratorskom panelu.</div>
      <p className="kartica">
        Ova stranica je dostupna samo administratoru. <a href="/katalog">Nazad na katalog</a>
      </p>
    </>
  );
}

export default Zabranjeno;
