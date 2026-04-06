import { Plant, WorkOrder, Asset, InventoryItem, PMSchedule, JobCard, TeamUser } from "../types/cmms";

export const PLANTS: Plant[] = [
  { id: 1, name: "Plant Alpha — Dar es Salaam", location: "Tanzania", assets: 48, activeWOs: 7 },
  { id: 2, name: "Plant Beta — Arusha", location: "Tanzania", assets: 31, activeWOs: 3 },
  { id: 3, name: "Plant Gamma — Mwanza", location: "Tanzania", assets: 22, activeWOs: 5 },
];

export const WORK_ORDERS: WorkOrder[] = [
  { id: "WO-2401", title: "Replace conveyor belt motor bearings", type: "Corrective", priority: "High", status: "In Progress", asset: "Conveyor B-3", plant: "Plant Alpha", assignee: "James Mwangi", created: "2025-01-10", due: "2025-01-14", estHours: 4, category: "Mechanical" },
  { id: "WO-2402", title: "Monthly lubrication of packaging line", type: "Preventive", priority: "Medium", status: "Open", asset: "Packaging Line 1", plant: "Plant Alpha", assignee: "Fatuma Hassan", created: "2025-01-11", due: "2025-01-20", estHours: 2, category: "Lubrication" },
  { id: "WO-2403", title: "Emergency: AC compressor failure Unit-7", type: "Emergency", priority: "Critical", status: "In Progress", asset: "HVAC Unit 7", plant: "Plant Beta", assignee: "Peter Ochieng", created: "2025-01-12", due: "2025-01-12", estHours: 6, category: "HVAC" },
  { id: "WO-2404", title: "Scheduled oil change — Forklift FL-04", type: "Preventive", priority: "Low", status: "Completed", asset: "Forklift FL-04", plant: "Plant Alpha", assignee: "James Mwangi", created: "2025-01-08", due: "2025-01-10", estHours: 1, category: "Fleet" },
  { id: "WO-2405", title: "Replace worn cutting blades on CNC-2", type: "Planned", priority: "Medium", status: "Open", asset: "CNC Machine 2", plant: "Plant Alpha", assignee: "Amina Salim", created: "2025-01-12", due: "2025-01-18", estHours: 3, category: "Mechanical" },
  { id: "WO-2406", title: "Unplanned: Hydraulic leak — Press P1", type: "Unplanned", priority: "High", status: "On Hold", asset: "Hydraulic Press P1", plant: "Plant Gamma", assignee: "David Kimani", created: "2025-01-13", due: "2025-01-15", estHours: 5, category: "Hydraulics" },
  { id: "WO-2407", title: "Annual boiler inspection & service", type: "Planned", priority: "Medium", status: "Completed", asset: "Boiler Unit B-1", plant: "Plant Beta", assignee: "Peter Ochieng", created: "2025-01-05", due: "2025-01-09", estHours: 8, category: "Thermal" },
  { id: "WO-2408", title: "Repair electrical panel board — Zone 3", type: "Corrective", priority: "High", status: "Open", asset: "Electrical Panel Z3", plant: "Plant Alpha", assignee: "Amina Salim", created: "2025-01-13", due: "2025-01-16", estHours: 3, category: "Electrical" },
  { id: "WO-2409", title: "Replace air filter — Compressor C-2", type: "Preventive", priority: "Low", status: "Completed", asset: "Air Compressor C-2", plant: "Plant Gamma", assignee: "David Kimani", created: "2025-01-06", due: "2025-01-08", estHours: 1, category: "Mechanical" },
  { id: "WO-2410", title: "Scheduled inspection — Crane CR-01", type: "Scheduled", priority: "Medium", status: "Open", asset: "Overhead Crane CR-01", plant: "Plant Beta", assignee: "Fatuma Hassan", created: "2025-01-13", due: "2025-01-22", estHours: 4, category: "Structural" },
];

