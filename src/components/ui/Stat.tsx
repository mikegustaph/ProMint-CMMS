import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  sub?: string;
  t: any;
}

export const Stat: React.FC<StatProps> = ({ label, value, icon: Icon, color, sub, t }) => (
  <div style={{
    background: t.card, border: `1px solid ${t.border}`, borderRadius: 12,
    padding: "18px 20px", display: "flex", gap: 14, alignItems: "center",
  }}>
    <div style={{ background: color + "22", borderRadius: 10, padding: 10, flexShrink: 0 }}>
      <Icon size={20} color={color} />
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 13, color: t.textMuted, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: t.text, lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: t.textFaint, marginTop: 2 }}>{sub}</div>}
    </div>
  </div>
);
