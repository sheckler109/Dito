export type Task = {
  id: string;
  name: string;
  date: string;
  accumulatedMs: number;
  runningSince: number | null;
};

export const STORAGE_KEY = "dito:tasks";

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function loadTasks(): Task[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is Task =>
        t &&
        typeof t.id === "string" &&
        typeof t.name === "string" &&
        typeof t.date === "string" &&
        typeof t.accumulatedMs === "number",
    );
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // ignore quota / private-mode errors
  }
}

export function elapsedMs(task: Task, now: number): number {
  if (task.runningSince == null || now < task.runningSince) {
    return task.accumulatedMs;
  }
  return task.accumulatedMs + (now - task.runningSince);
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function sumTaskTimeByDay(
  tasks: Task[],
  now: number,
): Record<string, number> {
  const byDay: Record<string, number> = {};
  for (const task of tasks) {
    byDay[task.date] = (byDay[task.date] ?? 0) + elapsedMs(task, now);
  }
  return byDay;
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}