export const ASSETS: Asset[] = [
  { id: "AST-001", name: "Conveyor Belt B-3", type: "Machine", category: "Conveyor", plant: "Plant Alpha", location: "Production Floor A", status: "Running", health: 72, serial: "CB-2021-7823", brand: "Siemens", model: "XT-400", installDate: "2021-03-15", warranty: "2024-03-15", lastPM: "2024-12-20", nextPM: "2025-03-20", wos: 4, parentId: "AST-009" },
  { id: "AST-002", name: "CNC Machine 2", type: "Machine", category: "CNC", plant: "Plant Alpha", location: "Workshop Bay", status: "Running", health: 88, serial: "CNC-2020-4412", brand: "Fanuc", model: "RoboCut", installDate: "2020-06-01", warranty: "2025-06-01", lastPM: "2024-11-01", nextPM: "2025-02-01", wos: 2 },
  { id: "AST-003", name: "HVAC Unit 7", type: "Equipment", category: "HVAC", plant: "Plant Beta", location: "Roof Level 2", status: "Under Repair", health: 34, serial: "HVAC-2019-1107", brand: "Carrier", model: "50XC", installDate: "2019-08-20", warranty: "2022-08-20", lastPM: "2024-10-05", nextPM: "2025-04-05", wos: 6 },
  { id: "AST-004", name: "Forklift FL-04", type: "Vehicle", category: "Fleet", plant: "Plant Alpha", location: "Warehouse", status: "Running", health: 91, serial: "FL-2022-0045", brand: "Toyota", model: "8FD25", installDate: "2022-01-10", warranty: "2027-01-10", lastPM: "2025-01-10", nextPM: "2025-04-10", wos: 1 },
  { id: "AST-005", name: "Hydraulic Press P1", type: "Machine", category: "Press", plant: "Plant Gamma", location: "Fabrication Unit", status: "Stopped", health: 45, serial: "HP-2018-6632", brand: "Parker", model: "H-300T", installDate: "2018-09-05", warranty: "2021-09-05", lastPM: "2024-09-01", nextPM: "2025-03-01", wos: 3 },
  { id: "AST-006", name: "Air Compressor C-2", type: "Equipment", category: "Compressed Air", plant: "Plant Gamma", location: "Utility Room", status: "Running", health: 95, serial: "AC-2023-0098", brand: "Atlas Copco", model: "GA37+", installDate: "2023-03-22", warranty: "2028-03-22", lastPM: "2025-01-08", nextPM: "2025-07-08", wos: 1 },
  { id: "AST-007", name: "Boiler Unit B-1", type: "Equipment", category: "Thermal", plant: "Plant Beta", location: "Boiler Room", status: "Running", health: 80, serial: "BL-2017-3321", brand: "Cleaver-Brooks", model: "CB-LE-600", installDate: "2017-05-14", warranty: "2020-05-14", lastPM: "2025-01-09", nextPM: "2025-07-09", wos: 2 },
  { id: "AST-008", name: "Overhead Crane CR-01", type: "Equipment", category: "Lifting", plant: "Plant Beta", location: "Assembly Hall", status: "Running", health: 85, serial: "CR-2020-7711", brand: "Demag", model: "Smarton", installDate: "2020-11-30", warranty: "2025-11-30", lastPM: "2024-08-15", nextPM: "2025-02-15", wos: 1 },
  { id: "AST-009", name: "Packaging Line 1", type: "Machine", category: "Packaging", plant: "Plant Alpha", location: "Packing Area", status: "Running", health: 78, serial: "PL-2021-0055", brand: "IMA Group", model: "Ilapak 300", installDate: "2021-07-20", warranty: "2024-07-20", lastPM: "2024-12-15", nextPM: "2025-03-15", wos: 2 },
  { id: "AST-010", name: "Electrical Panel Z3", type: "Equipment", category: "Electrical", plant: "Plant Alpha", location: "Zone 3 Switch Room", status: "Faulty", health: 55, serial: "EP-2016-4430", brand: "ABB", model: "SACE Emax2", installDate: "2016-02-09", warranty: "2019-02-09", lastPM: "2024-07-20", nextPM: "2025-01-20", wos: 3 },
];

