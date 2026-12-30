import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Save, UserRound } from "lucide-react";
import PageHeading from "../components/PageHeading.jsx";
import ProfileAvatar from "../components/ProfileAvatar.jsx";
import SettingsSection from "../components/SettingsSection.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useUnsavedChanges from "../hooks/useUnsavedChanges.js";
import { roleLabel } from "../lib/labels.js";
import { avatarColors, profileName } from "../lib/profile.js";

function accountFields(user) {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? "",
    displayName: user.displayName ?? "",
    avatarColor: user.avatarColor ?? "institutional"
  };
}

export default function AccountPage() {
  const { user, updateProfile } = useAuth();
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const current = accountFields(user);
  const profile = { ...current, ...draft };
  const changes = Object.fromEntries(Object.entries(draft).filter(([key, value]) => value !== current[key]));
  const dirty = Object.keys(changes).length > 0;
  useUnsavedChanges(dirty);

  function changeField(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setSaved(false);
  }

  async function save(event) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await updateProfile(changes);
      setDraft({});
      setSaved(true);
    } catch (requestError) {
      const fields = requestError.details?.fieldErrors;
      setError((fields && Object.values(fields).flat().join(". ")) || requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container-page py-10">
      <PageHeading
        eyebrow="Perfil"
        title="Mi cuenta"
        description="Actualiza tus datos personales y elige cómo quieres que aparezca tu perfil en la barra de navegación."
        actions={<Link className="btn-secondary" to="/change-password"><KeyRound size={16} aria-hidden="true" /> Cambiar contraseña</Link>}
      />
      {error && <p role="alert" className="mt-5 rounded-md border border-error bg-error/10 p-4 text-sm text-error">{error}</p>}
      {saved && <p role="status" className="mt-5 rounded-md border border-success bg-success/10 p-4 text-sm text-success">Tu perfil se guardó correctamente.</p>}
      <form className="mt-5" onSubmit={save}>
        <fieldset className="min-w-0 space-y-6" disabled={saving} aria-label="Editar perfil">
          <SettingsSection icon={UserRound} title="Información personal" description="Consulta y actualiza los datos de tu cuenta.">
            <ProfileField label="Nombre" value={profile.firstName} minLength={2} maxLength={80} required autoComplete="given-name" onChange={(value) => changeField("firstName", value)} />
            <ProfileField label="Apellidos" value={profile.lastName} minLength={2} maxLength={80} required autoComplete="family-name" onChange={(value) => changeField("lastName", value)} />
            <ProfileField label="Teléfono" type="tel" value={profile.phone} maxLength={30} autoComplete="tel" onChange={(value) => changeField("phone", value)} placeholder="Opcional" />
            <div>
              <ProfileField label="Correo de acceso" type="email" value={user.email} readOnly aria-describedby="account-email-help" />
              <p id="account-email-help" className="mt-2 text-xs text-text-secondary">El correo de acceso se gestiona desde administración.</p>
            </div>
            {user.organization && (
              <div className="border-t border-border pt-4 text-sm md:col-span-2">
                <span className="font-semibold">Organización</span>
                <p className="mt-1 break-words text-text-secondary">{user.organization.name}</p>
              </div>
            )}
          </SettingsSection>
          <SettingsSection
            leading={<ProfileAvatar user={profile} className="size-11 text-sm" />}
            title="Personalización"
            description={`${profileName(profile) || "Tu nombre"} · ${user.roleDisplayName ?? roleLabel(user.role)}`}
          >
            <ProfileField label="Nombre visible" value={profile.displayName} maxLength={60} onChange={(value) => changeField("displayName", value)} placeholder="Opcional" />
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Color del avatar</span>
              <select className="input-field" value={profile.avatarColor} onChange={(event) => changeField("avatarColor", event.target.value)}>
                {Object.entries(avatarColors).map(([value, color]) => <option key={value} value={value}>{color.label}</option>)}
              </select>
            </label>
          </SettingsSection>
          <div className="sticky bottom-0 z-20 -mx-1 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 p-3 backdrop-blur sm:p-4">
            <span className="text-xs text-text-secondary">{dirty ? "Cambios sin guardar" : "Perfil guardado"}</span>
            <div className="flex w-full flex-wrap justify-end gap-3 sm:w-auto">
              {dirty && <button className="btn-secondary" type="button" onClick={() => { setDraft({}); setError(""); }}>Descartar cambios</button>}
              <button className="btn-primary" type="submit" disabled={!dirty}>
                <Save size={16} aria-hidden="true" /> {saving ? "Guardando…" : "Guardar perfil"}
              </button>
            </div>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

function ProfileField({ label, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <input className="input-field read-only:bg-surface-muted" onChange={onChange && ((event) => onChange(event.target.value))} {...props} />
    </label>
  );
}
