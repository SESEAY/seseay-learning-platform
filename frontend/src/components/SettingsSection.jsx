export default function SettingsSection({ icon: Icon, leading, title, description, children }) {
  return (
    <section className="panel p-6">
      <div className="flex items-start gap-4">
        {leading ?? (
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Icon size={22} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-lg font-bold">{title}</h2>
          <p className="mt-1 break-words text-sm text-text-secondary">{description}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}
