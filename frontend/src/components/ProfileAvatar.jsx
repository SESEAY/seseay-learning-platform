import { UserRound } from "lucide-react";
import { avatarColors, profileName } from "../lib/profile.js";

export default function ProfileAvatar({ user, className = "" }) {
  const words = profileName(user).trim().split(/\s+/).filter(Boolean);
  const initials = words.length > 1
    ? [words[0], words.at(-1)].map((word) => Array.from(word)[0]).join("")
    : Array.from(words[0] ?? "").slice(0, 2).join("");
  const color = avatarColors[user.avatarColor] ?? avatarColors.institutional;
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-bold ${color.classes} ${className}`} aria-hidden="true">
      {initials.toLocaleUpperCase("es-MX") || <UserRound size={16} />}
    </span>
  );
}
