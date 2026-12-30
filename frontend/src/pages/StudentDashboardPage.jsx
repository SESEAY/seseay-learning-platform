import Pagination from "../components/Pagination.jsx";
import { can } from "../lib/permissions.js";
import { useAuth } from "../context/AuthContext.jsx";
import { BookOpen, ChevronLeft, ChevronRight, Clock3, Play, Plus } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import PageBanner from "../components/PageBanner.jsx";
import FilterBar from "../components/FilterBar.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { api } from "../lib/api.js";
import { difficultyLabel } from "../lib/labels.js";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0 });
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [courseResult, enrollmentResult] = await Promise.all([
        api(`/courses/catalog?page=${page}&limit=12&search=${encodeURIComponent(search)}`),
        api("/enrollments?mine=true")
      ]);
      setCourses(courseResult.data);
      setMeta(courseResult.meta);
      setEnrollments(enrollmentResult.data);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { const timer = setTimeout(load, 200); return () => clearTimeout(timer); }, [load]);

  async function enroll(courseId) {
    try {
      await api("/enrollments", {
        method: "POST",
        body: JSON.stringify({ courseId })
      });
      load();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const enrollmentByCourse = new Map(enrollments.map((item) => [item.courseId, item]));

  return (
    <>
      <PageBanner
        eyebrow="Espacio de aprendizaje"
        title="Mi aprendizaje"
        description="Aquí aparecen los cursos publicados para tu rol, organización o cuenta. Las actividades se habilitan en el orden definido por el instructor."
      />
      <div className="container-page py-5 sm:py-7">
        {error && <p role="alert" className="mb-5 rounded-md border border-error bg-error/10 p-4 text-sm text-error">{error}</p>}

        <section aria-labelledby="active-courses-heading">
          <h2 id="active-courses-heading" className="rounded-md border-y border-border bg-primary/5 px-4 py-3 text-center font-display text-xl font-bold">Cursos activos</h2>
          {enrollments.length ? (
            <ActiveCoursesCarousel>
              {enrollments.map((enrollment) => (
                <article key={enrollment.id} className="panel course-card w-[min(100%,19rem)] shrink-0 snap-start p-5 sm:p-6">
                  <StatusBadge value={enrollment.status} />
                  <h3 className="mt-4 text-xl font-bold">{enrollment.course.title}</h3>
                  <p className="mt-2 text-sm text-text-secondary">{enrollment.course.category} · {difficultyLabel(enrollment.course.difficulty)}</p>
                  <div className="mt-5">
                    <ProgressBar value={enrollment.courseProgress?.completionPercent ?? 0} label="Progreso del curso" />
                  </div>
                  <Link to={`/courses/${enrollment.courseId}/class`} className="btn-primary mt-5 w-full"><Play size={16} /> Continuar curso</Link>
                </article>
              ))}
            </ActiveCoursesCarousel>
          ) : (
            <div className="mt-5"><EmptyState title="No tienes inscripciones" description="Inscríbete en uno de los cursos publicados disponibles abajo." /></div>
          )}
        </section>

        <FilterBar
          compact
          className="sm:max-w-md"
          searchLabel="Buscar cursos del catálogo"
          searchPlaceholder="Buscar cursos disponibles"
          searchValue={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          onClear={() => { setSearch(""); setPage(1); }}
        />
      </div>
      <section className="border-t border-border bg-surface-muted/50" aria-labelledby="available-courses-heading">
        <div className="container-page pb-8 pt-4 sm:pb-10">
          <h2 id="available-courses-heading" className="text-center font-display text-xl font-bold">Cursos disponibles</h2>
          {loading ? <p role="status" className="py-4 text-text-secondary">Cargando catálogo...</p> : courses.length ? (
            <div className="mt-5 course-grid">
              {courses.map((course) => {
                const enrollment = enrollmentByCourse.get(course.id);
                return (
                  <article key={course.id} className="panel course-card p-6">
                    <div className="flex items-center justify-between"><StatusBadge value={course.status} /><span className="flex items-center gap-1 text-xs text-text-secondary"><Clock3 size={14} /> {course.durationMinutes} min</span></div>
                    <h3 className="mt-4 text-xl font-bold">{course.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">{course.description}</p>
                    <p className="mt-4 text-xs text-text-secondary">{course._count.blocks} bloques · Calificación mínima {course.passingGrade}%</p>
                    {enrollment ? (
                      <Link to={`/courses/${course.id}/class`} className="btn-secondary mt-5 w-full"><BookOpen size={16} /> Abrir curso</Link>
                    ) : (
                      <button type="button" className="btn-primary mt-5 w-full" disabled={!can(user, "learning.enroll")} onClick={() => enroll(course.id)}><Plus size={16} /> Inscribirme</button>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5"><EmptyState title="No hay cursos publicados" description="Un instructor o administrador debe crear y publicar un curso primero." /></div>
          )}
          <Pagination meta={meta} onChange={setPage} />
        </div>
      </section>
    </>
  );
}

function ActiveCoursesCarousel({ children }) {
  const trackRef = useRef(null);
  const trackId = useId();
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const track = trackRef.current;
    function updateEdges() {
      const start = track.scrollLeft <= 1;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
      setEdges((current) => current.start === start && current.end === end ? current : { start, end });
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    for (const card of track.children) observer.observe(card);
    track.addEventListener("scroll", updateEdges, { passive: true });
    updateEdges();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateEdges);
    };
  }, [children.length]);

  function move(direction) {
    const track = trackRef.current;
    track.scrollBy({
      left: direction * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  }

  return (
    <div className="relative mt-5 px-9 sm:px-12">
      <button type="button" aria-label="Ver cursos activos anteriores" aria-controls={trackId} disabled={edges.start} onClick={() => move(-1)} className="absolute -left-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-primary hover:bg-primary/10 disabled:opacity-25 sm:size-11">
        <ChevronLeft size={28} aria-hidden="true" />
      </button>
      <div ref={trackRef} id={trackId} role="region" aria-label="Cursos activos" tabIndex={0} className="flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto overscroll-x-contain p-1 pb-4 focus-visible:shadow-focus">
        {children}
      </div>
      <button type="button" aria-label="Ver siguientes cursos activos" aria-controls={trackId} disabled={edges.end} onClick={() => move(1)} className="absolute -right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-primary hover:bg-primary/10 disabled:opacity-25 sm:size-11">
        <ChevronRight size={28} aria-hidden="true" />
      </button>
    </div>
  );
}
