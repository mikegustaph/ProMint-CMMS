import React, { useState } from 'react';
import { Plus, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Stat } from '../ui/Stat';
import { Badge } from '../ui/Badge';
import { TH, TD } from '../ui/Table';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { PM_SCHEDULES, ASSETS, TEAM_USERS } from '../../constants/mockData';

const statusColor = (status: string, t: any) => {
  const map: Record<string, string> = {
    "Upcoming": t.info, "Due Soon": t.warning, "Overdue": t.danger,
  };
  return map[status] || t.textMuted;
};

interface PreventiveMaintenanceProps {
  t: any;
}

export const PreventiveMaintenance: React.FC<PreventiveMaintenanceProps> = ({ t }) => {
  const [showModal, setShowModal] = useState(false);
  const stats = {
    upcoming: PM_SCHEDULES.filter(p => p.status === "Upcoming").length,
    dueSoon: PM_SCHEDULES.filter(p => p.status === "Due Soon").length,
    overdue: PM_SCHEDULES.filter(p => p.status === "Overdue").length,
  };
  return (
    <div>
      <SectionHeader t={t} title="Preventive Maintenance" sub="Scheduled, time-based and usage-based maintenance plans"
        action={<Btn t={t} icon={Plus} onClick={() => setShowModal(true)}>New PM Schedule</Btn>}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        <Stat t={t} label="Upcoming" value={stats.upcoming} icon={Calendar} color={t.info} />
        <Stat t={t} label="Due Soon" value={stats.dueSoon} icon={Clock} color={t.warning} />
        <Stat t={t} label="Overdue" value={stats.overdue} icon={AlertTriangle} color={t.danger} />
      </div>
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            {["PM ID", "Task Title", "Asset", "Frequency", "Trigger", "Next Due", "Last Done", "Assignee", "Est. Hrs", "Compliance", "Status"].map(h => <TH key={h} t={t}>{h}</TH>)}
          </tr></thead>
          <tbody>
            {PM_SCHEDULES.map(pm => (
              <tr key={pm.id}>
                <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent, fontWeight: 700 }}>{pm.id}</span></TD>
                <TD t={t}><div style={{ fontWeight: 600 }}>{pm.title}</div></TD>
                <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{pm.asset}</span></TD>
                <TD t={t}><span style={{ fontSize: 12 }}>{pm.frequency}</span></TD>
                <TD t={t}><Badge label={pm.trigger} color={t.info} small /></TD>
                <TD t={t}><span style={{ fontSize: 12, fontWeight: 600, color: pm.status === "Overdue" ? t.danger : pm.status === "Due Soon" ? t.warning : t.text }}>{pm.nextDue}</span></TD>
                <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{pm.lastDone}</span></TD>
                <TD t={t}><span style={{ fontSize: 12 }}>{pm.assignee}</span></TD>
                <TD t={t} center>{pm.estHours}h</TD>
                <TD t={t}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: t.border, borderRadius: 3, overflow: "hidden", minWidth: 60 }}>
                      <div style={{ height: "100%", width: `${pm.compliance}%`, borderRadius: 3,
                        background: pm.compliance >= 90 ? t.success : pm.compliance >= 75 ? t.warning : t.danger }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, minWidth: 32 }}>{pm.compliance}%</span>
                  </div>
                </TD>
                <TD t={t}><Badge label={pm.status} color={statusColor(pm.status, t)} small /></TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && (
        <Modal title="Create PM Schedule" onClose={() => setShowModal(false)} t={t} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <div style={{ gridColumn: "1/-1" }}><Input label="PM Task Title" value="" onChange={() => {}} required t={t} /></div>
            <Input label="Asset" value="" onChange={() => {}} options={ASSETS.map(a => a.name)} t={t} />
            <Input label="Frequency" value="Monthly" onChange={() => {}} options={["Daily", "Weekly", "Monthly", "Quarterly", "Semi-Annual", "Annually", "Custom Hours"]} t={t} />
            <Input label="Trigger Type" value="Time" onChange={() => {}} options={["Time", "Usage (Hours)", "Usage (km)", "Condition", "Time+Usage"]} t={t} />
            <Input label="Assigned To" value="" onChange={() => {}} options={TEAM_USERS.map(u => u.name)} t={t} />
            <Input label="Start Date" value="" onChange={() => {}} type="date" t={t} />
            <Input label="Estimated Hours" value="" onChange={() => {}} type="number" t={t} />
            <div style={{ gridColumn: "1/-1" }}><Input label="Checklist / Procedure" value="" onChange={() => {}} type="textarea" t={t} /></div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn t={t} variant="outline" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn t={t} onClick={() => setShowModal(false)}>Save PM Schedule</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};
