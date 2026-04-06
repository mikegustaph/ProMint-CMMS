import React from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';

interface BtnProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "outline" | "danger";
  small?: boolean;
  t: any;
  icon?: LucideIcon;
  loading?: boolean;
}

export const Btn: React.FC<BtnProps> = ({ children, onClick, variant = "primary", small, t, icon: Icon, loading }) => {
  const isPrimary = variant === "primary";
  const isGhost = variant === "ghost";
  const isDanger = variant === "danger";
  return (
    <button onClick={onClick} disabled={loading} style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: small ? "6px 12px" : "9px 16px",
      background: isPrimary ? t.accent : isDanger ? t.danger : isGhost ? "transparent" : t.card,
      color: isPrimary || isDanger ? "#000" : t.text,
      border: `1px solid ${isPrimary ? t.accent : isDanger ? t.danger : t.border}`,
      borderRadius: 8, fontSize: small ? 12 : 13, fontWeight: 600,
      cursor: loading ? "not-allowed" : "pointer", transition: "opacity 0.15s",
      opacity: loading ? 0.7 : 1,
    }}>
      {loading ? <Loader2 size={small ? 13 : 15} className="animate-spin" /> : Icon && <Icon size={small ? 13 : 15} />}
      {children}
    </button>
  );
};
