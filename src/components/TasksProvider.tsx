"use client";

import { createContext, startTransition, useEffect, useState } from "react";
import { loadTasks, makeId, saveTasks, todayKey, type Task } from "@/lib/tasks";

export type TasksContextValue = {
  tasks: Task[];
  now: number;
  addTask: (name: string) => void;
  toggle: (id: string) => void;
  removeTask: (id: string) => void;
};

export const TasksContext = createContext<TasksContextValue | null>(null);

type TasksState = { tasks: Task[]; ready: boolean };

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TasksState>({
    tasks: [],
    ready: false,
  });
  const [now, setNow] = useState(0);

  useEffect(() => {
    startTransition(() => {
      setState({ tasks: loadTasks(), ready: true });
    });
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    saveTasks(state.tasks);
  }, [state]);

  function addTask(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const task: Task = {
      id: makeId(),
      name: trimmed,
      date: todayKey(),
      accumulatedMs: 0,
      runningSince: null,
    };
    setState((prev) => ({ tasks: [task, ...prev.tasks], ready: true }));
  }

  function toggle(id: string) {
    setState((prev) => ({
      ready: true,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        if (t.runningSince == null) {
          return { ...t, runningSince: Date.now() };
        }
        return {
          ...t,
          accumulatedMs: t.accumulatedMs + (Date.now() - t.runningSince),
          runningSince: null,
        };
      }),
    }));
  }

  function removeTask(id: string) {
    setState((prev) => ({
      ready: true,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }

  const value: TasksContextValue = {
    tasks: state.tasks,
    now,
    addTask,
    toggle,
    removeTask,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
