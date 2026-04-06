import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Search, Eye, Edit, Filter, X, RotateCcw, Loader2, Trash2, Lock } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Badge } from '../ui/Badge';
import { TH, TD } from '../ui/Table';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { api } from '../../services/api';
import { supabase } from '../../lib/supabase';
import { PLANTS, ASSETS, TEAM_USERS } from '../../constants/mockData';
import { WorkOrder, Asset } from '../../types/cmms';
import { hasPermission } from '../../constants/permissions';

const statusColor = (status: string, t: any) => {
  const map: Record<string, string> = {
    "Open": t.info, "In Progress": t.warning, "On Hold": t.purple,
    "Completed": t.success, "Cancelled": t.textMuted,
    "Critical": t.danger, "High": "#f97316", "Medium": t.warning, "Low": t.textMuted,
  };
  return map[status] || t.textMuted;
};

const STORAGE_KEY = 'promaint_wo_filters';

const INITIAL_FILTERS = {
  type: "All",
  status: "All",
  priority: "All",
  asset: "All",
  assignee: "All",
  search: ""
};

interface WorkOrdersProps {
  t: any;
  currentUserRole?: string;
  currentUserPermissions?: string[];
  userProfile?: any;
}

export const WorkOrders: React.FC<WorkOrdersProps> = ({ t, currentUserRole = "Admin", currentUserPermissions = ["all"], userProfile }) => {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_FILTERS;
  });
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [woToDelete, setWoToDelete] = useState<WorkOrder | null>(null);
  const [editingWO, setEditingWO] = useState<WorkOrder | null>(null);
  const [viewingWO, setViewingWO] = useState<WorkOrder | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [form, setForm] = useState({ title: "", type: "Preventive", priority: "Medium", asset: "", plant: "Plant Alpha", assignee: "", due: "", category: "", description: "" });

  const canView = hasPermission(currentUserPermissions, "wo.view");
  const canCreate = hasPermission(currentUserPermissions, "wo.create");
  const canEdit = hasPermission(currentUserPermissions, "wo.update");
  const canDelete = hasPermission(currentUserPermissions, "wo.delete");

  useEffect(() => {
    if (canView) {
      fetchWorkOrders();
      fetchAssets();
    }
  }, [canView]);

  useEffect(() => {
    if (!supabase || !canView) return;

    const channel = supabase
      .channel('work_orders_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'work_orders' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const newWO = payload.new as any;
          // Map snake_case to camelCase if necessary
          const mappedWO: WorkOrder = {
            ...newWO,
            estHours: newWO.est_hours !== undefined ? newWO.est_hours : newWO.estHours
          };
          setWorkOrders(prev => {
            if (prev.some(wo => wo.id === mappedWO.id)) return prev;
            return [mappedWO, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          const updatedWO = payload.new as any;
          const mappedWO: Partial<WorkOrder> = {
            ...updatedWO,
            estHours: updatedWO.est_hours !== undefined ? updatedWO.est_hours : updatedWO.estHours
          };
          setWorkOrders(prev => prev.map(wo => wo.id === mappedWO.id ? { ...wo, ...mappedWO } : wo));
        } else if (payload.eventType === 'DELETE') {
          const deletedId = payload.old.id;
          setWorkOrders(prev => prev.filter(wo => wo.id !== deletedId));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [canView]);

  const fetchWorkOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getWorkOrders();
      setWorkOrders(data);
    } catch (error) {
      console.error("Error fetching work orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const data = await api.getAssets();
      setAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
    }
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
  }, [filters]);

  const typeFilters = ["All", "Planned", "Scheduled", "Unplanned", "Unscheduled", "Preventive", "Corrective", "Emergency", "Repair"];
  const statusFilters = ["All", "Open", "In Progress", "On Hold", "Completed", "Cancelled"];
  const priorityFilters = ["All", "Critical", "High", "Medium", "Low"];
  const assetOptions = ["All", ...Array.from(new Set(workOrders.map(wo => wo.asset)))];
  const assigneeOptions = ["All", ...Array.from(new Set(workOrders.map(wo => wo.assignee)))];

  const filteredAssetsForForm = useMemo(() => {
    if (!form.plant) return assets;
    return assets.filter(a => a.plant === form.plant);
  }, [assets, form.plant]);

  const filtered = useMemo(() =>
    workOrders.filter(wo => {
      const matchesType = filters.type === "All" || wo.type === filters.type;
      const matchesStatus = filters.status === "All" || wo.status === filters.status;
      const matchesPriority = filters.priority === "All" || wo.priority === filters.priority;
      const matchesAsset = filters.asset === "All" || wo.asset === filters.asset;
      const matchesAssignee = filters.assignee === "All" || wo.assignee === filters.assignee;
      const matchesSearch = !filters.search || 
        wo.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        wo.id.toLowerCase().includes(filters.search.toLowerCase()) ||
        wo.asset.toLowerCase().includes(filters.search.toLowerCase());
      
      return matchesType && matchesStatus && matchesPriority && matchesAsset && matchesAssignee && matchesSearch;
    }), [workOrders, filters]);

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const logAction = async (action: string, targetId: string, details: string) => {
    if (!userProfile) return;
    try {
      await api.createAuditLog({
        userId: userProfile.id.toString(),
        userName: userProfile.name,
        action,
        module: "Work Orders",
        targetId,
        details
      });
    } catch (error) {
      console.error("Error creating audit log:", error);
    }
  };

  const handleCreate = async () => {
    try {
      const newWO = await api.createWorkOrder({ ...form, status: "Open", estHours: 2 });
      setWorkOrders(prev => [newWO, ...prev]);
      setShowModal(false);
      resetForm();
      logAction("Create", newWO.id, `Created work order: ${newWO.title}`);
    } catch (error) {
      console.error("Error creating work order:", error);
    }
  };

  const handleUpdate = async () => {
    if (!editingWO) return;
    try {
      const updatedWO = await api.updateWorkOrder(editingWO.id, form);
      setWorkOrders(prev => prev.map(wo => wo.id === editingWO.id ? updatedWO : wo));
      setShowModal(false);
      resetForm();
      logAction("Update", updatedWO.id, `Updated work order: ${updatedWO.title}`);
    } catch (error) {
      console.error("Error updating work order:", error);
    }
  };

  const handleDelete = (wo: WorkOrder) => {
    setWoToDelete(wo);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!woToDelete) return;
    try {
      await api.deleteWorkOrder(woToDelete.id);
      setWorkOrders(prev => prev.filter(wo => wo.id !== woToDelete.id));
      logAction("Delete", woToDelete.id, `Deleted work order ID: ${woToDelete.id}`);
      setShowDeleteModal(false);
      setWoToDelete(null);
    } catch (error) {
      console.error("Error deleting work order:", error);
    }
  };

  const handleEditClick = (wo: WorkOrder) => {
    setEditingWO(wo);
    setForm({
      title: wo.title,
      type: wo.type,
      priority: wo.priority,
      asset: wo.asset,
      plant: wo.plant,
      assignee: wo.assignee,
      due: wo.due,
      category: wo.category,
      description: wo.description || ""
    });
    setShowModal(true);
  };

  const handleViewClick = (wo: WorkOrder) => {
    setViewingWO(wo);
    setShowViewModal(true);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(wo => wo.id)));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    setShowBulkDeleteModal(true);
  };

  const confirmBulkDelete = async () => {
    setIsBulkUpdating(true);
    try {
      const ids = Array.from(selectedIds) as string[];
      await api.bulkDeleteWorkOrders(ids);
      setWorkOrders(prev => prev.filter(wo => !selectedIds.has(wo.id)));
      logAction("Bulk Delete", "Multiple", `Deleted ${selectedIds.size} work orders`);
      setSelectedIds(new Set());
      setShowBulkDeleteModal(false);
    } catch (error) {
      console.error("Error bulk deleting work orders:", error);
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleBulkStatusChange = async (status: string) => {
    if (selectedIds.size === 0) return;
    setIsBulkUpdating(true);
    try {
      const ids = Array.from(selectedIds) as string[];
      const updated = await api.bulkUpdateWorkOrderStatus(ids, status);
      setWorkOrders(prev => prev.map(wo => {
        const up = updated.find(u => u.id === wo.id);
        return up ? up : wo;
      }));
      logAction("Bulk Status Update", "Multiple", `Updated ${selectedIds.size} work orders to ${status}`);
      setSelectedIds(new Set());
    } catch (error) {
      console.error("Error bulk updating status:", error);
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const resetForm = () => {
    setEditingWO(null);
    setForm({ title: "", type: "Preventive", priority: "Medium", asset: "", plant: "Plant Alpha", assignee: "", due: "", category: "", description: "" });
  };

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => k !== 'search' && v !== 'All').length;

  if (!canView) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, color: t.textMuted }}>
        <Lock size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
        <h2 style={{ color: t.text }}>Access Denied</h2>
        <p>You do not have permission to view work orders.</p>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader t={t} title="Work Orders" sub={`${workOrders.length} total work orders · 3 plants`}
        action={canCreate ? <Btn t={t} icon={Plus} onClick={() => { resetForm(); setShowModal(true); }}>New Work Order</Btn> : null}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.card,
            border: `1px solid ${t.border}`, borderRadius: 8, padding: "8px 12px", flex: 1, minWidth: 260 }}>
            <Search size={14} color={t.textMuted} />
            <input value={filters.search} onChange={e => updateFilter('search', e.target.value)}
              placeholder="Search by ID, title, or asset..." style={{ background: "none", border: "none",
                color: t.text, fontSize: 13, outline: "none", flex: 1 }} />
            {filters.search && <X size={14} color={t.textFaint} style={{ cursor: 'pointer' }} onClick={() => updateFilter('search', '')} />}
          </div>
          
          <button 
            onClick={() => setShowFilters(!showFilters)}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 8,
              border: `1px solid ${showFilters || activeFilterCount > 0 ? t.accent : t.border}`,
              background: showFilters || activeFilterCount > 0 ? t.accent + "15" : t.card,
              color: showFilters || activeFilterCount > 0 ? t.accent : t.text,
              fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s"
            }}
          >
            <Filter size={14} />
            Filters
            {activeFilterCount > 0 && (
              <span style={{ background: t.accent, color: "#000", borderRadius: "50%", width: 18, height: 18, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button 
              onClick={resetFilters}
              style={{ background: "none", border: "none", color: t.textMuted, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
            >
              <RotateCcw size={12} /> Reset
            </button>
          )}
        </div>

        {showFilters && (
          <div style={{ 
            background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 16,
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16
          }}>
            <Input label="Status" value={filters.status} onChange={v => updateFilter('status', v)} options={statusFilters} t={t} />
            <Input label="Priority" value={filters.priority} onChange={v => updateFilter('priority', v)} options={priorityFilters} t={t} />
            <Input label="Asset" value={filters.asset} onChange={v => updateFilter('asset', v)} options={assetOptions} t={t} />
            <Input label="Assignee" value={filters.assignee} onChange={v => updateFilter('assignee', v)} options={assigneeOptions} t={t} />
          </div>
        )}

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", overflowX: "auto", paddingBottom: 4 }}>
          {typeFilters.map(f => (
            <button key={f} onClick={() => updateFilter('type', f)} style={{
              padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 500,
              border: `1px solid ${filters.type === f ? t.accent : t.border}`,
              background: filters.type === f ? t.accent + "22" : t.card,
              color: filters.type === f ? t.accent : t.textMuted, cursor: "pointer",
              whiteSpace: "nowrap"
            }}>{f}</button>
          ))}
        </div>
      </div>

      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden", position: "relative", minHeight: 200 }}>
        {loading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <Loader2 className="animate-spin" color={t.accent} />
          </div>
        )}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead><tr>
              <TH t={t}>
                <input 
                  type="checkbox" 
                  checked={filtered.length > 0 && selectedIds.size === filtered.length}
                  onChange={toggleSelectAll}
                  style={{ cursor: "pointer" }}
                />
              </TH>
              {["WO#", "Title", "Asset / Plant", "Type", "Priority", "Status", "Assignee", "Due", "Est. Hrs", ""].map(h => <TH key={h} t={t}>{h}</TH>)}
            </tr></thead>
            <tbody>
              {filtered.map(wo => (
                <tr key={wo.id} style={{ background: selectedIds.has(wo.id) ? t.accent + "11" : "transparent" }}>
                  <TD t={t}>
                    <input 
                      type="checkbox" 
                      checked={selectedIds.has(wo.id)}
                      onChange={() => toggleSelect(wo.id)}
                      style={{ cursor: "pointer" }}
                    />
                  </TD>
                  <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent, fontWeight: 700 }}>{wo.id}</span></TD>
                  <TD t={t}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{wo.title}</div>
                    <div style={{ fontSize: 11, color: t.textMuted }}>{wo.category}</div>
                  </TD>
                  <TD t={t}>
                    <div style={{ fontSize: 13 }}>{wo.asset}</div>
                    <div style={{ fontSize: 11, color: t.textMuted }}>{wo.plant}</div>
                  </TD>
                  <TD t={t}><Badge label={wo.type} color={statusColor(wo.status, t)} small /></TD>
                  <TD t={t}><Badge label={wo.priority} color={statusColor(wo.status, t)} small /></TD>
                  <TD t={t}><Badge label={wo.status} color={statusColor(wo.status, t)} small /></TD>
                  <TD t={t}><span style={{ fontSize: 12 }}>{wo.assignee}</span></TD>
                  <TD t={t}><span style={{ fontSize: 12, color: wo.status !== "Completed" && wo.due <= "2025-01-13" ? t.danger : t.textMuted }}>{wo.due}</span></TD>
                  <TD t={t} center><span style={{ fontSize: 12 }}>{wo.estHours}h</span></TD>
                    <TD t={t}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button 
                          style={{ background: "none", border: "none", cursor: "pointer", color: t.info, padding: 3 }} 
                          title="View Details"
                          onClick={() => handleViewClick(wo)}
                        >
                          <Eye size={14} />
                        </button>
                        {canEdit && (
                          <button 
                            style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, padding: 3 }} 
                            title="Edit Work Order"
                            onClick={() => handleEditClick(wo)}
                          >
                            <Edit size={14} />
                          </button>
                        )}
                        {canDelete && (
                          <button 
                            style={{ background: "none", border: "none", cursor: "pointer", color: t.danger, padding: 3 }} 
                            title="Delete Work Order"
                            onClick={() => handleDelete(wo)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: t.textMuted }}>No work orders match your search or filters.</div>
        )}
      </div>

      {selectedIds.size > 0 && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: t.card, border: `1px solid ${t.accent}`, borderRadius: 12,
          padding: "12px 24px", display: "flex", alignItems: "center", gap: 20,
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)", zIndex: 100,
          animation: "slideUp 0.3s ease-out"
        }}>
          <style>{`
            @keyframes slideUp {
              from { transform: translate(-50%, 100%); opacity: 0; }
              to { transform: translate(-50%, 0); opacity: 1; }
            }
          `}</style>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ background: t.accent, color: "#000", width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>
              {selectedIds.size}
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: t.text }}>Selected</span>
          </div>
          
          <div style={{ width: 1, height: 24, background: t.border }} />
          
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12, color: t.textMuted }}>Set Status:</span>
              {["Open", "In Progress", "On Hold", "Completed"].map(s => (
                <button 
                  key={s} 
                  disabled={isBulkUpdating}
                  onClick={() => handleBulkStatusChange(s)}
                  style={{
                    padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                    background: t.bg, border: `1px solid ${t.border}`, color: t.text,
                    cursor: "pointer", opacity: isBulkUpdating ? 0.5 : 1
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            
            <div style={{ width: 1, height: 24, background: t.border, margin: "0 8px" }} />
            
            <Btn t={t} variant="danger" small icon={Trash2} loading={isBulkUpdating} onClick={handleBulkDelete}>
              Delete
            </Btn>
            
            <button 
              onClick={() => setSelectedIds(new Set())}
              style={{ background: "none", border: "none", color: t.textMuted, fontSize: 13, cursor: "pointer", marginLeft: 8 }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showViewModal && viewingWO && (
        <Modal title={`Work Order Details: ${viewingWO.id}`} onClose={() => setShowViewModal(false)} t={t} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px 32px" }}>
            <div style={{ gridColumn: "1 / -1", paddingBottom: 12, borderBottom: `1px solid ${t.border}` }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: t.accent, marginBottom: 4 }}>{viewingWO.title}</h3>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <Badge label={viewingWO.status} color={statusColor(viewingWO.status, t)} />
                <Badge label={viewingWO.priority} color={statusColor(viewingWO.status, t)} />
                <span style={{ fontSize: 12, color: t.textMuted }}>{viewingWO.type}</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Asset / Equipment</label>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{viewingWO.asset}</div>
                <div style={{ fontSize: 12, color: t.textMuted }}>{viewingWO.plant}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Category</label>
                <div style={{ fontSize: 14, color: t.text }}>{viewingWO.category || "Uncategorized"}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Description</label>
                <div style={{ fontSize: 13, color: t.text, lineHeight: 1.5, whiteSpace: "pre-wrap", background: t.bg, padding: 12, borderRadius: 8, border: `1px solid ${t.border}` }}>
                  {viewingWO.description || "No detailed description provided for this work order."}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Assignee</label>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{viewingWO.assignee || "Unassigned"}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Due Date</label>
                  <div style={{ fontSize: 14, color: viewingWO.status !== "Completed" && viewingWO.due <= "2025-01-13" ? t.danger : t.text, fontWeight: 600 }}>{viewingWO.due}</div>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Est. Hours</label>
                  <div style={{ fontSize: 14, color: t.text }}>{viewingWO.estHours}h</div>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Created Date</label>
                <div style={{ fontSize: 14, color: t.text }}>{viewingWO.created}</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${t.border}` }}>
            <Btn t={t} onClick={() => setShowViewModal(false)}>Close Details</Btn>
          </div>
        </Modal>
      )}

      {showModal && (
        <Modal title={editingWO ? "Edit Work Order" : "Create New Work Order"} onClose={() => setShowModal(false)} t={t} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Work Order Title" value={form.title} onChange={v => f("title", v)} required t={t} />
            </div>
            <Input label="Maintenance Type" value={form.type} onChange={v => f("type", v)}
              options={["Planned", "Scheduled", "Unplanned", "Unscheduled", "Preventive", "Corrective", "Emergency", "Repair"]} t={t} />
            <Input label="Priority" value={form.priority} onChange={v => f("priority", v)}
              options={["Critical", "High", "Medium", "Low"]} t={t} />
            <Input label="Plant" value={form.plant} onChange={v => {
              f("plant", v);
              // Optional: Clear asset if it doesn't belong to the new plant
              const assetInNewPlant = assets.find(a => a.name === form.asset && a.plant === v);
              if (!assetInNewPlant) f("asset", "");
            }}
              options={PLANTS.map(p => p.name)} t={t} />
            <Input label="Asset / Equipment" value={form.asset} onChange={v => f("asset", v)}
              options={filteredAssetsForForm.map(a => a.name)} t={t} />
            <Input label="Assign To" value={form.assignee} onChange={v => f("assignee", v)}
              options={TEAM_USERS.filter(u => u.role === "Technician" || u.role === "Maintenance Supervisor").map(u => u.name)} t={t} />
            <Input label="Due Date" value={form.due} onChange={v => f("due", v)} type="date" t={t} />
            <Input label="Category" value={form.category} onChange={v => f("category", v)}
              options={["Mechanical", "Electrical", "Hydraulics", "HVAC", "Fleet", "Lubrication", "Thermal", "Structural", "Other"]} t={t} />
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Work Description" value={form.description} onChange={v => f("description", v)} type="textarea" t={t} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn t={t} variant="outline" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn t={t} onClick={editingWO ? handleUpdate : handleCreate}>
              {editingWO ? "Update Work Order" : "Create Work Order"}
            </Btn>
          </div>
        </Modal>
      )}

      {showDeleteModal && woToDelete && (
        <Modal title="Confirm Deletion" onClose={() => setShowDeleteModal(false)} t={t}>
          <div style={{ padding: "10px 0", color: t.text }}>
            Are you sure you want to delete work order <span style={{ fontWeight: 700, color: t.accent }}>{woToDelete.id}</span>: 
            <span style={{ fontWeight: 600 }}> "{woToDelete.title}"</span>?
            <p style={{ marginTop: 12, fontSize: 13, color: t.danger }}>This action cannot be undone.</p>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
            <Btn t={t} variant="outline" onClick={() => setShowDeleteModal(false)}>Cancel</Btn>
            <Btn t={t} variant="danger" onClick={confirmDelete}>Delete Work Order</Btn>
          </div>
        </Modal>
      )}

      {showBulkDeleteModal && (
        <Modal title="Confirm Bulk Deletion" onClose={() => setShowBulkDeleteModal(false)} t={t}>
          <div style={{ padding: "10px 0", color: t.text }}>
            Are you sure you want to delete <span style={{ fontWeight: 700, color: t.accent }}>{selectedIds.size}</span> work orders?
            <p style={{ marginTop: 12, fontSize: 13, color: t.danger }}>This action cannot be undone and will remove all selected records.</p>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
            <Btn t={t} variant="outline" onClick={() => setShowBulkDeleteModal(false)}>Cancel</Btn>
            <Btn t={t} variant="danger" loading={isBulkUpdating} onClick={confirmBulkDelete}>Delete All Selected</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};
