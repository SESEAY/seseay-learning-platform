import { ArrowRight, Award, BookOpen, GraduationCap, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../lib/api.js";
import { can } from "../lib/permissions.js";

const formatCount = new Intl.NumberFormat("es-MX");

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");
  const [request, setRequest] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api("/reports/overview", { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setOverview(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("No se pudieron cargar las métricas.");
      });
    return () => controller.abort();
  }, [request]);

  const metrics = [
    { label: "Usuarios", value: overview?.users, detail: "Cuentas activas e inactivas", icon: Users, tone: "bg-primary/10 text-primary" },
    { label: "Cursos", value: overview?.courses, detail: overview ? `${formatCount.format(overview.publishedCourses)} publicados` : "Cursos publicados", icon: BookOpen, tone: "bg-secondary/10 text-secondary" },
    { label: "Inscripciones", value: overview?.enrollments, detail: overview ? `${formatCount.format(overview.completed)} completadas` : "Inscripciones completadas", icon: GraduationCap, tone: "bg-success/10 text-success" },
    { label: "Certificados", value: overview?.certificates, detail: "Certificados emitidos", icon: Award, tone: "bg-accent/10 text-accent" }
  ];
  const shortcuts = [
    { title: "Administrar usuarios", detail: "Autoriza registros y asigna roles y organizaciones.", to: "/admin/users", permission: "users.view", icon: Users, tone: metrics[0].tone },
    { title: "Administrar cursos", detail: "Crea cursos y edita sus contenidos.", to: "/instructor", permission: "courses.view", icon: BookOpen, tone: metrics[1].tone },
    { title: "Revisar calificaciones", detail: "Consulta los resultados por curso o participante.", to: "/grades", permission: "grades.view", icon: GraduationCap, tone: metrics[2].tone }
  ].filter(({ permission }) => can(user, permission));

  return (
    <>
      <PageBanner
        eyebrow="Administración de la plataforma"
        title="Panel de administración"
        description="Consulta las métricas de usuarios, cursos, inscripciones y certificados."
      />

      <section className="container-page py-7 sm:py-9" aria-label="Métricas de la plataforma" aria-busy={!overview && !error}>
        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-error/30 bg-error/10 p-4 text-sm text-error">
            <p role="alert">{error}</p>
            <button type="button" className="btn-secondary" onClick={() => { setError(""); setRequest((value) => value + 1); }}>Reintentar</button>
          </div>
        )}
        {!overview && !error && <p className="sr-only" role="status">Cargando métricas…</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
            <div key={label} className="panel grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-5">
              <dl className="min-w-0">
                <dt className="text-sm font-semibold text-text-secondary">{label}</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums">{value == null ? "—" : formatCount.format(value)}</dd>
                <dd className="mt-1 text-xs leading-relaxed text-text-secondary">{detail}</dd>
              </dl>
              <span className={`grid size-12 place-items-center rounded-lg ${tone} sm:size-14`}>
                <Icon size={24} aria-hidden="true" />
              </span>
            </div>
          ))}
        </div>
      </section>

      {shortcuts.length > 0 && (
        <section className="flex-1 border-t border-border bg-surface-muted/50" aria-label="Accesos directos">
          <div className="container-page grid gap-4 py-7 sm:py-9 lg:grid-cols-3 lg:gap-5">
            {shortcuts.map(({ title, detail, to, icon: Icon, tone }) => (
              <Link key={to} to={to} className="panel group flex min-h-44 flex-col p-6 transition-colors hover:border-primary">
                <span className="flex items-center justify-between gap-3">
                  <span className={`grid size-14 place-items-center rounded-lg ${tone}`}>
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <ArrowRight size={18} className="text-text-secondary group-hover:text-primary" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-xl font-bold">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{detail}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
