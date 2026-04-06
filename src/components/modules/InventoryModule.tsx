import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, Database, Activity, RefreshCw, Edit, Loader2, Lock, Eye } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Stat } from '../ui/Stat';
import { Badge } from '../ui/Badge';
import { TH, TD } from '../ui/Table';
import { Modal } from '../ui/Modal';
import { api } from '../../services/api';
import { InventoryItem } from '../../types/cmms';
import { hasPermission } from '../../constants/permissions';

interface InventoryModuleProps {
  t: any;
  currentUserPermissions?: string[];
}

export const InventoryModule: React.FC<InventoryModuleProps> = ({ t, currentUserPermissions = ["all"] }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const canView = hasPermission(currentUserPermissions, "inventory.view");
  const canCreate = hasPermission(currentUserPermissions, "inventory.create");
  const canEdit = hasPermission(currentUserPermissions, "inventory.update");

  useEffect(() => {
    if (canView) fetchInventory();
  }, [canView]);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await api.getInventory();
      setInventory(data);
    } catch (error) {
      console.error("Error fetching inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const lowStock = inventory.filter(i => i.stock <= i.minStock);

  if (!canView) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, color: t.textMuted }}>
        <Lock size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
        <h2 style={{ color: t.text }}>Access Denied</h2>
        <p>You do not have permission to view inventory.</p>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader t={t} title="Spare Parts & Inventory" sub="Track stock levels, reorder points and part usage"
        action={canCreate ? <Btn t={t} icon={Plus}>Add Part</Btn> : null}
      />
      {lowStock.length > 0 && (
        <div style={{ background: t.danger + "15", border: `1px solid ${t.danger}44`, borderRadius: 10,
          padding: "12px 16px", marginBottom: 18, display: "flex", gap: 10, alignItems: "center" }}>
          <AlertTriangle size={16} color={t.danger} />
          <span style={{ fontSize: 13, color: t.danger, fontWeight: 600 }}>
            {lowStock.length} items at or below minimum stock level — reorder required.
          </span>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14, marginBottom: 20 }}>
        <Stat t={t} label="Total SKUs" value={inventory.length} icon={Database} color={t.info} />
        <Stat t={t} label="Low Stock Alerts" value={lowStock.length} icon={AlertTriangle} color={t.danger} />
        <Stat t={t} label="Total Value (TZS)" value="1.2M" icon={Activity} color={t.success} />
        <Stat t={t} label="Items Used MTD" value={inventory.reduce((s, i) => s + i.usedMTD, 0)} icon={RefreshCw} color={t.warning} />
      </div>
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden", position: "relative", minHeight: 200 }}>
        {loading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <Loader2 className="animate-spin" color={t.accent} />
          </div>
        )}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead><tr>
              {["Part ID", "Part Name", "Category", "Location", "Stock", "Status", ""].map(h => <TH key={h} t={t}>{h}</TH>)}
            </tr></thead>
            <tbody>
              {inventory.map(item => {
                const isLow = item.stock <= item.minStock;
                const isCritical = item.stock < item.minStock * 0.5;
                return (
                  <tr key={item.id}>
                    <TD t={t}><span style={{ fontFamily: "monospace", fontSize: 11, color: t.accent, fontWeight: 700 }}>{item.id}</span></TD>
                    <TD t={t}><div style={{ fontWeight: 600 }}>{item.name}</div></TD>
                    <TD t={t}><span style={{ fontSize: 12 }}>{item.category}</span></TD>
                    <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{item.location}</span></TD>
                    <TD t={t}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: isCritical ? t.danger : isLow ? t.warning : t.success }}>
                        {item.stock} {item.unit}
                      </span>
                    </TD>
                    <TD t={t}><Badge label={isCritical ? "Critical" : isLow ? "Low Stock" : "In Stock"} color={isCritical ? t.danger : isLow ? t.warning : t.success} small /></TD>
                    <TD t={t}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button 
                          style={{ background: "none", border: "none", cursor: "pointer", color: t.info }} 
                          title="View Item"
                          onClick={() => {
                            setViewingItem(item);
                            setShowViewModal(true);
                          }}
                        >
                          <Eye size={13} />
                        </button>
                        <button style={{ background: "none", border: "none", cursor: "pointer", color: isLow ? t.warning : t.textFaint }} title="Restock"><RefreshCw size={13} /></button>
                        {canEdit && <button style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted }} title="Edit"><Edit size={13} /></button>}
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showViewModal && viewingItem && (
        <Modal title={`Item Details: ${viewingItem.id}`} onClose={() => setShowViewModal(false)} t={t}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ borderBottom: `1px solid ${t.border}`, paddingBottom: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: t.accent, marginBottom: 4 }}>{viewingItem.name}</h3>
              <div style={{ display: "flex", gap: 8 }}>
                <Badge label={viewingItem.category} color={t.info} small />
                <Badge label={viewingItem.stock <= viewingItem.minStock ? "Low Stock" : "In Stock"} color={viewingItem.stock <= viewingItem.minStock ? t.warning : t.success} small />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Current Stock</label>
                <div style={{ fontSize: 16, fontWeight: 700, color: viewingItem.stock <= viewingItem.minStock ? t.danger : t.text }}>
                  {viewingItem.stock} {viewingItem.unit}
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Min. Stock Level</label>
                <div style={{ fontSize: 16, fontWeight: 600, color: t.text }}>{viewingItem.minStock} {viewingItem.unit}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Location</label>
                <div style={{ fontSize: 14, color: t.text }}>{viewingItem.location}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Supplier</label>
                <div style={{ fontSize: 14, color: t.text }}>{viewingItem.supplier}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Unit Cost</label>
                <div style={{ fontSize: 14, color: t.text }}>TZS {viewingItem.cost.toLocaleString()}</div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: t.textMuted, display: "block", marginBottom: 4, textTransform: "uppercase" }}>Used MTD</label>
                <div style={{ fontSize: 14, color: t.text }}>{viewingItem.usedMTD} {viewingItem.unit}</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${t.border}` }}>
            <Btn t={t} onClick={() => setShowViewModal(false)}>Close</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};