export const INVENTORY: InventoryItem[] = [
  { id: "INV-001", name: "Bearing SKF 6205", category: "Bearings", unit: "pcs", stock: 12, minStock: 5, cost: 8500, supplier: "Industrial Parts TZ", location: "Shelf A-1", usedMTD: 4 },
  { id: "INV-002", name: "Hydraulic Oil ISO 46 (20L)", category: "Lubricants", unit: "drum", stock: 3, minStock: 4, cost: 95000, supplier: "Total Tanzania", location: "Oil Store", usedMTD: 1 },
  { id: "INV-003", name: "V-Belt A-45", category: "Belts", unit: "pcs", stock: 20, minStock: 8, cost: 12000, supplier: "Industrial Parts TZ", location: "Shelf B-3", usedMTD: 2 },
  { id: "INV-004", name: "Air Filter AF-200", category: "Filters", unit: "pcs", stock: 2, minStock: 5, cost: 35000, supplier: "Atlas Copco TZ", location: "Shelf C-2", usedMTD: 2 },
  { id: "INV-005", name: "Motor Starter 15KW", category: "Electrical", unit: "pcs", stock: 1, minStock: 2, cost: 280000, supplier: "ABB Tanzania", location: "Electrical Store", usedMTD: 1 },
  { id: "INV-006", name: "Grease Mobilux EP2 (1kg)", category: "Lubricants", unit: "can", stock: 15, minStock: 6, cost: 18000, supplier: "ExxonMobil TZ", location: "Oil Store", usedMTD: 6 },
  { id: "INV-007", name: "Cutting Tool Insert CNMG", category: "Tooling", unit: "box", stock: 8, minStock: 4, cost: 45000, supplier: "Sandvik TZ", location: "Tool Crib", usedMTD: 3 },
  { id: "INV-008", name: "Fuse 63A Type gG", category: "Electrical", unit: "pcs", stock: 30, minStock: 10, cost: 3500, supplier: "ABB Tanzania", location: "Electrical Store", usedMTD: 5 },
  { id: "INV-009", name: "O-Ring Kit (assorted)", category: "Seals", unit: "kit", stock: 4, minStock: 3, cost: 22000, supplier: "Parker Hannifin TZ", location: "Shelf A-3", usedMTD: 2 },
  { id: "INV-010", name: "Chain Lubricant Spray", category: "Lubricants", unit: "can", stock: 10, minStock: 8, cost: 9500, supplier: "WD-40 Dist.", location: "Oil Store", usedMTD: 8 },
];

export const PM_SCHEDULES: PMSchedule[] = [
  { id: "PM-101", title: "Conveyor Motor Lubrication", asset: "Conveyor B-3", frequency: "Monthly", trigger: "Time", nextDue: "2025-02-20", lastDone: "2024-12-20", assignee: "James Mwangi", estHours: 1, status: "Upcoming", compliance: 95 },
  { id: "PM-102", title: "CNC Machine Full Service", asset: "CNC Machine 2", frequency: "Quarterly", trigger: "Time", nextDue: "2025-02-01", lastDone: "2024-11-01", assignee: "Amina Salim", estHours: 4, status: "Due Soon", compliance: 88 },
  { id: "PM-103", title: "Forklift 500hr Service", asset: "Forklift FL-04", frequency: "500 hours", trigger: "Usage", nextDue: "2025-04-10", lastDone: "2025-01-10", assignee: "James Mwangi", estHours: 2, status: "Upcoming", compliance: 100 },
  { id: "PM-104", title: "HVAC Filter Replacement", asset: "HVAC Unit 7", frequency: "Monthly", trigger: "Time", nextDue: "2025-02-05", lastDone: "2025-01-05", assignee: "Peter Ochieng", estHours: 1, status: "Overdue", compliance: 70 },
  { id: "PM-105", title: "Boiler Annual Inspection", asset: "Boiler Unit B-1", frequency: "Annually", trigger: "Time", nextDue: "2026-01-09", lastDone: "2025-01-09", assignee: "Peter Ochieng", estHours: 8, status: "Upcoming", compliance: 100 },
  { id: "PM-106", title: "Packaging Line Calibration", asset: "Packaging Line 1", frequency: "Weekly", trigger: "Time", nextDue: "2025-01-20", lastDone: "2025-01-13", assignee: "Fatuma Hassan", estHours: 1.5, status: "Due Soon", compliance: 92 },
  { id: "PM-107", title: "Crane Load Test & Inspection", asset: "Overhead Crane CR-01", frequency: "Semi-Annual", trigger: "Time", nextDue: "2025-02-15", lastDone: "2024-08-15", assignee: "Fatuma Hassan", estHours: 4, status: "Due Soon", compliance: 85 },
  { id: "PM-108", title: "Compressor Air Filter Change", asset: "Air Compressor C-2", frequency: "6-Monthly", trigger: "Time+Usage", nextDue: "2025-07-08", lastDone: "2025-01-08", assignee: "David Kimani", estHours: 1, status: "Upcoming", compliance: 98 },
];

