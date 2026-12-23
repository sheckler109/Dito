"use client";

import { useTasks } from "@/hooks/useTasks";
import { formatDuration, sumTaskTimeByDay, todayKey } from "@/lib/tasks";

const DAYS = 7;
const DAY_LABELS = ["Lun", "", "Mié", "", "Vie", "", ""];
const LEVEL_COLORS = ["#e9e9e7", "#c6e6c6", "#8fd18f", "#4fbb4f", "#2ea02e"];

const MONTH_FORMAT = new Intl.DateTimeFormat("es-ES", { month: "short" });
const DATE_FORMAT = new Intl.DateTimeFormat("es-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

function timeToLevel(ms: number): number {
  if (ms <= 0) return 0;
  const minutes = ms / 60000;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

export function TaskHeatmap() {
  const { tasks, now } = useTasks();

  const ready = now > 0;

  if (!ready) {
    return (
      <section className="card">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
            Actividad
          </h2>
          <span className="text-sm text-ink-faint">Este año</span>
        </div>
        <div className="h-32 animate-pulse rounded-md bg-canvas" />
      </section>
    );
  }

  const nowDate = new Date(now);
  const year = nowDate.getFullYear();
  const jan1 = startOfDay(new Date(year, 0, 1));
  const dec31 = startOfDay(new Date(year, 11, 31));
  const offset = (jan1.getDay() + 6) % DAYS;
  const daysInYear = new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
  const totalWeeks = Math.ceil((offset + daysInYear) / DAYS);
  const gridStart = addDays(jan1, -offset);

  const weeks: (Date | null)[][] = [];
  for (let w = 0; w < totalWeeks; w++) {
    const col: (Date | null)[] = [];
    for (let d = 0; d < DAYS; d++) {
      const day = addDays(gridStart, w * DAYS + d);
      col.push(day >= jan1 && day <= dec31 ? day : null);
    }
    weeks.push(col);
  }

  const monthByWeek: Record<number, string> = {};
  let prevMonth = -1;
  for (let w = 0; w < totalWeeks; w++) {
    const first = weeks[w].find((day) => day != null);
    if (!first) continue;
    const month = first.getMonth();
    if (month !== prevMonth) {
      monthByWeek[w] = MONTH_FORMAT.format(first);
      prevMonth = month;
    }
  }

  const counts = sumTaskTimeByDay(tasks, now);

  return (
    <section className="card">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
          Actividad
        </h2>
        <span className="text-sm text-ink-faint">{year}</span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex items-start gap-3">
          <div className="flex flex-col gap-[3px] pt-[18px]">
            {DAY_LABELS.map((label, i) => (
              <span
                key={i}
                className="flex h-3 items-center text-[10px] text-ink-faint"
              >
                {label}
              </span>
            ))}
          </div>

          <div>
            <div className="mb-1 flex gap-[3px]">
              {weeks.map((_, w) => (
                <span key={w} className="relative h-4 w-3">
                  {monthByWeek[w] && (
                    <span className="absolute left-0 top-0 whitespace-nowrap text-[10px] text-ink-faint">
                      {monthByWeek[w]}
                    </span>
                  )}
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-[3px]">
              {Array.from({ length: DAYS }).map((_, d) => (
                <div key={d} className="flex gap-[3px]">
                  {weeks.map((col, w) => {
                    const day = col[d];
                    if (!day) {
                      return <span key={`${w}-${d}`} className="h-3 w-3" />;
                    }
                    const key = todayKey(day);
                    const ms = counts[key] ?? 0;
                    const title =
                      ms > 0
                        ? `${formatDuration(ms)} · ${DATE_FORMAT.format(day)}`
                        : `Sin actividad · ${DATE_FORMAT.format(day)}`;
                    return (
                      <span
                        key={key}
                        title={title}
                        className="h-3 w-3 rounded-[3px]"
                        style={{ backgroundColor: LEVEL_COLORS[timeToLevel(ms)] }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-ink-faint">
          <span>Menos</span>
          {LEVEL_COLORS.map((color) => (
            <span
              key={color}
              className="h-3 w-3 rounded-[3px]"
              style={{ backgroundColor: color }}
            />
          ))}
          <span>Más</span>
        </div>
      </div>
    </section>
  );
}
