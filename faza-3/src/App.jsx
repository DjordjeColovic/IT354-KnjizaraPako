import { Routes, Route } from "react-router";
import Zaglavlje from "./komponente/Zaglavlje.jsx";
import NePostoji from "./stranice/NePostoji.jsx";

function App() {
  return (
    <>
      <Zaglavlje />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        <Routes>
          <Route path="/" element={<h1 className="mb-5 font-serif text-3xl font-bold">Pako knjižara</h1>} />
          <Route path="*" element={<NePostoji />} />
        </Routes>
      </main>
      <footer className="bg-stone-800 p-4 text-center text-sm text-stone-300">Pako knjižara · IT354 Veb sistemi 1 · 2026</footer>
    </>
  );
}

export default App;
