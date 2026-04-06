import React from 'react';
import { Plus, Factory, MapPin } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { PLANTS } from '../../constants/mockData';

interface PlantsModuleProps {
  t: any;
}

export const PlantsModule: React.FC<PlantsModuleProps> = ({ t }) => (
  <div>
    <SectionHeader t={t} title="Plants & Locations" sub="Multi-site hierarchy: Organization → Plants → Locations → Assets"
      action={<Btn t={t} icon={Plus}>Add Plant</Btn>}
    />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
      {PLANTS.map(p => (
        <div key={p.id} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ background: t.accent + "15", borderBottom: `1px solid ${t.border}`, padding: "14px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Factory size={20} color={t.accent} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: t.text }}>{p.name}</div>
                <div style={{ fontSize: 12, color: t.textMuted, display: "flex", alignItems: "center", gap: 4 }}>
                  <MapPin size={11} />{p.location}
                </div>
              </div>
            </div>
          </div>
          <div style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", gap: 24 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: t.text }}>{p.assets}</div>
                <div style={{ fontSize: 11, color: t.textMuted }}>Total Assets</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: p.activeWOs > 5 ? t.danger : t.warning }}>{p.activeWOs}</div>
                <div style={{ fontSize: 11, color: t.textMuted }}>Active WOs</div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
