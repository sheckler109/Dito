import { NextResponse } from "next/server";
import {
  createEvent,
  listUpcomingEvents,
  type CreateEventInput,
} from "@/lib/googleCalendar";

export async function GET() {
  try {
    const events = await listUpcomingEvents();
    return NextResponse.json({ events });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateEventInput>;

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const date = typeof body.date === "string" ? body.date : "";
    const time = typeof body.time === "string" ? body.time : "";
    const durationMinutes =
      typeof body.durationMinutes === "number" && body.durationMinutes > 0
        ? Math.round(body.durationMinutes)
        : 60;

    if (!title) {
      return NextResponse.json({ error: "El título es obligatorio" }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Fecha inválida" }, { status: 400 });
    }
    if (!/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json({ error: "Hora inválida" }, { status: 400 });
    }

    const event = await createEvent({ title, date, time, durationMinutes });
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
