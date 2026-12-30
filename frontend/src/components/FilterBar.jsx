import { Search, X } from "lucide-react";

export default function FilterBar({
  searchValue,
  onSearchChange,
  searchLabel = "Buscar",
  searchPlaceholder = "Buscar...",
  filterValue = "",
  onFilterChange,
  filterLabel = "Filtrar por",
  allLabel = "Todas las opciones",
  filterOptions = [],
  onClear,
  compact = false,
  className = ""
}) {
  const hasActiveFilters = Boolean(searchValue.trim() || filterValue);
  const groups = [...new Set(filterOptions.map((option) => option.group).filter(Boolean))];
  const ungroupedOptions = filterOptions.filter((option) => !option.group);

  const labelClass = compact ? "sr-only" : "mb-2 block text-sm font-semibold";
  const inputClass = compact ? "input-field h-11 py-2" : "input-field";

  return (
    <div className={`mt-4 flex flex-col gap-3 sm:flex-row sm:items-end ${className}`}>
      <label className="min-w-0 flex-1">
        <span className={labelClass}>{searchLabel}</span>
        <span className="relative block">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            className={`${inputClass} pl-9`}
            type="search"
            aria-label={searchLabel}
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </span>
      </label>

      {onFilterChange && <label className={compact ? "min-w-0 flex-1" : "sm:w-64"}>
        <span className={labelClass}>{filterLabel}</span>
        <select className={inputClass} value={filterValue} onChange={(event) => onFilterChange(event.target.value)}>
          <option value="">{allLabel}</option>
          {ungroupedOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {filterOptions.filter((option) => option.group === group).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </optgroup>
          ))}
        </select>
      </label>}

      {onClear && hasActiveFilters && <button type="button" className="btn-secondary sm:mb-0.5" onClick={onClear}>
        <X size={16} /> Limpiar
      </button>}
    </div>
  );
}
