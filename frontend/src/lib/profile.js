export const avatarColors = {
  institutional: { label: "Institucional", classes: "bg-primary/10 text-primary" },
  green: { label: "Verde", classes: "bg-emerald-100 text-emerald-900" },
  gold: { label: "Dorado", classes: "bg-amber-100 text-amber-900" },
  violet: { label: "Violeta", classes: "bg-violet-100 text-violet-900" },
  slate: { label: "Gris", classes: "bg-slate-200 text-slate-800" }
};

export function profileName(user) {
  return user.displayName?.trim() || [user.firstName, user.lastName].filter(Boolean).join(" ");
}