export const JOB_CARDS: JobCard[] = [
  { id: "JC-0201", title: "Bearing replacement — Conveyor B-3", wo: "WO-2401", asset: "Conveyor B-3", requestedBy: "Shift Supervisor", requestDate: "2025-01-10", approvedBy: "Plant Manager", status: "Approved", priority: "High", description: "Replace failed motor bearings. Parts: SKF 6205 x4. Tools: bearing puller, hydraulic press.", labour: "James Mwangi (4h)", materials: "4x SKF 6205, 1x grease", estimatedCost: 85000 },
  { id: "JC-0202", title: "AC Compressor emergency repair", wo: "WO-2403", asset: "HVAC Unit 7", requestedBy: "Facility Manager", requestDate: "2025-01-12", approvedBy: "Plant Manager", status: "In Progress", priority: "Critical", description: "Compressor failed - loss of cooling. Emergency call-out required. Possible refrigerant leak.", labour: "Peter Ochieng (6h) + external contractor", materials: "Compressor parts, R410a refrigerant", estimatedCost: 620000 },
  { id: "JC-0203", title: "Hydraulic seal replacement — Press P1", wo: "WO-2406", asset: "Hydraulic Press P1", requestedBy: "Operator", requestDate: "2025-01-13", approvedBy: "Maintenance Supervisor", status: "Pending Parts", priority: "High", description: "Hydraulic cylinder showing oil weep. Replace complete seal kit.", labour: "David Kimani (5h)", materials: "Parker seal kit, hydraulic oil top-up", estimatedCost: 145000 },
  { id: "JC-0204", title: "Electrical panel maintenance", wo: "WO-2408", asset: "Electrical Panel Z3", requestedBy: "Electrical Supervisor", requestDate: "2025-01-13", approvedBy: "Plant Manager", status: "Open", priority: "High", description: "Routine maintenance + thermal scan required. One breaker tripping intermittently.", labour: "Amina Salim (3h)", materials: "Cable ties, thermal paste, replacement breaker", estimatedCost: 95000 },
  { id: "JC-0205", title: "Forklift scheduled service", wo: "WO-2404", asset: "Forklift FL-04", requestedBy: "Warehouse Supervisor", requestDate: "2025-01-08", approvedBy: "Maintenance Supervisor", status: "Completed", priority: "Low", description: "500-hour service: oil change, brake inspection, tire check, battery test.", labour: "James Mwangi (1h)", materials: "Engine oil 5L, brake fluid, filters", estimatedCost: 38000 },
];

export const TEAM_USERS: TeamUser[] = [
  { id: 1, name: "Ahmed Rashid", email: "a.rashid@promaint.co.tz", role: "Admin", plant: "All Plants", status: "Active", lastLogin: "2025-01-13", permissions: ["all"] },
  { id: 2, name: "James Mwangi", email: "j.mwangi@promaint.co.tz", role: "Technician", plant: "Plant Alpha", status: "Active", lastLogin: "2025-01-13", permissions: ["wo.view", "wo.update", "asset.view"] },
  { id: 3, name: "Fatuma Hassan", email: "f.hassan@promaint.co.tz", role: "Technician", plant: "Plant Beta", status: "Active", lastLogin: "2025-01-12", permissions: ["wo.view", "wo.update", "asset.view"] },
  { id: 4, name: "Peter Ochieng", email: "p.ochieng@promaint.co.tz", role: "Maintenance Supervisor", plant: "Plant Beta", status: "Active", lastLogin: "2025-01-13", permissions: ["wo.*", "pm.*", "asset.view", "inventory.view"] },
  { id: 5, name: "Amina Salim", email: "a.salim@promaint.co.tz", role: "Technician", plant: "Plant Alpha", status: "Active", lastLogin: "2025-01-11", permissions: ["wo.view", "wo.update"] },
  { id: 6, name: "David Kimani", email: "d.kimani@promaint.co.tz", role: "Technician", plant: "Plant Gamma", status: "Active", lastLogin: "2025-01-10", permissions: ["wo.view", "wo.update", "asset.view"] },
  { id: 7, name: "Grace Ndegwa", email: "g.ndegwa@promaint.co.tz", role: "Planner", plant: "All Plants", status: "Active", lastLogin: "2025-01-13", permissions: ["wo.*", "pm.*", "asset.*", "inventory.*", "report.view"] },
  { id: 8, name: "Requestor User", email: "requestor@promaint.co.tz", role: "Requestor", plant: "Plant Alpha", status: "Inactive", lastLogin: "2024-12-20", permissions: ["wo.create"] },
];
