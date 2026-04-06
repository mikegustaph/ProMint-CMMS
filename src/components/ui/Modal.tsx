import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  t: any;
  wide?: boolean;
}

export const Modal: React.FC<ModalProps> = ({ title, onClose, children, t, wide }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: 20,
  }}>
    <div style={{
      background: t.card, border: `1px solid ${t.border}`,
      borderRadius: 14, width: "100%", maxWidth: wide ? 780 : 540,
      maxHeight: "90vh", overflowY: "auto", position: "relative",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 20px", borderBottom: `1px solid ${t.border}` }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: t.text }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted }}>
          <X size={18} />
        </button>
      </div>
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  </div>
);
