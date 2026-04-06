import { WorkOrder, Asset, InventoryItem, TeamUser, AuditLog } from "../types/cmms";

const API_BASE = "/api";

export const api = {
  // Work Orders
  getWorkOrders: async (): Promise<WorkOrder[]> => {
    const res = await fetch(`${API_BASE}/work-orders`);
    return res.json();
  },
  createWorkOrder: async (wo: Partial<WorkOrder>): Promise<WorkOrder> => {
    const res = await fetch(`${API_BASE}/work-orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wo),
    });
    return res.json();
  },
  updateWorkOrder: async (id: string, wo: Partial<WorkOrder>): Promise<WorkOrder> => {
    const res = await fetch(`${API_BASE}/work-orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wo),
    });
    return res.json();
  },
  deleteWorkOrder: async (id: string): Promise<void> => {
    await fetch(`${API_BASE}/work-orders/${id}`, { method: "DELETE" });
  },
  bulkDeleteWorkOrders: async (ids: string[]): Promise<void> => {
    await fetch(`${API_BASE}/work-orders/bulk-delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
  },
  bulkUpdateWorkOrderStatus: async (ids: string[], status: string): Promise<WorkOrder[]> => {
    const res = await fetch(`${API_BASE}/work-orders/bulk-status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, status }),
    });
    return res.json();
  },

  // Assets
  getAssets: async (): Promise<Asset[]> => {
    const res = await fetch(`${API_BASE}/assets`);
    return res.json();
  },
  createAsset: async (asset: Partial<Asset>): Promise<Asset> => {
    const res = await fetch(`${API_BASE}/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(asset),
    });
    return res.json();
  },
  updateAsset: async (id: string, asset: Partial<Asset>): Promise<Asset> => {
    const res = await fetch(`${API_BASE}/assets/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(asset),
    });
    return res.json();
  },

  // Inventory
  getInventory: async (): Promise<InventoryItem[]> => {
    const res = await fetch(`${API_BASE}/inventory`);
    return res.json();
  },

  // Users
  getUsers: async (): Promise<TeamUser[]> => {
    const res = await fetch(`${API_BASE}/users`);
    return res.json();
  },

  // Audit Logs
  getAuditLogs: async (): Promise<AuditLog[]> => {
    const res = await fetch(`${API_BASE}/audit-logs`);
    return res.json();
  },
  createAuditLog: async (log: Partial<AuditLog>): Promise<AuditLog> => {
    const res = await fetch(`${API_BASE}/audit-logs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(log),
    });
    return res.json();
  },

  // Stats
  getStats: async () => {
    const res = await fetch(`${API_BASE}/stats`);
    return res.json();
  }
};
