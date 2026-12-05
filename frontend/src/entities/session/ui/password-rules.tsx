import { PASSWORD_RULES } from "../model/password-schema";

// Daftar syarat yang menyala hijau saat terpenuhi.
export const PasswordRules = ({ value }: { value: string }) => (
  <ul aria-label="Syarat password" className="space-y-1 text-xs">
    {PASSWORD_RULES.map((rule) => {
      const ok = rule.test(value);
      return (
        <li key={rule.id} className={ok ? "text-green-700" : "text-gray-500"}>
          <span aria-hidden="true">{ok ? "✓" : "○"}</span> {rule.label}
          <span className="sr-only">{ok ? " (terpenuhi)" : " (belum terpenuhi)"}</span>
        </li>
      );
    })}
  </ul>
);