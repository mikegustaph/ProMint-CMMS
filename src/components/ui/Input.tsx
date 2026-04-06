import React from 'react';

interface InputProps {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: string;
  options?: string[];
  t: any;
  required?: boolean;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, value, onChange, type = "text", options, t, required, error }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: t.textMuted,
      marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>
      {label}{required && <span style={{ color: t.danger }}> *</span>}
    </label>
    {options ? (
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        width: "100%", padding: "9px 12px", background: t.bg,
        border: `1px solid ${error ? t.danger : t.border}`, borderRadius: 8, color: t.text, fontSize: 13,
      }}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    ) : type === "textarea" ? (
      <textarea value={value as string} onChange={e => onChange(e.target.value)} rows={3} style={{
        width: "100%", padding: "9px 12px", background: t.bg,
        border: `1px solid ${error ? t.danger : t.border}`, borderRadius: 8, color: t.text,
        fontSize: 13, resize: "vertical", boxSizing: "border-box",
      }} />
    ) : (
      <input type={type} value={value} onChange={e => onChange(e.target.value)} style={{
        width: "100%", padding: "9px 12px", background: t.bg,
        border: `1px solid ${error ? t.danger : t.border}`, borderRadius: 8, color: t.text,
        fontSize: 13, boxSizing: "border-box",
      }} />
    )}
    {error && <div style={{ fontSize: 11, color: t.danger, marginTop: 4 }}>{error}</div>}
  </div>
);
