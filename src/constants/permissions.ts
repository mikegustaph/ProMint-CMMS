export const PERMISSIONS = [
  { id: "wo.view", label: "View Work Orders", category: "Work Orders" },
  { id: "wo.create", label: "Create Work Orders", category: "Work Orders" },
  { id: "wo.update", label: "Update Work Orders", category: "Work Orders" },
  { id: "wo.delete", label: "Delete Work Orders", category: "Work Orders" },
  { id: "asset.view", label: "View Assets", category: "Assets" },
  { id: "asset.create", label: "Create Assets", category: "Assets" },
  { id: "asset.update", label: "Update Assets", category: "Assets" },
  { id: "asset.delete", label: "Delete Assets", category: "Assets" },
  { id: "inventory.view", label: "View Inventory", category: "Inventory" },
  { id: "inventory.update", label: "Update Inventory", category: "Inventory" },
  { id: "pm.view", label: "View PM Schedules", category: "Preventive Maintenance" },
  { id: "pm.manage", label: "Manage PM Schedules", category: "Preventive Maintenance" },
  { id: "users.view", label: "View Users", category: "User Management" },
  { id: "users.manage", label: "Manage Users & Roles", category: "User Management" },
  { id: "report.view", label: "View Reports", category: "Reports" },
];

export const ROLE_DEFAULT_PERMISSIONS: Record<string, string[]> = {
  "Admin": ["all"],
  "Maintenance Supervisor": ["wo.*", "pm.*", "asset.*", "inventory.view", "report.view"],
  "Planner": ["wo.*", "pm.*", "asset.view", "report.view"],
  "Technician": ["wo.view", "wo.update", "asset.view", "pm.view"],
  "Requestor": ["wo.create", "wo.view"],
};

export const hasPermission = (userPermissions: string[], requiredPermission: string): boolean => {
  if (userPermissions.includes("all")) return true;
  
  return userPermissions.some(p => {
    if (p === requiredPermission) return true;
    if (p.endsWith(".*")) {
      const category = p.split(".")[0];
      const reqCategory = requiredPermission.split(".")[0];
      return category === reqCategory;
    }
    return false;
  });
};
