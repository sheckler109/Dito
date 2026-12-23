"use client";

import { useContext } from "react";
import { TasksContext } from "@/components/TasksProvider";

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error("useTasks debe usarse dentro de <TasksProvider>");
  }
  return ctx;
}
