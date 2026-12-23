import { Greeting } from "@/components/Greeting";
import { TaskCard } from "@/components/TaskCard";
import { TaskHeatmap } from "@/components/TaskHeatmap";
import { CalendarCard } from "@/components/CalendarCard";
import { ResourceCard } from "@/components/ResourceCard";

export default function OrganizacionPage() {
  const userName = process.env.USER_NAME?.trim() || undefined;

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16 sm:py-24">
      <Greeting name={userName} />

      <section className="mt-10">
        <TaskCard />
      </section>

      <section className="mt-8">
        <TaskHeatmap />
      </section>

      <div className="mt-8 grid grid-cols-1 gap-4">
        <CalendarCard />
        <ResourceCard />
      </div>
    </main>
  );
}
