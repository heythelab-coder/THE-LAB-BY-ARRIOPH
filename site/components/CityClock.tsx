"use client";

import { useEffect, useState } from "react";

/** L'heure d'une ville. Vide au rendu serveur : la page est statique, l'heure serait fausse. */
export default function CityClock({ city, zone }: { city: string; zone: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 5000);
    return () => window.clearInterval(id);
  }, [zone]);
  return (
    <div>
      <p className="t-body font-medium">{city}</p>
      <p className="t-body nums mt-1 min-h-[1.5em] text-paper/65">{time}</p>
    </div>
  );
}
