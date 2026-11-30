import { useEffect } from "react";

function Preusmeri({ adresa }) {
  useEffect(() => {
    window.location.replace(adresa);
  }, [adresa]);

  return <p className="prazno">Preusmeravanje...</p>;
}

export default Preusmeri;
