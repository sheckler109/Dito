import { calendar_v3 } from "@googleapis/calendar";
import { OAuth2Client } from "google-auth-library";

const SCOPES = ["https://www.googleapis.com/auth/calendar.events"];

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value || value.trim() === "") {
    throw new Error(
      `Falta la variable de entorno "${key}". Llena .env.local (copia de .env.example).`,
    );
  }
  return value.trim();
}

function getAuth() {
  const clientId = getEnv("GOOGLE_CLIENT_ID");
  const clientSecret = getEnv("GOOGLE_CLIENT_SECRET");
  const refreshToken = getEnv("GOOGLE_REFRESH_TOKEN");

  const auth = new OAuth2Client(clientId, clientSecret);
  auth.setCredentials({ refresh_token: refreshToken });
  return auth;
}

function timeZone(): string {
  return process.env.CALENDAR_TIMEZONE?.trim() || "America/Bogota";
}

export type CalendarEvent = {
  id: string;
  title: string;
  start: string | null;
  end: string | null;
};

export type CreateEventInput = {
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  durationMinutes: number;
};

export async function listUpcomingEvents(
  maxResults = 10,
): Promise<CalendarEvent[]> {
  const calendar = new calendar_v3.Calendar({ auth: getAuth() });
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin: new Date().toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults,
  });

  return (res.data.items ?? []).map((event) => ({
    id: event.id ?? "",
    title: event.summary ?? "(sin título)",
    start: event.start?.dateTime ?? event.start?.date ?? null,
    end: event.end?.dateTime ?? event.end?.date ?? null,
  }));
}

export async function createEvent(input: CreateEventInput): Promise<CalendarEvent> {
  const calendar = new calendar_v3.Calendar({ auth: getAuth() });

  const start = new Date(`${input.date}T${input.time}:00`);
  const end = new Date(start.getTime() + input.durationMinutes * 60_000);

  const res = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: input.title,
      start: {
        dateTime: start.toISOString(),
        timeZone: timeZone(),
      },
      end: {
        dateTime: end.toISOString(),
        timeZone: timeZone(),
      },
    },
  });

  return {
    id: res.data.id ?? "",
    title: res.data.summary ?? input.title,
    start: res.data.start?.dateTime ?? res.data.start?.date ?? null,
    end: res.data.end?.dateTime ?? res.data.end?.date ?? null,
  };
}

export { SCOPES };
