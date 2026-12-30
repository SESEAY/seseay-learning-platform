import useDialog from "../hooks/useDialog.js";
import { can } from "../lib/permissions.js";
import { AlertTriangle, BarChart3, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import FilterBar from "../components/FilterBar.jsx";
import PageHeading from "../components/PageHeading.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../lib/api.js";

function searchKey(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es-MX");
}

function progressRow(record) {
  const course = record.enrollment?.course ?? record.course;
  const { student } = record;
  const options = [{ value: `course:${course.id}`, label: course.title, group: "Cursos" }];

  if (student?.role) {
    options.push({ value: `role:${student.role.name}`, label: student.role.displayName, group: "Roles" });
  }
  if (student) {
    const name = `${student.firstName} ${student.lastName}`;
    options.push({ value: `person:${student.id}`, label: `${name} · ${student.email}`, group: "Personas" });
  }

  return { record, course, options, searchTerms: options.map((option) => searchKey(option.label)) };
}

export default function ProgressPage() {
  const { user } = useAuth();
  const ownOnly = user.permissionScope === "OWN" && !can(user, "enrollments.view") && !can(user, "progress.reset");
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetTarget, setResetTarget] = useState(null);
  const [resetting, setResetting] = useState(false);
  const dialogRef = useDialog(Boolean(resetTarget), () => { if (!resetting) setResetTarget(null); });

  const load = useCallback(() => {
    api(ownOnly ? "/progress" : "/enrollments")
      .then((result) => setRecords(result.data))
      .catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [ownOnly]);

  useEffect(() => { load(); }, [load]);

  const { rows, filterOptions } = useMemo(() => {
    const rows = records.map(progressRow);
    const options = new Map();
    for (const row of rows) {
      for (const option of row.options) options.set(option.value, option);
    }
    const filterOptions = ["Cursos", "Roles", "Personas"].flatMap((group) =>
      [...options.values()]
        .filter((option) => option.group === group)
        .sort((a, b) => a.label.localeCompare(b.label, "es-MX"))
    );
    return { rows, filterOptions };
  }, [records]);
  const term = searchKey(search.trim());
  const visibleRows = rows.filter((row) =>
    (!filter || row.options.some((option) => option.value === filter))
    && (!term || row.searchTerms.some((value) => value.includes(term)))
  );

  async function resetProgress() {
    if (!resetTarget) return;
    setResetting(true);
    setError("");
    setSuccess("");
    try {
      await api(`/enrollments/${resetTarget.id}/reset-progress`, { method: "POST" });
      setResetTarget(null);
      setSuccess("El progreso se reinició correctamente.");
      load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResetting(false);
    }
  }

  if (loading) return <div className="container-page py-10" role="status">Cargando progreso...</div>;

  return (
    <div className="container-page py-10">
      <PageHeading eyebrow="Seguimiento" title="Progreso de cursos" description="Los porcentajes se calculan a partir de las actividades completadas, no de las visitas a las páginas." />
      {error && <p className="mt-5 text-error">{error}</p>}
      {success && <p className="mt-5 rounded-md border border-success bg-success/10 p-4 text-sm font-semibold text-success">{success}</p>}
      {records.length > 0 && (
        <FilterBar
          searchLabel={ownOnly ? "Buscar curso" : "Buscar curso, rol o persona"}
          searchPlaceholder={ownOnly ? "Nombre del curso" : "Curso, rol, nombre o correo"}
          searchValue={search}
          onSearchChange={setSearch}
          filterLabel={ownOnly ? "Cursos" : "Cursos, roles y personas"}
          allLabel={ownOnly ? "Todos los cursos" : "Todos los registros"}
          filterValue={filter}
          onFilterChange={setFilter}
          filterOptions={filterOptions}
          onClear={() => { setSearch(""); setFilter(""); }}
        />
      )}
      {visibleRows.length ? (
        <div className="mt-7 overflow-hidden rounded-lg border border-border bg-surface">
          {visibleRows.map(({ record, course }) => {
            const progress = ownOnly ? record : record.courseProgress;
            return (
              <div key={record.id} className={`grid gap-4 border-b border-border p-5 last:border-0 ${ownOnly ? "lg:grid-cols-[minmax(0,1fr)_220px_130px]" : "lg:grid-cols-[minmax(0,1fr)_180px_110px] xl:grid-cols-[minmax(0,1fr)_220px_120px_auto]"} lg:items-center`}>
                <div className="min-w-0">
                  <p className="break-words font-bold">{course.title}</p>
                  {record.student && (
                    <p className="mt-1 break-words text-xs text-text-secondary">
                      {record.student.firstName} {record.student.lastName} · {record.student.email}
                      {record.student.role && ` · ${record.student.role.displayName}`}
                    </p>
                  )}
                </div>
                <ProgressBar value={progress?.completionPercent ?? 0} compact />
                <StatusBadge value={record.enrollment?.status ?? record.status} />
                {can(user, "progress.reset") && <button type="button" className="btn-secondary text-error lg:col-span-3 xl:col-span-1" onClick={() => { setSuccess(""); setResetTarget(record); }}><RotateCcw size={15} /> Reiniciar progreso</button>}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-7">
          <EmptyState
            title={records.length ? "No hay resultados" : "No hay registros de progreso"}
            description={records.length ? "Cambia la búsqueda o el filtro para ver otras inscripciones." : "El progreso aparecerá cuando un participante se inscriba en un curso publicado."}
            action={<BarChart3 className="mx-auto text-text-secondary" />}
          />
        </div>
      )}
      {resetTarget && (
        <div ref={dialogRef} className="fixed inset-0 z-50 grid place-items-center bg-overlay/60 p-4" role="dialog" aria-modal="true" aria-labelledby="reset-progress-title">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-error/10 text-error"><AlertTriangle size={20} /></span><div><h2 id="reset-progress-title" className="text-xl font-bold">¿Reiniciar el progreso del curso?</h2><p className="mt-2 text-sm leading-6 text-text-secondary">Se eliminarán permanentemente los intentos, calificaciones, datos de finalización y el certificado de <strong className="text-text-primary">{resetTarget.student.firstName} {resetTarget.student.lastName}</strong> en <strong className="text-text-primary">{resetTarget.course.title}</strong>. La persona seguirá inscrita y podrá comenzar de nuevo.</p></div></div>
              <button type="button" className="rounded-md p-2 text-text-secondary hover:bg-surface-muted" onClick={() => setResetTarget(null)} aria-label="Cerrar"><X size={18} /></button>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" className="btn-secondary" disabled={resetting} onClick={() => setResetTarget(null)}>Cancelar</button><button type="button" className="btn-primary bg-error hover:bg-error/90" disabled={resetting} onClick={resetProgress}><RotateCcw size={16} /> {resetting ? "Reiniciando..." : "Reiniciar progreso"}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
