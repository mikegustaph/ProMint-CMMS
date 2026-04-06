import React from 'react';

interface THProps {
  children: React.ReactNode;
  t: any;
}

export const TH: React.FC<THProps> = ({ children, t }) => (
  <th style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 600,
    color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em",
    borderBottom: `1px solid ${t.border}`, whiteSpace: "nowrap" }}>{children}</th>
);

interface TDProps {
  children: React.ReactNode;
  t: any;
  center?: boolean;
}

export const TD: React.FC<TDProps> = ({ children, t, center }) => (
  <td style={{ padding: "11px 14px", fontSize: 13, color: t.text,
    borderBottom: `1px solid ${t.border}22`, textAlign: center ? "center" : "left",
    verticalAlign: "middle" }}>{children}</td>
);
