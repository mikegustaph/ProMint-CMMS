import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Input } from '../ui/Input';
import { PLANTS } from '../../constants/mockData';

interface SettingsModuleProps {
  t: any;
  theme: string;
  setTheme: (val: string) => void;
  language: string;
  setLanguage: (val: string) => void;
}

interface ToggleProps {
  val: boolean;
  onChange: (v: boolean) => void;
}

const Toggle: React.FC<ToggleProps> = ({ val, onChange }) => (
  <button onClick={() => onChange(!val)} style={{
    background: val ? "#22c55e" : "#2d3a52", border: "none", borderRadius: 20, width: 42, height: 22,
    cursor: "pointer", position: "relative", transition: "background 0.2s",
  }}>
    <div style={{ position: "absolute", top: 3, left: val ? 22 : 3, width: 16, height: 16,
      borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
  </button>
);

interface SectionProps {
  title: string;
  children: React.ReactNode;
  t: any;
}

const Section: React.FC<SectionProps> = ({ title, children, t }) => (
  <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "18px 20px", marginBottom: 16 }}>
    <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 16, paddingBottom: 10, borderBottom: `1px solid ${t.border}` }}>{title}</div>
    {children}
  </div>
);

interface RowProps {
  label: string;
  desc?: string;
  children: React.ReactNode;
  t: any;
}

const Row: React.FC<RowProps> = ({ label, desc, children, t }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${t.border}22` }}>
    <div>
      <div style={{ fontSize: 13, fontWeight: 500, color: t.text }}>{label}</div>
      {desc && <div style={{ fontSize: 12, color: t.textMuted }}>{desc}</div>}
    </div>
    {children}
  </div>
);

export const SettingsModule: React.FC<SettingsModuleProps> = ({ t, theme, setTheme, language, setLanguage }) => {
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true, overdueAlert: true, lowStock: true });
  const [modules, setModules] = useState({ workorders: true, pm: true, assets: true, inventory: true, jobcards: true, reports: true });

  return (
    <div style={{ maxWidth: 700 }}>
      <SectionHeader t={t} title="Settings" sub="Customize your ProMaint CMMS experience" />

      <Section title="Appearance" t={t}>
        <Row label="Theme" desc="Choose your preferred color theme" t={t}>
          <div style={{ display: "flex", gap: 8 }}>
            {["dark", "light"].map(th => (
              <button key={th} onClick={() => setTheme(th)} style={{
                padding: "7px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: theme === th ? t.accent : t.bg, color: theme === th ? "#000" : t.textMuted,
                border: `1px solid ${theme === th ? t.accent : t.border}`,
              }}>{th.charAt(0).toUpperCase() + th.slice(1)}</button>
            ))}
          </div>
        </Row>
        <Row label="Language" desc="Select display language" t={t}>
          <select value={language} onChange={e => setLanguage(e.target.value)} style={{
            padding: "7px 12px", background: t.bg, border: `1px solid ${t.border}`, borderRadius: 8, color: t.text, fontSize: 12,
          }}>
            {[["en", "English"], ["sw", "Kiswahili"], ["fr", "Français"], ["ar", "العربية"]].map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </Row>
      </Section>

      <Section title="Notifications" t={t}>
        {[["email", "Email Notifications", "Receive updates via email"],
          ["sms", "SMS Alerts", "Text message for critical events"],
          ["push", "Push Notifications", "Browser / mobile push alerts"],
          ["overdueAlert", "Overdue PM Alerts", "Alert when PMs are overdue"],
          ["lowStock", "Low Stock Alerts", "Alert when parts hit reorder level"],
        ].map(([k, label, desc]) => (
          <Row key={k} label={label} desc={desc} t={t}>
            <Toggle val={(notifications as any)[k]} onChange={v => setNotifications(p => ({ ...p, [k]: v }))} />
          </Row>
        ))}
      </Section>

      <Section title="Module Visibility" t={t}>
        <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 12 }}>Enable or disable modules in the navigation sidebar</div>
        {[["workorders", "Work Orders"], ["pm", "Preventive Maintenance"],
          ["assets", "Asset Registry"], ["inventory", "Inventory"],
          ["jobcards", "Job Cards"], ["reports", "Reports"],
        ].map(([k, label]) => (
          <Row key={k} label={label} t={t}>
            <Toggle val={(modules as any)[k]} onChange={v => setModules(p => ({ ...p, [k]: v }))} />
          </Row>
        ))}
      </Section>

      <Section title="Organization" t={t}>
        <Input label="Organization Name" value="ProMaint Industries TZ" onChange={() => {}} t={t} />
        <Input label="Default Plant" value="Plant Alpha — Dar es Salaam" onChange={() => {}} options={PLANTS.map(p => p.name)} t={t} />
        <Input label="Currency" value="TZS — Tanzanian Shilling" onChange={() => {}} options={["TZS — Tanzanian Shilling", "USD — US Dollar", "KES — Kenyan Shilling", "UGX — Ugandan Shilling"]} t={t} />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Btn t={t} icon={CheckCircle}>Save Settings</Btn>
        </div>
      </Section>
    </div>
  );
};
