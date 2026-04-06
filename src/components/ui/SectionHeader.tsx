import React from 'react';

interface SectionHeaderProps {
  title: string;
  sub?: string;
  action?: React.ReactNode;
  t: any;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, sub, action, t }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: t.text }}>{title}</h2>
      {sub && <p style={{ margin: "4px 0 0", fontSize: 13, color: t.textMuted }}>{sub}</p>}
    </div>
    {action}
  </div>
);
