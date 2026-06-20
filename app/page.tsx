"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Image from "next/image";

export default function Home() {

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [ticket, setTicket] = useState("");
  const [local, setLocal] = useState(0);
  const [visitante, setVisitante] = useState(0);

  const [partido, setPartido] = useState<any>(null);
  const [tiempoRestante, setTiempoRestante] = useState("");

  useEffect(() => {
    cargarPartido();
  }, []);

  async function cargarPartido() {
  const { data } = await supabase
    .from("configuracion")
    .select("*")
    .single();

  console.log(JSON.stringify(data, null, 2));

  setPartido(data);
}
async function participar() {
  if (!nombre || !telefono || !ticket) {
    alert("Completá todos los campos");
    return;
  }

  const { data: existente } = await supabase
    .from("participantes")
    .select("id")
    .eq("ticket", ticket)
    .maybeSingle();

  if (existente) {
    alert("Este ticket ya participó.");
    return;
  }

  const { error } = await supabase
    .from("participantes")
    .insert({
      nombre,
      telefono,
      ticket,
      equipo_local: local,
      equipo_visitante: visitante,
    });

  if (error) {
    alert("Ocurrió un error al guardar.");
    console.log(error);
    return;
  }

  alert("¡Participación registrada con éxito!");

  setNombre("");
  setTelefono("");
  setTicket("");
  setLocal(0);
  setVisitante(0);
}
useEffect(() => {
  if (!partido) return;

  console.log("OBJETO:", partido);
  console.log("CIERRE:", partido.cierre);

  const intervalo = setInterval(() => {

    const ahora = Date.now();

    const fecha = String(partido.cierre).replace(" ", "T");

    console.log("fecha:", fecha);

    const cierre = new Date(fecha).getTime();

    console.log("timestamp:", cierre);

    const diferencia = cierre - ahora;

    if (diferencia <= 0) {
      setTiempoRestante("FINALIZADO");
      clearInterval(intervalo);
      return;
    }

    const horas = Math.floor(diferencia / 1000 / 60 / 60);
    const minutos = Math.floor((diferencia / 1000 / 60) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    setTiempoRestante(`${horas}h ${minutos}m ${segundos}s`);

  }, 1000);

  return () => clearInterval(intervalo);

}, [partido]);

if (!partido) {
  return (
    <main className="min-h-screen bg-black flex items-center justify-center text-white">
      Cargando...
    </main>
  );
}

return (  
  <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">

    <h1 className="text-5xl font-bold text-yellow-400 text-center">
      LA MUZZA
    </h1>

    <h2 className="text-2xl mt-2 text-center">
      Pizzería Argentina
    </h2>

    <div className="bg-zinc-900 rounded-3xl p-8 mt-8 w-full max-w-md shadow-2xl">

      <h3 className="text-3xl font-bold text-center">
        ⚽ Pronostica el marcador
      </h3>

      <p className="text-center text-yellow-400 mt-2">
        y participa por una
      </p>

      <h2 className="text-4xl font-bold text-center mt-2">
        🍕 {partido?.premio || "Caja Mix"} 🍕
      </h2>

      <div className="text-center mt-6">

        <div className="flex justify-between items-center mt-6">

  <div className="flex flex-col items-center">

    <img
      src={partido?.logo_local}
      className="w-24 h-24 object-contain"
    />

    <p className="font-bold mt-2">
      {partido?.equipo_local}
    </p>

  </div>

  <div className="text-5xl font-bold text-yellow-400">
    VS
  </div>

  <div className="flex flex-col items-center">

    <img
      src={partido?.logo_visitante}
      className="w-24 h-24 object-contain"
    />

    <p className="font-bold mt-2">
      {partido?.equipo_visitante}
    </p>

  </div>

</div>

        <p className="mt-2">
          📅 {partido?.fecha_partido}</p>
        <p>🕒 {partido?.hora_partido} hs</p>

      </div>

      <div className="text-center mt-6">

        <p className="text-yellow-400 text-xl">
          Tu tiempo para participar:
        </p>

        <h2 className="text-4xl font-bold mt-2">
          {tiempoRestante}
        </h2>

      </div>

      <input
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="w-full mt-8 p-4 rounded-xl bg-zinc-800 border border-yellow-400"
        placeholder="Tu nombre"
      />

      <input
        value={telefono}
        onChange={(e) => setTelefono(e.target.value)}
        className="w-full mt-4 p-4 rounded-xl bg-zinc-800 border border-yellow-400"
        placeholder="Número de teléfono"
      />

      <input
        value={ticket}
        onChange={(e) => setTicket(e.target.value)}
        className="w-full mt-4 p-4 rounded-xl bg-zinc-800 border border-yellow-400"
        placeholder="Número de ticket"
      />

      <div className="flex justify-center gap-10 mt-8">

        <div className="text-center">

          <p className="mb-2">
            {partido?.equipo_local}
          </p>

          <div className="flex items-center justify-center gap-6 bg-zinc-800 rounded-xl p-3">

  <button
    onClick={() => local > 0 && setLocal(local - 1)}
    className="text-yellow-400 text-4xl font-bold"
  >
    −
  </button>

  <span className="text-5xl font-bold w-10 text-center">
    {local}
  </span>

  <button
    onClick={() => local < 9 && setLocal(local + 1)}
    className="text-yellow-400 text-4xl font-bold"
  >
    +
  </button>

</div>

        </div>

        <div className="text-center">

          <p className="mb-2">
            {partido?.equipo_visitante}
          </p>

         <div className="flex items-center justify-center gap-6 bg-zinc-800 rounded-xl p-3">

  <button
    onClick={() => visitante > 0 && setVisitante(visitante - 1)}
    className="text-yellow-400 text-4xl font-bold"
  >
    −
  </button>

  <span className="text-5xl font-bold w-10 text-center">
    {visitante}
  </span>

  <button
    onClick={() => visitante < 9 && setVisitante(visitante + 1)}
    className="text-yellow-400 text-4xl font-bold"
  >
    +
  </button>

</div>
        </div>

      </div>

      <button
        onClick={participar}
        className="w-full bg-yellow-400 text-black font-bold p-4 rounded-xl mt-8 hover:scale-105 transition"
      >
        PARTICIPAR
      </button>

    </div>

  </main>
); 
}