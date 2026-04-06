import React, { useState, useEffect } from 'react';
import { 
  Plus, Calendar, Wrench, CheckCircle, Activity, 
  BarChart2, Package, TrendingDown, UserCheck, Factory, 
  Eye, Download, History, Search, Loader2, Clock, User as UserIcon, Database
} from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { TH, TD } from '../ui/Table';
import { api } from '../../services/api';
import { PLANTS } from '../../constants/mockData';
import { AuditLog } from '../../types/cmms';

interface ReportsModuleProps {
  t: any;
  userProfile?: any;
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({ t, userProfile }) => {
  const [activeTab, setActiveTab] = useState<"reports" | "audit">("reports");
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (activeTab === "audit") {
      fetchAuditLogs();
    }
  }, [activeTab]);

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await api.getAuditLogs();
      setAuditLogs(data);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoadingLogs(false);
    }
  };

  const reportTypes = [
    { id: "wo-summary", name: "Work Order Summary", desc: "All WOs with status, assignee, completion time", icon: Wrench, color: t.info },
    { id: "pm-compliance", name: "PM Compliance Report", desc: "Preventive maintenance completion vs schedule", icon: CheckCircle, color: t.success },
    { id: "asset-health", name: "Asset Health Report", desc: "Equipment health scores and maintenance history", icon: Activity, color: t.warning },
    { id: "maintenance-cost", name: "Maintenance Cost Analysis", desc: "Labour and parts cost breakdown by asset/plant", icon: BarChart2, color: t.accent },
    { id: "inventory-status", name: "Inventory Status Report", desc: "Stock levels, reorder analysis, usage trends", icon: Package, color: t.purple },
    { id: "downtime-analysis", name: "Downtime Analysis", desc: "MTTR, MTBF and asset availability report", icon: TrendingDown, color: t.danger },
    { id: "technician-perf", name: "Technician Performance", desc: "WOs completed, hours logged, efficiency metrics", icon: UserCheck, color: t.info },
    { id: "plant-overview", name: "Multi-Plant Overview", desc: "Cross-plant KPI comparison and benchmarks", icon: Factory, color: t.success },
  ];

  const filteredLogs = auditLogs.filter(log => 
    log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.module.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.targetId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <SectionHeader t={t} title="Reports & Analytics" sub="Generate, schedule and export maintenance reports"
        action={
          <div style={{ display: "flex", gap: 8 }}>
            <Btn t={t} variant={activeTab === "reports" ? "primary" : "outline"} icon={BarChart2} onClick={() => setActiveTab("reports")}>Reports</Btn>
            <Btn t={t} variant={activeTab === "audit" ? "primary" : "outline"} icon={History} onClick={() => setActiveTab("audit")}>Audit Log</Btn>
          </div>
        }
      />

      {activeTab === "reports" ? (
        <>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16, marginBottom: 20 }}>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: 1, minWidth: 150 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Date Range</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input type="date" defaultValue="2025-01-01" style={{ padding: "8px 10px", background: t.bg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 12 }} />
                  <span style={{ color: t.textMuted, alignSelf: "center" }}>—</span>
                  <input type="date" defaultValue="2025-01-31" style={{ padding: "8px 10px", background: t.bg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 12 }} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Plant Filter</div>
                <select style={{ padding: "8px 12px", background: t.bg, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 12 }}>
                  <option>All Plants</option>
                  {PLANTS.map(p => <option key={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: t.textMuted, marginBottom: 6, textTransform: "uppercase" }}>Export Format</div>
                <div style={{ display: "flex", gap: 6 }}>
                  {["PDF", "CSV", "XLSX"].map(fmt => (
                    <button key={fmt} style={{ padding: "8px 14px", background: t.accent + "22", border: `1px solid ${t.accent}44`,
                      borderRadius: 6, color: t.accent, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{fmt}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
            {reportTypes.map(r => (
              <div key={r.id} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16 }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
                  <div style={{ background: r.color + "20", borderRadius: 8, padding: 8, flexShrink: 0 }}>
                    <r.icon size={18} color={r.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: t.text }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: t.textMuted, marginTop: 3, lineHeight: 1.4 }}>{r.desc}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button style={{ flex: 1, padding: "7px 10px", background: r.color + "15", border: `1px solid ${r.color}33`,
                    borderRadius: 6, color: r.color, fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <Eye size={12} /> Preview
                  </button>
                  <button style={{ flex: 1, padding: "7px 10px", background: t.accent, border: "none",
                    borderRadius: 6, color: "#000", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <Download size={12} /> Export
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
            <Search size={16} color={t.textMuted} />
            <input 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search audit logs by user, action, module or details..."
              style={{ background: "none", border: "none", color: t.text, fontSize: 14, outline: "none", flex: 1 }}
            />
          </div>

          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden", position: "relative", minHeight: 400 }}>
            {loadingLogs && (
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
                <Loader2 className="animate-spin" color={t.accent} />
              </div>
            )}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
                <thead>
                  <tr>
                    <TH t={t}>Timestamp</TH>
                    <TH t={t}>User</TH>
                    <TH t={t}>Action</TH>
                    <TH t={t}>Module</TH>
                    <TH t={t}>Target ID</TH>
                    <TH t={t}>Details</TH>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map(log => (
                    <tr key={log.id}>
                      <TD t={t}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: t.textMuted }}>
                          <Clock size={12} />
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </TD>
                      <TD t={t}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 24, height: 24, borderRadius: "50%", background: t.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: t.accent }}>
                            {log.userName[0]}
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600 }}>{log.userName}</span>
                        </div>
                      </TD>
                      <TD t={t}>
                        <div style={{ 
                          display: "inline-block", padding: "3px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700,
                          background: log.action === "Delete" ? t.danger + "22" : log.action === "Create" ? t.success + "22" : t.info + "22",
                          color: log.action === "Delete" ? t.danger : log.action === "Create" ? t.success : t.info
                        }}>
                          {log.action.toUpperCase()}
                        </div>
                      </TD>
                      <TD t={t}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                          <Database size={12} color={t.textMuted} />
                          {log.module}
                        </div>
                      </TD>
                      <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent }}>{log.targetId}</span></TD>
                      <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{log.details}</span></TD>
                    </tr>
                  ))}
                  {!loadingLogs && filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: 40, color: t.textMuted }}>No audit logs found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
