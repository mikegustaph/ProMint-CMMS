import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { supabase } from "./server/db.js";
import { WORK_ORDERS, ASSETS, INVENTORY, TEAM_USERS } from "./src/constants/mockData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory store for demo purposes if Supabase is not configured
let mockWorkOrders = [...WORK_ORDERS];
let mockAssets = [...ASSETS];
let mockInventory = [...INVENTORY];
let mockUsers = [...TEAM_USERS];
let mockAuditLogs: any[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Helper for Supabase errors
  const handleSupabaseError = (error: any, tableName: string, fallback: any) => {
    // 42P01: Table does not exist
    // PGRST205: Table not in schema cache (often means it doesn't exist or schema needs refresh)
    if (error.code === '42P01' || error.code === 'PGRST205') {
      console.warn(`[Supabase] Table "${tableName}" does not exist or is not accessible. Falling back to mock data.`);
    } else {
      // Log details in a more compact way for better visibility in truncated logs
      console.error(`[Supabase] Error fetching ${tableName}: ${error.message} (Code: ${error.code})`);
      if (error.details) console.error(`Details: ${error.details}`);
      if (error.hint) console.error(`Hint: ${error.hint}`);
    }
    return fallback;
  };

  // --- Work Orders API ---
  app.get("/api/work-orders", async (req, res) => {
    if (supabase) {
      const { data, error } = await supabase.from("work_orders").select("*");
      if (!error) {
        const mappedData = data.map(wo => ({
          ...wo,
          estHours: wo.est_hours !== undefined ? wo.est_hours : wo.estHours
        }));
        return res.json(mappedData);
      }
      return res.json(handleSupabaseError(error, "work_orders", mockWorkOrders));
    }
    res.json(mockWorkOrders);
  });

  app.post("/api/work-orders", async (req, res) => {
    const { estHours, ...rest } = req.body;
    const newWO = { 
      ...rest, 
      est_hours: estHours,
      id: `WO-${Math.floor(Math.random() * 10000)}`, 
      created: new Date().toISOString().split('T')[0] 
    };
    if (supabase) {
      const { data, error } = await supabase.from("work_orders").insert([newWO]).select();
      if (!error) return res.json({ ...data[0], estHours: data[0].est_hours });
      handleSupabaseError(error, "work_orders (create)", null);
    }
    mockWorkOrders = [{ ...newWO, estHours }, ...mockWorkOrders];
    res.status(201).json({ ...newWO, estHours });
  });

  app.put("/api/work-orders/:id", async (req, res) => {
    const { id } = req.params;
    const { estHours, ...rest } = req.body;
    const updateData = { ...rest };
    if (estHours !== undefined) updateData.est_hours = estHours;

    if (supabase) {
      const { data, error } = await supabase.from("work_orders").update(updateData).eq("id", id).select();
      if (!error) return res.json({ ...data[0], estHours: data[0].est_hours });
      handleSupabaseError(error, "work_orders (update)", null);
    }
    mockWorkOrders = mockWorkOrders.map(wo => wo.id === id ? { ...wo, ...req.body } : wo);
    res.json(mockWorkOrders.find(wo => wo.id === id));
  });

  app.delete("/api/work-orders/:id", async (req, res) => {
    const { id } = req.params;
    if (supabase) {
      const { error } = await supabase.from("work_orders").delete().eq("id", id);
      if (!error) return res.status(204).send();
      handleSupabaseError(error, "work_orders (delete)", null);
    }
    mockWorkOrders = mockWorkOrders.filter(wo => wo.id !== id);
    res.status(204).send();
  });

  app.post("/api/work-orders/bulk-delete", async (req, res) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids)) return res.status(400).json({ error: "Invalid IDs" });

    if (supabase) {
      const { error } = await supabase.from("work_orders").delete().in("id", ids);
      if (!error) return res.status(204).send();
      handleSupabaseError(error, "work_orders (bulk delete)", null);
    }
    mockWorkOrders = mockWorkOrders.filter(wo => !ids.includes(wo.id));
    res.status(204).send();
  });

  app.post("/api/work-orders/bulk-status", async (req, res) => {
    const { ids, status } = req.body;
    if (!ids || !Array.isArray(ids) || !status) return res.status(400).json({ error: "Invalid request" });

    if (supabase) {
      const { data, error } = await supabase.from("work_orders").update({ status }).in("id", ids).select();
      if (!error) {
        const mappedData = data.map(wo => ({
          ...wo,
          estHours: wo.est_hours !== undefined ? wo.est_hours : wo.estHours
        }));
        return res.json(mappedData);
      }
      handleSupabaseError(error, "work_orders (bulk status)", null);
    }
    mockWorkOrders = mockWorkOrders.map(wo => ids.includes(wo.id) ? { ...wo, status } : wo);
    res.json(mockWorkOrders.filter(wo => ids.includes(wo.id)));
  });

  // --- Assets API ---
  app.get("/api/assets", async (req, res) => {
    if (supabase) {
      const { data, error } = await supabase.from("assets").select("*");
      if (!error) return res.json(data);
      return res.json(handleSupabaseError(error, "assets", mockAssets));
    }
    res.json(mockAssets);
  });

  app.post("/api/assets", async (req, res) => {
    const newAsset = { ...req.body, id: `AST-${Math.floor(Math.random() * 10000)}` };
    if (supabase) {
      const { data, error } = await supabase.from("assets").insert([newAsset]).select();
      if (!error) return res.json(data[0]);
      handleSupabaseError(error, "assets (create)", null);
    }
    mockAssets = [newAsset, ...mockAssets];
    res.status(201).json(newAsset);
  });

  app.put("/api/assets/:id", async (req, res) => {
    const { id } = req.params;
    if (supabase) {
      const { data, error } = await supabase.from("assets").update(req.body).eq("id", id).select();
      if (!error) return res.json(data[0]);
      handleSupabaseError(error, "assets (update)", null);
    }
    mockAssets = mockAssets.map(a => a.id === id ? { ...a, ...req.body } : a);
    res.json(mockAssets.find(a => a.id === id));
  });

  // --- Inventory API ---
  app.get("/api/inventory", async (req, res) => {
    if (supabase) {
      const { data, error } = await supabase.from("inventory").select("*");
      if (!error) return res.json(data);
      handleSupabaseError(error, "inventory", null);
    }
    res.json(mockInventory);
  });

  // --- Users API ---
  app.get("/api/users", async (req, res) => {
    if (supabase) {
      const { data, error } = await supabase.from("users").select("*");
      if (!error) return res.json(data);
      handleSupabaseError(error, "users", null);
    }
    res.json(mockUsers);
  });

  // --- Audit Logs API ---
  app.get("/api/audit-logs", async (req, res) => {
    if (supabase) {
      const { data, error } = await supabase.from("audit_logs").select("*").order("timestamp", { ascending: false });
      if (!error) return res.json(data);
      handleSupabaseError(error, "audit_logs", null);
    }
    res.json(mockAuditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  });

  app.post("/api/audit-logs", async (req, res) => {
    const newLog = { 
      ...req.body, 
      id: `LOG-${Math.floor(Math.random() * 100000)}`,
      timestamp: new Date().toISOString()
    };
    if (supabase) {
      const { data, error } = await supabase.from("audit_logs").insert([newLog]).select();
      if (!error) return res.json(data[0]);
      handleSupabaseError(error, "audit_logs (create)", null);
    }
    mockAuditLogs = [newLog, ...mockAuditLogs];
    res.status(201).json(newLog);
  });

  app.get("/api/stats", (req, res) => {
    res.json({
      activeUsers: mockUsers.length,
      pendingWorkOrders: mockWorkOrders.filter(wo => wo.status !== "Completed").length,
      criticalAssets: mockAssets.filter(a => a.health < 50).length,
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
