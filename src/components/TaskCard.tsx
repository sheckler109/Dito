"use client";

import { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import {
  elapsedMs,
  formatDuration,
  formatShortDate,
  todayKey,
  type Task,
} from "@/lib/tasks";

function PlayPauseButton({
  task,
  onToggle,
}: {
  task: Task;
  onToggle: (id: string) => void;
}) {
  const running = task.runningSince != null;
  return (
    <button
      type="button"
      onClick={() => onToggle(task.id)}
      aria-label={running ? "Pausar" : "Iniciar"}
      title={running ? "Pausar" : "Iniciar"}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
        running
          ? "border-accent bg-accent text-white hover:bg-accent/90"
          : "border-line-strong bg-paper text-ink hover:border-accent hover:text-accent"
      }`}
    >
      {running ? (
        <svg viewBox="0 0 12 12" className="h-4 w-4 fill-current">
          <rect x="2" y="2" width="3" height="8" rx="1" />
          <rect x="7" y="2" width="3" height="8" rx="1" />
        </svg>
      ) : (
        <svg viewBox="0 0 12 12" className="ml-0.5 h-4 w-4 fill-current">
          <path d="M3 1.5v9a.5.5 0 0 0 .76.43l7-4.5a.5.5 0 0 0 0-.86l-7-4.5A.5.5 0 0 0 3 1.5Z" />
        </svg>
      )}
    </button>
  );
}

function TaskRow({
  task,
  now,
  onToggle,
  onRemove,
}: {
  task: Task;
  now: number;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const running = task.runningSince != null;
  return (
    <li className="group flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-canvas">
      <span
        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
          running ? "bg-accent" : "bg-ink-faint"
        }`}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 truncate text-base text-ink">
        {task.name}
      </span>
      <span className="w-20 shrink-0 text-right font-mono text-sm text-ink-faint">
        {formatShortDate(task.date)}
      </span>
      <span className="w-28 shrink-0 text-right font-mono text-lg font-medium tabular-nums text-ink">
        {formatDuration(elapsedMs(task, now))}
      </span>
      <PlayPauseButton task={task} onToggle={onToggle} />
      <button
        type="button"
        onClick={() => onRemove(task.id)}
        aria-label="Eliminar tarea"
        title="Eliminar"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-faint opacity-0 transition-opacity hover:bg-line hover:text-ink group-hover:opacity-100"
      >
        <svg viewBox="0 0 12 12" className="h-4 w-4 fill-none stroke-current stroke-2">
          <path d="M2 6h8" />
        </svg>
      </button>
    </li>
  );
}

export function TaskCard() {
  const { tasks, now, addTask, toggle, removeTask } = useTasks();
  const [name, setName] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addTask(name);
    setName("");
  }

  const todayTasks = tasks.filter((t) => t.date === todayKey());
  const runningCount = todayTasks.filter((t) => t.runningSince != null).length;

  return (
    <section className="card p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Tareas de hoy
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {todayTasks.length} tarea{todayTasks.length === 1 ? "" : "s"}
            {runningCount > 0 && ` · ${runningCount} en curso`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mb-5 flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Escribe la tarea que harás hoy…"
          className="min-w-0 flex-1 rounded-lg border border-line bg-canvas px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="shrink-0 rounded-lg bg-accent px-5 py-3 text-base font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Agregar
        </button>
      </form>

      <div className="mb-2 flex items-center gap-4 border-b border-line px-3 pb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
        <span className="h-2.5 w-2.5 shrink-0" />
        <span className="flex-1">Tarea</span>
        <span className="w-20 text-right">Fecha</span>
        <span className="w-28 text-right">Tiempo</span>
        <span className="w-10" />
        <span className="w-10" />
      </div>

      {todayTasks.length === 0 ? (
        <p className="px-3 py-10 text-center text-sm text-ink-faint">
          Aún no hay tareas para hoy. Crea la primera arriba.
        </p>
      ) : (
        <ul className="mt-1 space-y-0.5">
          {todayTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              now={now}
              onToggle={toggle}
              onRemove={removeTask}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
