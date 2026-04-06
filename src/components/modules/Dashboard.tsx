import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { Wrench, AlertTriangle, Gauge, Package, CheckCircle, Layers, Loader2 } from 'lucide-react';
import { Stat } from '../ui/Stat';
import { Badge } from '../ui/Badge';
import { TD, TH } from '../ui/Table';
import { api } from '../../services/api';
import { WorkOrder, Asset, InventoryItem } from '../../types/cmms';
import { PM_SCHEDULES } from '../../constants/mockData';

const monthlyWOData = [
  { month: "Aug", planned: 18, unplanned: 8, emergency: 2 },
  { month: "Sep", planned: 21, unplanned: 11, emergency: 1 },
  { month: "Oct", planned: 19, unplanned: 9, emergency: 3 },
  { month: "Nov", planned: 24, unplanned: 7, emergency: 1 },
  { month: "Dec", planned: 22, unplanned: 12, emergency: 4 },
  { month: "Jan", planned: 16, unplanned: 6, emergency: 2 },
];

const pmComplianceData = [
  { month: "Aug", compliance: 78 }, { month: "Sep", compliance: 82 },
  { month: "Oct", compliance: 85 }, { month: "Nov", compliance: 79 },
  { month: "Dec", compliance: 88 }, { month: "Jan", compliance: 91 },
];

const statusColor = (status: string, t: any) => {
  const map: Record<string, string> = {
    "Open": t.info, "In Progress": t.warning, "On Hold": t.purple,
    "Completed": t.success, "Cancelled": t.textMuted,
    "Critical": t.danger, "High": "#f97316", "Medium": t.warning, "Low": t.textMuted,
  };
  return map[status] || t.textMuted;
};

interface DashboardProps {
  t: any;
  onNavigate: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ t, onNavigate }) => {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [woData, assetData, invData] = await Promise.all([
        api.getWorkOrders(),
        api.getAssets(),
        api.getInventory()
      ]);
      setWorkOrders(woData);
      setAssets(assetData);
      setInventory(invData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const open = workOrders.filter(w => w.status === "Open").length;
  const inProgress = workOrders.filter(w => w.status === "In Progress").length;
  const overdue = PM_SCHEDULES.filter(p => p.status === "Overdue").length;
  const criticalAssets = assets.filter(a => a.health < 50).length;
  const lowStock = inventory.filter(i => i.stock <= i.minStock).length;

  const woStatusData = [
    { name: "Open", value: workOrders.filter(w => w.status === "Open").length, color: "#3b82f6" },
    { name: "In Progress", value: workOrders.filter(w => w.status === "In Progress").length, color: "#f59e0b" },
    { name: "On Hold", value: workOrders.filter(w => w.status === "On Hold").length, color: "#a78bfa" },
    { name: "Completed", value: workOrders.filter(w => w.status === "Completed").length, color: "#22c55e" },
  ];

  const assetHealthData = assets.slice(0, 6).map(a => ({ 
    name: a.name.split(" ").slice(0, 2).join(" "), 
    health: a.health 
  }));

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
        <Loader2 className="animate-spin" size={32} color={t.accent} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: t.text }}>Operations Dashboard</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: t.textMuted }}>
          Live overview · Plants: Alpha, Beta, Gamma · Updated {new Date().toLocaleDateString()}
        </p>
      </div>

      {/* KPI Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14, marginBottom: 24 }}>
        <Stat t={t} label="Open Work Orders" value={open} icon={Wrench} color={t.info} sub={`${inProgress} in progress`} />
        <Stat t={t} label="Overdue PMs" value={overdue} icon={AlertTriangle} color={t.danger} sub="Need immediate action" />
        <Stat t={t} label="Critical Assets" value={criticalAssets} icon={Gauge} color={t.warning} sub="Health score < 50%" />
        <Stat t={t} label="Low Stock Items" value={lowStock} icon={Package} color={t.purple} sub="Below reorder level" />
        <Stat t={t} label="PM Compliance" value="91%" icon={CheckCircle} color={t.success} sub="This month" />
        <Stat t={t} label="Total Assets" value={assets.length} icon={Layers} color={t.accent} sub="Across 3 plants" />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>Monthly Work Orders</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 14 }}>By maintenance type — last 6 months</div>
          <div style={{ display: "flex", gap: 14, marginBottom: 10 }}>
            {[["Planned", t.info], ["Unplanned", t.warning], ["Emergency", t.danger]].map(([k, c]) => (
              <span key={k} style={{ fontSize: 12, color: t.textMuted, display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />{k}
              </span>
            ))}
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyWOData} barSize={10} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="planned" fill={t.info} radius={[3, 3, 0, 0]} />
                <Bar dataKey="unplanned" fill={t.warning} radius={[3, 3, 0, 0]} />
                <Bar dataKey="emergency" fill={t.danger} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>Work Order Status</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 14 }}>Current distribution</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ height: 180, flex: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={woStatusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                    dataKey="value" paddingAngle={3} stroke="none">
                    {woStatusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 120 }}>
              {woStatusData.map(d => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: t.textMuted, flex: 1 }}>{d.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>PM Compliance (%)</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 14 }}>Target: 90% — trending upward</div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pmComplianceData}>
                <defs>
                  <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={t.success} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={t.success} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={t.border} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="compliance" stroke={t.success} strokeWidth={2.5} fill="url(#compGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 4 }}>Asset Health Score</div>
          <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 14 }}>Top 6 assets by criticality</div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assetHealthData} layout="vertical" barSize={12}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.border} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10, fill: t.textMuted }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: t.cardAlt, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="health" radius={[0, 4, 4, 0]}>
                  {assetHealthData.map((e, i) => (
                    <Cell key={i} fill={e.health >= 80 ? t.success : e.health >= 60 ? t.warning : t.danger} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "14px 18px", borderBottom: `1px solid ${t.border}` }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: t.text }}>Recent Work Orders</div>
          <button onClick={() => onNavigate("workorders")} style={{
            fontSize: 12, color: t.accent, background: "none", border: "none", cursor: "pointer", fontWeight: 600
          }}>View All →</button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>
            {["WO#", "Title", "Type", "Priority", "Status", "Assignee", "Due Date"].map(h => <TH key={h} t={t}>{h}</TH>)}
          </tr></thead>
          <tbody>
            {workOrders.slice(0, 5).map(wo => (
              <tr key={wo.id} style={{ transition: "background 0.1s" }}>
                <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 12, color: t.accent }}>{wo.id}</span></TD>
                <TD t={t}><span style={{ fontWeight: 500 }}>{wo.title}</span></TD>
                <TD t={t}><Badge label={wo.type} color={statusColor(wo.priority, t)} small /></TD>
                <TD t={t}><Badge label={wo.priority} color={statusColor(wo.priority, t)} small /></TD>
                <TD t={t}><Badge label={wo.status} color={statusColor(wo.priority, t)} small /></TD>
                <TD t={t}><span style={{ fontSize: 12 }}>{wo.assignee}</span></TD>
                <TD t={t}><span style={{ fontSize: 12, color: wo.status !== "Completed" && wo.due < "2025-01-14" ? t.danger : t.textMuted }}>{wo.due}</span></TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
