import { useEffect } from "react";
import { PRAZNO } from "../stilovi.js";

function Preusmeri({ adresa }) {
  useEffect(() => {
    window.location.replace(adresa);
  }, [adresa]);

  return <p className={PRAZNO}>Preusmeravanje...</p>;
}

export default Preusmeri;
