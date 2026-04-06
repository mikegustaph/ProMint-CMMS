import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Eye, Edit, X, Loader2, Lock, AlertCircle, ChevronRight, ChevronDown } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Badge } from '../ui/Badge';
import { TH, TD } from '../ui/Table';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { api } from '../../services/api';
import { PLANTS } from '../../constants/mockData';
import { Asset, WorkOrder } from '../../types/cmms';
import { hasPermission } from '../../constants/permissions';

const statusColor = (status: string, t: any) => {
  const map: Record<string, string> = {
    "Running": t.success, "Stopped": t.danger, "Under Repair": t.warning, "Faulty": t.danger,
  };
  return map[status] || t.textMuted;
};

interface AssetsModuleProps {
  t: any;
  currentUserPermissions?: string[];
  userProfile?: any;
}

const INITIAL_FORM = {
  name: "",
  type: "Machine",
  category: "Production",
  plant: "Plant Alpha",
  location: "",
  status: "Running",
  health: 100,
  serial: "",
  brand: "",
  model: "",
  installDate: new Date().toISOString().split('T')[0],
  warranty: "",
  lastPM: "",
  nextPM: "",
  parentId: "",
};

export const AssetsModule: React.FC<AssetsModuleProps> = ({ t, currentUserPermissions = ["all"], userProfile }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [filterPlant, setFilterPlant] = useState("All");
  
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const canView = hasPermission(currentUserPermissions, "assets.view");
  const canCreate = hasPermission(currentUserPermissions, "assets.create");
  const canEdit = hasPermission(currentUserPermissions, "assets.update");

  useEffect(() => {
    if (canView) {
      fetchAssets();
      fetchWorkOrders();
    }
  }, [canView]);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const data = await api.getAssets();
      setAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkOrders = async () => {
    try {
      const data = await api.getWorkOrders();
      setWorkOrders(data);
    } catch (error) {
      console.error("Error fetching work orders:", error);
    }
  };

  const logAction = async (action: string, targetId: string, details: string) => {
    if (!userProfile) return;
    try {
      await api.createAuditLog({
        userId: userProfile.id.toString(),
        userName: userProfile.name,
        action,
        module: "Assets",
        targetId,
        details
      });
    } catch (error) {
      console.error("Error creating audit log:", error);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Asset name is required";
    else if (form.name.length < 3) newErrors.name = "Name must be at least 3 characters";

    if (!form.type) newErrors.type = "Asset type is required";
    if (!form.plant) newErrors.plant = "Plant is required";
    if (!form.status) newErrors.status = "Status is required";

    if (form.health < 0 || form.health > 100) newErrors.health = "Health must be between 0 and 100";

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (form.installDate && !dateRegex.test(form.installDate)) newErrors.installDate = "Invalid date format (YYYY-MM-DD)";
    if (form.warranty && !dateRegex.test(form.warranty)) newErrors.warranty = "Invalid date format (YYYY-MM-DD)";
    if (form.lastPM && !dateRegex.test(form.lastPM)) newErrors.lastPM = "Invalid date format (YYYY-MM-DD)";
    if (form.nextPM && !dateRegex.test(form.nextPM)) newErrors.nextPM = "Invalid date format (YYYY-MM-DD)";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddClick = () => {
    setEditingAsset(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setShowModal(true);
  };

  const handleEditClick = (asset: Asset) => {
    setEditingAsset(asset);
    setForm({
      name: asset.name,
      type: asset.type,
      category: asset.category,
      plant: asset.plant,
      location: asset.location,
      status: asset.status,
      health: asset.health,
      serial: asset.serial,
      brand: asset.brand,
      model: asset.model,
      installDate: asset.installDate,
      warranty: asset.warranty,
      lastPM: asset.lastPM,
      nextPM: asset.nextPM,
      parentId: asset.parentId || "",
    });
    setErrors({});
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (editingAsset) {
        const updated = await api.updateAsset(editingAsset.id, form);
        setAssets(prev => prev.map(a => a.id === editingAsset.id ? updated : a));
        if (selected?.id === editingAsset.id) setSelected(updated);
        logAction("Update", updated.id, `Updated asset: ${updated.name}`);
      } else {
        const created = await api.createAsset({ ...form, wos: 0 });
        setAssets(prev => [created, ...prev]);
        logAction("Create", created.id, `Created asset: ${created.name}`);
      }
      setShowModal(false);
    } catch (error) {
      console.error("Error saving asset:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = filterPlant === "All" ? assets : assets.filter(a => a.plant === filterPlant);

  const getParentName = (parentId?: string) => {
    if (!parentId) return null;
    return assets.find(a => a.id === parentId)?.name;
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasChildren = (id: string) => assets.some(a => a.parentId === id);

  const assetWorkOrders = useMemo(() => {
    if (!selected) return [];
    return workOrders.filter(wo => wo.asset === selected.name);
  }, [selected, workOrders]);

  const visibleAssets = useMemo(() => {
    const result: Asset[] = [];
    const addChildren = (parentId: string | null) => {
      const children = filtered.filter(a => (a.parentId || null) === parentId);
      for (const child of children) {
        result.push(child);
        if (expandedIds.has(child.id)) {
          addChildren(child.id);
        }
      }
    };
    addChildren(null);
    return result;
  }, [filtered, expandedIds]);

  if (!canView) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, color: t.textMuted }}>
        <Lock size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
        <h2 style={{ color: t.text }}>Access Denied</h2>
        <p>You do not have permission to view the asset registry.</p>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader t={t} title="Asset Registry" sub="All equipment, machines, vehicles and infrastructure"
        action={canCreate ? <Btn t={t} icon={Plus} onClick={handleAddClick}>Add Asset</Btn> : null}
      />
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["All", ...PLANTS.map(p => p.name)].map(p => (
          <button key={p} onClick={() => setFilterPlant(p)} style={{
            padding: "7px 13px", borderRadius: 8, fontSize: 12, fontWeight: 500,
            border: `1px solid ${filterPlant === p ? t.accent : t.border}`,
            background: filterPlant === p ? t.accent + "22" : "transparent",
            color: filterPlant === p ? t.accent : t.textMuted, cursor: "pointer",
          }}>{p}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr minmax(300px, 340px)" : "1fr", gap: 16, gridAutoFlow: 'dense', position: "relative", minHeight: 400 }}>
        {loading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <Loader2 className="animate-spin" color={t.accent} />
          </div>
        )}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden", order: 1 }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
              <thead><tr>
                {["Asset ID", "Name", "Type", "Plant / Location", "Status", "Health", "Next PM", "Work Orders", ""].map(h => <TH key={h} t={t}>{h}</TH>)}
              </tr></thead>
              <tbody>
                {visibleAssets.map(a => (
                  <tr key={a.id} onClick={() => setSelected(a.id === selected?.id ? null : a)}
                    style={{ cursor: "pointer", background: selected?.id === a.id ? t.accent + "11" : "transparent" }}>
                    <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent, fontWeight: 700 }}>{a.id}</span></TD>
                    <TD t={t}>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, paddingLeft: a.parentId ? 24 : 0 }}>
                        <div style={{ width: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {hasChildren(a.id) && (
                            <button 
                              onClick={(e) => toggleExpand(a.id, e)}
                              style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, padding: 0, display: "flex", alignItems: "center" }}
                            >
                              {expandedIds.has(a.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{a.name}</div>
                          <div style={{ fontSize: 11, color: t.textMuted }}>{a.brand} {a.model}</div>
                        </div>
                      </div>
                    </TD>
                    <TD t={t}><span style={{ fontSize: 12 }}>{a.type}</span></TD>
                    <TD t={t}><div style={{ fontSize: 12 }}>{a.plant}</div><div style={{ fontSize: 11, color: t.textMuted }}>{a.location}</div></TD>
                    <TD t={t}><Badge label={a.status} color={statusColor(a.status, t)} small /></TD>
                    <TD t={t}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 50, height: 5, background: t.border, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${a.health}%`, background: a.health >= 80 ? t.success : a.health >= 60 ? t.warning : t.danger, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 600, color: t.textMuted }}>{a.health}%</span>
                      </div>
                    </TD>
                    <TD t={t}><span style={{ fontSize: 12, color: a.nextPM < "2025-02-01" ? t.warning : t.textMuted }}>{a.nextPM}</span></TD>
                    <TD t={t} center><span style={{ fontSize: 12 }}>{a.wos}</span></TD>
                    <TD t={t}><button onClick={e => { e.stopPropagation(); setSelected(a); }} style={{ background: "none", border: "none", cursor: "pointer", color: t.info }}><Eye size={14} /></button></TD>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: 18, height: "fit-content", order: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: t.textMuted }}>{selected.id}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted }}><X size={16} /></button>
            </div>
            <Badge label={selected.status} color={statusColor(selected.status, t)} />
            <div style={{ margin: "16px 0", padding: 14, background: t.bg, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: t.textMuted, marginBottom: 4 }}>Health Score</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ flex: 1, height: 8, background: t.border, borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${selected.health}%`,
                    background: selected.health >= 80 ? t.success : selected.health >= 60 ? t.warning : t.danger, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 18, fontWeight: 700, color: t.text }}>{selected.health}%</span>
              </div>
            </div>
            {[["Brand", selected.brand], ["Model", selected.model], ["Serial No.", selected.serial],
              ["Category", selected.category], ["Parent Asset", getParentName(selected.parentId) || "None"], ["Plant", selected.plant], ["Location", selected.location],
              ["Installed", selected.installDate], ["Warranty", selected.warranty],
              ["Last PM", selected.lastPM], ["Next PM", selected.nextPM]
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0",
                borderBottom: `1px solid ${t.border}22` }}>
                <span style={{ fontSize: 12, color: t.textMuted }}>{k}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: t.text }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
              {hasPermission(currentUserPermissions, "wo.create") && <Btn t={t} small icon={Plus}>Create WO</Btn>}
              {canEdit && <Btn t={t} small variant="ghost" icon={Edit} onClick={() => handleEditClick(selected)}>Edit</Btn>}
            </div>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>Associated Work Orders</span>
                <Badge label={assetWorkOrders.length.toString()} color={t.accent} small />
              </div>
              {assetWorkOrders.length === 0 ? (
                <div style={{ padding: 16, textAlign: "center", border: `1px dashed ${t.border}`, borderRadius: 8, color: t.textMuted, fontSize: 12 }}>
                  No work orders found for this asset.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {assetWorkOrders.map(wo => (
                    <div key={wo.id} style={{ padding: 10, background: t.bg, borderRadius: 8, border: `1px solid ${t.border}44` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: t.accent }}>{wo.id}</span>
                        <Badge label={wo.status} color={wo.status === "Completed" ? t.success : wo.status === "In Progress" ? t.info : t.warning} small />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: t.text, marginBottom: 2 }}>{wo.title}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: t.textMuted }}>
                        <span>{wo.priority} Priority</span>
                        <span>{wo.dueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editingAsset ? "Edit Asset" : "Add New Asset"} onClose={() => setShowModal(false)} t={t} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 8 }}>Basic Information</div>
              <Input label="Asset Name" value={form.name} onChange={v => setForm({ ...form, name: v })} required error={errors.name} t={t} />
              <Input label="Type" value={form.type} onChange={v => setForm({ ...form, type: v })} options={["Machine", "Vehicle", "Infrastructure", "Tool", "Other"]} required error={errors.type} t={t} />
              <Input label="Category" value={form.category} onChange={v => setForm({ ...form, category: v })} options={["Production", "Facilities", "Fleet", "IT", "Safety"]} t={t} />
              <Input label="Plant" value={form.plant} onChange={v => setForm({ ...form, plant: v })} options={PLANTS.map(p => p.name)} required error={errors.plant} t={t} />
              <Input label="Parent Asset" value={form.parentId} onChange={v => setForm({ ...form, parentId: v })} options={["", ...assets.filter(a => a.id !== editingAsset?.id).map(a => a.id)]} t={t} />
              <Input label="Location" value={form.location} onChange={v => setForm({ ...form, location: v })} placeholder="e.g. Line 1, Bay B" t={t} />
              <Input label="Status" value={form.status} onChange={v => setForm({ ...form, status: v })} options={["Running", "Stopped", "Under Repair", "Faulty"]} required error={errors.status} t={t} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 8 }}>Technical Details</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Input label="Brand" value={form.brand} onChange={v => setForm({ ...form, brand: v })} t={t} />
                <Input label="Model" value={form.model} onChange={v => setForm({ ...form, model: v })} t={t} />
              </div>
              <Input label="Serial Number" value={form.serial} onChange={v => setForm({ ...form, serial: v })} t={t} />
              <Input label="Health Score (%)" value={form.health} onChange={v => setForm({ ...form, health: parseInt(v) || 0 })} type="number" error={errors.health} t={t} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Input label="Install Date" value={form.installDate} onChange={v => setForm({ ...form, installDate: v })} type="date" error={errors.installDate} t={t} />
                <Input label="Warranty Until" value={form.warranty} onChange={v => setForm({ ...form, warranty: v })} type="date" error={errors.warranty} t={t} />
              </div>
            </div>
          </div>

          {Object.keys(errors).length > 0 && (
            <div style={{ marginTop: 16, padding: 12, background: t.danger + "11", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
              <AlertCircle size={16} color={t.danger} />
              <span style={{ fontSize: 12, color: t.danger, fontWeight: 600 }}>Please fix the errors above before saving.</span>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${t.border}` }}>
            <Btn t={t} variant="outline" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn t={t} onClick={handleSave} loading={isSubmitting}>
              {editingAsset ? "Update Asset" : "Create Asset"}
            </Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};
