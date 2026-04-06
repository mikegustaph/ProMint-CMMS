export interface Plant {
  id: number;
  name: string;
  location: string;
  assets: number;
  activeWOs: number;
}

export interface WorkOrder {
  id: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  asset: string;
  plant: string;
  assignee: string;
  created: string;
  due: string;
  estHours: number;
  category: string;
  description?: string;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  category: string;
  plant: string;
  location: string;
  status: string;
  health: number;
  serial: string;
  brand: string;
  model: string;
  installDate: string;
  warranty: string;
  lastPM: string;
  nextPM: string;
  wos: number;
  parentId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  minStock: number;
  cost: number;
  supplier: string;
  location: string;
  usedMTD: number;
}

export interface PMSchedule {
  id: string;
  title: string;
  asset: string;
  frequency: string;
  trigger: string;
  nextDue: string;
  lastDone: string;
  assignee: string;
  estHours: number;
  status: string;
  compliance: number;
}

export interface JobCard {
  id: string;
  title: string;
  wo: string;
  asset: string;
  requestedBy: string;
  requestDate: string;
  approvedBy: string;
  status: string;
  priority: string;
  description: string;
  labour: string;
  materials: string;
  estimatedCost: number;
}

export interface TeamUser {
  id: number;
  name: string;
  email: string;
  role: string;
  plant: string;
  status: string;
  lastLogin: string;
  permissions: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  targetId: string;
  details: string;
}

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  module?: string;
  isRead: boolean;
  createdAt: string;
}
