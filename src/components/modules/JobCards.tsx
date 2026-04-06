import React, { useState } from 'react';
import { Plus, Download, Edit, X } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Badge } from '../ui/Badge';
import { JOB_CARDS } from '../../constants/mockData';
import { JobCard } from '../../types/cmms';

const statusColor = (status: string, t: any) => {
  const map: Record<string, string> = {
    "Approved": t.success, "In Progress": t.warning, "Pending Parts": t.warning, "Open": t.info, "Completed": t.success,
    "Critical": t.danger, "High": "#f97316", "Medium": t.warning, "Low": t.textMuted,
  };
  return map[status] || t.textMuted;
};

interface JobCardsProps {
  t: any;
}

export const JobCards: React.FC<JobCardsProps> = ({ t }) => {
  const [selected, setSelected] = useState<JobCard | null>(null);
  return (
    <div>
      <SectionHeader t={t} title="Job Cards" sub="Formal documentation for maintenance work requests"
        action={<Btn t={t} icon={Plus}>New Job Card</Btn>}
      />
      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 360px" : "1fr", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
          {JOB_CARDS.map(jc => (
            <div key={jc.id} onClick={() => setSelected(jc.id === selected?.id ? null : jc)}
              style={{ background: t.card, border: `1px solid ${selected?.id === jc.id ? t.accent : t.border}`,
                borderRadius: 12, padding: 16, cursor: "pointer", transition: "border-color 0.15s" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent, fontWeight: 700 }}>{jc.id}</span>
                  <span style={{ marginLeft: 8 }}><Badge label={jc.priority} color={statusColor(jc.priority, t)} small /></span>
                </div>
                <Badge label={jc.status} color={statusColor(jc.status, t)} small />
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: t.text, marginBottom: 6, lineHeight: 1.3 }}>{jc.title}</div>
              <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 6 }}>Asset: {jc.asset}</div>
              <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 10 }}>Linked: <span style={{ color: t.info }}>{jc.wo}</span></div>
              <div style={{ fontSize: 11, color: t.textFaint, borderTop: `1px solid ${t.border}`, paddingTop: 8,
                display: "flex", justifyContent: "space-between" }}>
                <span>Requested: {jc.requestDate}</span>
                <span>By: {jc.requestedBy}</span>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18, height: "fit-content" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>Job Card Detail</div>
                <div style={{ fontSize: 12, fontFamily: "monospace", color: t.accent }}>{selected.id}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted }}><X size={16} /></button>
            </div>
            <div style={{ marginBottom: 12 }}><Badge label={selected.status} color={statusColor(selected.status, t)} /></div>
            <div style={{ fontWeight: 700, fontSize: 14, color: t.text, marginBottom: 14, lineHeight: 1.4 }}>{selected.title}</div>
            {[["Work Order", selected.wo], ["Asset", selected.asset], ["Requested By", selected.requestedBy],
              ["Request Date", selected.requestDate], ["Approved By", selected.approvedBy], ["Priority", selected.priority]
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${t.border}22` }}>
                <span style={{ fontSize: 12, color: t.textMuted }}>{k}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: t.text }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 12, padding: 12, background: t.bg, borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Description</div>
              <div style={{ fontSize: 12, color: t.text, lineHeight: 1.6 }}>{selected.description}</div>
            </div>
            <div style={{ marginTop: 12, padding: 12, background: t.bg, borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Labour</div>
              <div style={{ fontSize: 12, color: t.text }}>{selected.labour}</div>
            </div>
            <div style={{ marginTop: 12, padding: 12, background: t.bg, borderRadius: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Materials</div>
              <div style={{ fontSize: 12, color: t.text }}>{selected.materials}</div>
            </div>
            <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 12px", background: t.accent + "15", borderRadius: 8, border: `1px solid ${t.accent}33` }}>
              <span style={{ fontSize: 12, color: t.textMuted }}>Estimated Cost</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: t.accent }}>TZS {selected.estimatedCost.toLocaleString()}</span>
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
              <Btn t={t} small icon={Download}>Export PDF</Btn>
              <Btn t={t} small variant="ghost" icon={Edit}>Edit</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
