import { can } from "../lib/permissions.js";
import {
  Award,
  BarChart3,
  BookOpen,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  X
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { roleLabel } from "../lib/labels.js";
import { profileName } from "../lib/profile.js";
import Logo from "./Logo.jsx";
import ProfileAvatar from "./ProfileAvatar.jsx";

const navigation = [
  ["Inicio", "/admin", LayoutDashboard, "reports.view"],
  ["Mi aprendizaje", "/learning", LibraryBig, "learning.view"],
  ["Cursos", "/instructor", BookOpen, "courses.view"],
  ["Progreso", "/progress", BarChart3, "progress.view"],
  ["Calificaciones", "/grades", GraduationCap, "grades.view"],
  ["Certificados", "/certificates", Award, "certificates.view", "certificate_templates.view"]
];

const management = [
  ["Usuarios", "/admin/users", Users, "users.view"],
  ["Roles y permisos", "/admin/roles", ShieldCheck, "roles.view"],
  ["Configuración", "/admin/settings", Settings, "settings.view"]
];

const tabStyle = "flex min-h-11 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors";
const menuItemStyle = "flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold hover:bg-surface-muted";

function isCurrentSection(pathname, href) {
  if (pathname === href) return true;
  if (href === "/instructor") return Boolean(matchPath("/courses/:id/builder", pathname));
  return href === "/learning" && Boolean(matchPath("/courses/:id/class", pathname));
}

function HeaderDropdown({ open, onToggle, onClose, label, buttonClass, panelClass, children }) {
  const menuId = useId();
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function closeOnOutsidePress(event) {
      if (!containerRef.current?.contains(event.target)) onClose();
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open, onClose]);

  function handleEscape(event) {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    onClose();
    buttonRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleEscape}>
      <button ref={buttonRef} type="button" className={buttonClass} aria-expanded={open} aria-controls={menuId} onClick={onToggle}>
        {label}
        <ChevronDown size={15} aria-hidden="true" className={open ? "rotate-180" : ""} />
      </button>
      <div id={menuId} hidden={!open} className={panelClass}>
        {children}
      </div>
    </div>
  );
}

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const menuButtonRef = useRef(null);
  const isAllowed = ([, , , ...keys]) => keys.some((key) => can(user, key));
  const links = navigation.filter(isAllowed);
  const managementLinks = management.filter(isAllowed);
  const currentSection = [...links, ...managementLinks].find(([, href]) => isCurrentSection(pathname, href))?.[0];
  const managementActive = managementLinks.some(([, href]) => isCurrentSection(pathname, href));
  const fullName = profileName(user);
  const closeDropdown = useCallback(() => setDropdown(""), []);

  function closeNavigation() {
    setMenuOpen(false);
    closeDropdown();
  }

  useEffect(() => {
    setMenuOpen(false);
    closeDropdown();
  }, [pathname, closeDropdown]);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      await navigate("/login");
    } catch (error) {
      closeDropdown();
      setLogoutError(error.message);
    }
  }

  return (
    <header className="border-b border-border bg-surface">
      {logoutError && <p role="alert" className="container-page py-2 text-sm text-error">{logoutError}</p>}
      <div className="container-page flex items-center justify-between gap-3 py-5 sm:gap-6 sm:py-7 lg:py-8">
        <div className="min-w-0 flex-1"><Logo /></div>
        <HeaderDropdown
          open={dropdown === "account"}
          onToggle={() => setDropdown((current) => current === "account" ? "" : "account")}
          onClose={closeDropdown}
          label={<><ProfileAvatar user={user} className="size-8 text-xs" /><span className="sr-only sm:not-sr-only">Mi cuenta</span></>}
          buttonClass="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-sm font-semibold text-text-primary hover:bg-surface-muted sm:px-3"
          panelClass="absolute right-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-surface p-1.5 shadow-lg"
        >
          <div className="border-b border-border px-3 pb-2 pt-1.5">
            <p className="break-words text-sm font-semibold">{fullName}</p>
            <p className="mt-0.5 break-words text-xs text-text-secondary">{user?.roleDisplayName ?? roleLabel(user?.role)}</p>
          </div>
          <Link to="/account" className={menuItemStyle} onClick={closeNavigation}><UserRound size={16} aria-hidden="true" /> Mi cuenta</Link>
          <button type="button" onClick={handleLogout} className={`${menuItemStyle} text-error`}><LogOut size={16} aria-hidden="true" /> Cerrar sesión</button>
        </HeaderDropdown>
      </div>
      {(links.length > 0 || managementLinks.length > 0) && (
        <div className="border-t border-border/70">
          <div className="container-page py-3 sm:py-4">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => { setMenuOpen((open) => !open); closeDropdown(); }}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left text-sm font-semibold text-text-primary hover:bg-surface-muted lg:hidden"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
              aria-controls="main-navigation"
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              <span>{currentSection ?? "Menú"}</span>
              <ChevronDown size={16} aria-hidden="true" className={`ml-auto ${menuOpen ? "rotate-180" : ""}`} />
            </button>
            <nav
              id="main-navigation"
              className={`${menuOpen ? "grid pt-2" : "hidden"} gap-x-2 gap-y-1 lg:flex lg:flex-wrap lg:items-center lg:pt-0`}
              aria-label="Navegación principal"
              onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) {
                  closeNavigation();
                  menuButtonRef.current?.focus();
                }
              }}
            >
              {links.map(([label, href, Icon]) => {
                const active = isCurrentSection(pathname, href);
                return (
                  <Link
                    key={href}
                    to={href}
                    onClick={closeNavigation}
                    aria-current={active ? "page" : undefined}
                    className={`${tabStyle} ${active ? "border-primary text-primary" : "border-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary"}`}
                  >
                    <Icon size={16} className="lg:hidden" aria-hidden="true" /> {label}
                  </Link>
                );
              })}
              {managementLinks.length > 0 && (
                <HeaderDropdown
                  open={dropdown === "management"}
                  onToggle={() => setDropdown((current) => current === "management" ? "" : "management")}
                  onClose={closeDropdown}
                  label={<><Settings size={16} className="lg:hidden" aria-hidden="true" /> Gestión</>}
                  buttonClass={`${tabStyle} w-full justify-start hover:bg-surface-muted lg:w-auto ${managementActive ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-primary"}`}
                  panelClass="ml-3 border-l border-border pl-2 lg:absolute lg:left-0 lg:top-full lg:z-20 lg:ml-0 lg:mt-2 lg:w-56 lg:rounded-lg lg:border lg:bg-surface lg:p-1.5 lg:shadow-lg"
                >
                  {managementLinks.map(([label, href, Icon]) => {
                    const active = isCurrentSection(pathname, href);
                    return (
                      <Link key={href} to={href} onClick={closeNavigation} aria-current={active ? "page" : undefined} className={`${menuItemStyle} ${active ? "bg-primary/10 text-primary" : "text-text-secondary hover:text-text-primary"}`}>
                        <Icon size={16} aria-hidden="true" /> {label}
                      </Link>
                    );
                  })}
                </HeaderDropdown>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
