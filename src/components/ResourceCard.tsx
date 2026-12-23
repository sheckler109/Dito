type Resource = { id: string; label: string; href: string };

const resources: Resource[] = [
  { id: "1", label: "Google Cloud Console", href: "https://console.cloud.google.com" },
  { id: "2", label: "Google Calendar API", href: "https://developers.google.com/calendar" },
  { id: "3", label: "Google Identity Services", href: "https://developers.google.com/identity" },
];

export function ResourceCard() {
  return (
    <section className="card">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">
        Recursos
      </h2>
      <ul className="space-y-1">
        {resources.map((resource) => (
          <li key={resource.id}>
            <a
              href={resource.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md px-2 py-1.5 text-ink transition-colors hover:bg-canvas hover:text-accent"
            >
              {resource.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
