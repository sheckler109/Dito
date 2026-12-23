"use client";

import { useEffect, useState } from "react";

type CalendarEvent = {
  id: string;
  title: string;
  start: string | null;
  end: string | null;
};

async function fetchEvents(): Promise<CalendarEvent[]> {
  const res = await fetch("/api/calendar/events");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Error al cargar eventos");
  return data.events ?? [];
}

function formatWhen(event: CalendarEvent): string {
  if (!event.start) return "Sin fecha";
  const isDateTime = event.start.includes("T");
  const date = new Date(event.start);
  if (!isDateTime) {
    return date.toLocaleDateString("es-ES", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  }
  const day = date.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const time = date.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} · ${time}`;
}

export function CalendarCard() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchEvents()
      .then((list) => {
        if (cancelled) return;
        setEvents(list);
        setStatus("ready");
        setError(null);
      })
      .catch((e) => {
        if (cancelled) return;
        setStatus("error");
        setError(e instanceof Error ? e.message : "Error al cargar eventos");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function refresh() {
    try {
      const list = await fetchEvents();
      setEvents(list);
      setStatus("ready");
      setError(null);
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Error al cargar eventos");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      title: String(fd.get("title") ?? ""),
      date: String(fd.get("date") ?? ""),
      time: String(fd.get("time") ?? ""),
      durationMinutes: Number(fd.get("duration") ?? 60),
    };

    try {
      const res = await fetch("/api/calendar/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo crear el evento");
      e.currentTarget.reset();
      await refresh();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "No se pudo crear el evento",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
          Calendario
        </h2>
        <span className="text-sm text-ink-faint">Google Calendar</span>
      </div>

      <form onSubmit={handleSubmit} className="mb-5 space-y-3 rounded-lg bg-canvas p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          Crear evento
        </p>
        <input
          name="title"
          type="text"
          placeholder="Título (ej. Reunión con el equipo)"
          required
          className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <input
            name="date"
            type="date"
            required
            className="rounded-md border border-line bg-paper px-2 py-2 text-sm text-ink outline-none transition-colors focus:border-accent"
          />
          <input
            name="time"
            type="time"
            required
            className="rounded-md border border-line bg-paper px-2 py-2 text-sm text-ink outline-none transition-colors focus:border-accent"
          />
          <select
            name="duration"
            defaultValue="60"
            className="rounded-md border border-line bg-paper px-2 py-2 text-sm text-ink outline-none transition-colors focus:border-accent"
          >
            <option value="15">15 min</option>
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">1 h</option>
            <option value="90">1 h 30</option>
            <option value="120">2 h</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {submitting ? "Creando…" : "Crear"}
          </button>
        </div>
        {submitError && (
          <p className="text-sm text-red-600">{submitError}</p>
        )}
      </form>

      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          Próximos eventos
        </h3>
        <button
          type="button"
          onClick={() => refresh().catch(() => {})}
          className="text-xs text-ink-faint transition-colors hover:text-accent"
        >
          Actualizar
        </button>
      </div>

      {status === "loading" && (
        <p className="py-4 text-center text-sm text-ink-faint">Cargando…</p>
      )}

      {status === "error" && (
        <div className="rounded-md bg-canvas px-3 py-4 text-sm text-ink-soft">
          <p className="font-medium text-ink">No se pudo conectar con Google Calendar.</p>
          <p className="mt-1 text-ink-faint">{error}</p>
        </div>
      )}

      {status === "ready" && events.length === 0 && (
        <p className="py-4 text-center text-sm text-ink-faint">
          No hay próximos eventos.
        </p>
      )}

      {status === "ready" && events.length > 0 && (
        <ul className="space-y-1">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-canvas"
            >
              <span className="min-w-0 flex-1 truncate text-ink">{event.title}</span>
              <span className="shrink-0 font-mono text-sm text-ink-faint">
                {formatWhen(event)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
