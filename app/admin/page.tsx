"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [logueado, setLogueado] = useState(false);

  const [config, setConfig] = useState<any>(null);
  const [participantes, setParticipantes] = useState<any[]>([]);

 useEffect(() => {
  cargarConfiguracion();
  cargarParticipantes();

  const canal = supabase
    .channel("participantes-tiempo-real")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "participantes",
      },
      () => {
        cargarParticipantes();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(canal);
  };
}, []);

  async function cargarParticipantes() {
  const { data } = await supabase
    .from("participantes")
    .select("*")
    .order("id", { ascending: false });

  setParticipantes(data || []);
}
async function cargarConfiguracion() {
  const { data } = await supabase
    .from("configuracion")
    .select("*")
    .eq("id", 1)
    .single();

  setConfig(data);
}
  function ingresar() {
    if (password === config?.password_admin) {
      setLogueado(true);
    } else {
      alert("Contraseña incorrecta");
    }
  }

  async function guardarCambios() {
    const { error } = await supabase
      .from("configuracion")
      .update({
        equipo_local: config.equipo_local,
        equipo_visitante: config.equipo_visitante,
        premio: config.premio,
        fecha_partido: config.fecha_partido,
        hora_partido: config.hora_partido,
        logo_local: config.logo_local,
        logo_visitante: config.logo_visitante,
      })
      .eq("id", 1);

    if (error) {
      alert("Error al guardar");
      console.log(error);
      return;
    }

    alert("Cambios guardados correctamente");
  }

  if (!config) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black text-white">
        Cargando...
      </main>
    );
  }

  if (!logueado) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">

        <div className="bg-zinc-900 p-8 rounded-3xl w-full max-w-md">

          <h1 className="text-4xl text-yellow-400 font-bold text-center">
            🔒 Panel Administrador
          </h1>

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mt-8 p-4 rounded-xl text-white"
          />

          <button
            onClick={ingresar}
            className="w-full mt-6 bg-yellow-400 text-white font-bold p-4 rounded-xl"
          >
            INGRESAR
          </button>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white flex justify-center p-8">

      <div className="bg-zinc-900 rounded-3xl p-8 w-full max-w-3xl">

        <h1 className="text-5xl font-bold text-yellow-400 text-center mb-10">
          ⚙️ Panel Administrador
        </h1>

        <label>Equipo Local</label>

        <input
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.equipo_local}
          onChange={(e) =>
            setConfig({
              ...config,
              equipo_local: e.target.value,
            })
          }
        />

        <label>Equipo Visitante</label>

        <input
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.equipo_visitante}
          onChange={(e) =>
            setConfig({
              ...config,
              equipo_visitante: e.target.value,
            })
          }
        />

        <label>Premio</label>

        <input
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.premio}
          onChange={(e) =>
            setConfig({
              ...config,
              premio: e.target.value,
            })
          }
        />

        <label>Fecha Partido</label>

        <input
          type="date"
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.fecha_partido}
          onChange={(e) =>
            setConfig({
              ...config,
              fecha_partido: e.target.value,
            })
          }
        />

        <label>Hora Partido</label>

        <input
          type="time"
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.hora_partido}
          onChange={(e) =>
            setConfig({
              ...config,
              hora_partido: e.target.value,
            })
          }
        />

        <label>Logo Local</label>

        <input
          className="w-full p-3 rounded-xl text-yellow-400 mb-4"
          value={config.logo_local}
          onChange={(e) =>
            setConfig({
              ...config,
              logo_local: e.target.value,
            })
          }
        />

        <label>Logo Visitante</label>

        <input
          className="w-full p-3 rounded-xl text-yellow-400 mb-6"
          value={config.logo_visitante}
          onChange={(e) =>
            setConfig({
              ...config,
              logo_visitante: e.target.value,
            })
          }
        />

        <button
  onClick={guardarCambios}
  className="w-full bg-yellow-400 text-white font-bold p-4 rounded-xl text-xl"
>
  💾 Guardar Cambios
</button>

<div className="mt-10">

  <h2 className="text-3xl font-bold text-yellow-400 mb-4">
    📋 Participantes en tiempo real
  </h2>

  <div className="overflow-x-auto">

    <table className="w-full bg-black rounded-xl">

      <thead>
        <tr className="bg-yellow-400 text-black">
          <th className="p-3">Nombre</th>
          <th className="p-3">Teléfono</th>
          <th className="p-3">Ticket</th>
          <th className="p-3">Pronóstico</th>
        </tr>
      </thead>

      <tbody>
        {participantes.map((p) => (
          <tr
            key={p.id}
            className="border-b border-zinc-800 text-center"
          >
            <td className="p-3">{p.nombre}</td>
            <td className="p-3">{p.telefono}</td>
            <td className="p-3">{p.ticket}</td>
            <td className="p-3">
              {p.equipo_local} - {p.equipo_visitante}
            </td>
          </tr>
        ))}
      </tbody>

    </table>

  </div>

</div>

</div> {/* ESTE es el cierre del bg-zinc-900 */}

</main>
);
}