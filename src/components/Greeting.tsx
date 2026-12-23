"use client";

import { startTransition, useEffect, useState } from "react";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function Greeting({ name }: { name?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => startTransition(() => setNow(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const dateLabel = now
    ? now.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  const timeLabel = now
    ? now.toLocaleTimeString("es-ES", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  const subtitle = now
    ? `${greetingForHour(now.getHours())}. Hoy es ${dateLabel} y son las ${timeLabel}.`
    : "\u00A0";

  return (
    <header>
      <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Hola{name ? `, ${name}` : ""} 👋
      </h1>
      <p className="mt-3 min-h-[1.75rem] text-lg text-ink-soft">{subtitle}</p>
    </header>
  );
}
