import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Shield, User as UserIcon, Loader2, Check, Lock } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Btn } from '../ui/Btn';
import { Badge } from '../ui/Badge';
import { TH, TD } from '../ui/Table';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { api } from '../../services/api';
import { PLANTS } from '../../constants/mockData';
import { TeamUser } from '../../types/cmms';
import { PERMISSIONS, ROLE_DEFAULT_PERMISSIONS } from '../../constants/permissions';

interface UsersModuleProps {
  t: any;
  currentUserRole?: string;
  currentUserPermissions?: string[];
  userProfile?: any;
}

export const UsersModule: React.FC<UsersModuleProps> = ({ t, currentUserRole = "Admin", currentUserPermissions = ["all"], userProfile }) => {
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<TeamUser | null>(null);
  const [form, setForm] = useState<{
    name: string;
    email: string;
    role: string;
    plant: string;
    status: string;
    permissions: string[];
  }>({ 
    name: "", 
    email: "", 
    role: "Technician", 
    plant: "Plant Alpha", 
    status: "Active",
    permissions: []
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const roles = ["Admin", "Maintenance Supervisor", "Planner", "Technician", "Requestor"];
  const roleColor: Record<string, string> = { 
    Admin: t.danger, 
    "Maintenance Supervisor": t.warning, 
    Planner: t.purple, 
    Technician: t.info, 
    Requestor: t.textMuted 
  };

  const isAdmin = currentUserRole === "Admin" || currentUserPermissions.includes("all") || currentUserPermissions.includes("users.manage");

  const logAction = async (action: string, targetId: string, details: string) => {
    if (!userProfile) return;
    try {
      await api.createAuditLog({
        userId: userProfile.id.toString(),
        userName: userProfile.name,
        action,
        module: "Users",
        targetId,
        details
      });
    } catch (error) {
      console.error("Error creating audit log:", error);
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    setForm({ 
      name: "", 
      email: "", 
      role: "Technician", 
      plant: "Plant Alpha", 
      status: "Active",
      permissions: [...(ROLE_DEFAULT_PERMISSIONS["Technician"] || [])]
    });
    setShowModal(true);
  };

  const handleEdit = (user: TeamUser) => {
    setEditingUser(user);
    setForm({ 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      plant: user.plant, 
      status: user.status,
      permissions: [...(user.permissions || [])]
    });
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to remove this user?")) {
      setUsers(users.filter(u => u.id !== id));
      logAction("Delete", id.toString(), `Removed user ID: ${id}`);
    }
  };

  const handleSave = () => {
    if (!form.name || !form.email) return;

    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...form } : u));
      logAction("Update", editingUser.id.toString(), `Updated user: ${form.name} (${form.email})`);
    } else {
      const newUser = {
        id: Math.floor(Math.random() * 1000),
        ...form,
        lastLogin: "Never"
      } as TeamUser;
      setUsers([newUser, ...users]);
      logAction("Create", newUser.id.toString(), `Created user: ${newUser.name} (${newUser.email})`);
    }
    setShowModal(false);
  };

  const togglePermission = (permId: string) => {
    setForm(prev => {
      const perms = [...prev.permissions];
      if (perms.includes(permId)) {
        return { ...prev, permissions: perms.filter(p => p !== permId) };
      } else {
        return { ...prev, permissions: [...perms, permId] };
      }
    });
  };

  const handleRoleChange = (newRole: string) => {
    setForm(prev => ({
      ...prev,
      role: newRole,
      permissions: [...(ROLE_DEFAULT_PERMISSIONS[newRole] || [])]
    }));
  };

  const groupedPermissions = PERMISSIONS.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, typeof PERMISSIONS>);

  return (
    <div>
      <SectionHeader t={t} title="Users & Roles" sub="Manage team members, permissions and access control"
        action={isAdmin ? <Btn t={t} icon={Plus} onClick={handleAdd}>Add User</Btn> : null}
      />
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 22 }}>
        {roles.map(r => {
          const count = users.filter(u => u.role === r).length;
          return (
            <div key={r} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: roleColor[r] + "22", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {r === "Admin" ? <Shield size={20} color={roleColor[r]} /> : <UserIcon size={20} color={roleColor[r]} />}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: t.text }}>{count}</div>
                <div style={{ fontSize: 12, color: t.textMuted }}>{r}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, overflow: "hidden", position: "relative", minHeight: 200 }}>
        {loading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <Loader2 className="animate-spin" color={t.accent} />
          </div>
        )}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
            <thead><tr>
              {["User", "Email", "Role", "Plant Access", "Status", "Last Login", ""].map(h => <TH key={h} t={t}>{h}</TH>)}
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <TD t={t}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent + "22",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 700, color: t.accent, flexShrink: 0 }}>
                        {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</span>
                    </div>
                  </TD>
                  <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{u.email}</span></TD>
                  <TD t={t}><Badge label={u.role} color={roleColor[u.role] || t.textMuted} small /></TD>
                  <TD t={t}><span style={{ fontSize: 12 }}>{u.plant}</span></TD>
                  <TD t={t}><Badge label={u.status} color={u.status === "Active" ? t.success : t.textMuted} small /></TD>
                  <TD t={t}><span style={{ fontSize: 12, color: t.textMuted }}>{u.lastLogin}</span></TD>
                  <TD t={t}>
                    {isAdmin && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => handleEdit(u)} style={{ background: "none", border: "none", cursor: "pointer", color: t.info }} title="Edit Role"><Edit size={13} /></button>
                        <button onClick={() => handleDelete(u.id)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted }} title="Remove User"><Trash2 size={13} /></button>
                      </div>
                    )}
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal title={editingUser ? "Edit User & Permissions" : "Add New User"} onClose={() => setShowModal(false)} t={t} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                <UserIcon size={16} /> Basic Information
              </div>
              <Input label="Full Name" value={form.name} onChange={v => setForm({ ...form, name: v })} required t={t} />
              <Input label="Email Address" value={form.email} onChange={v => setForm({ ...form, email: v })} type="email" required t={t} />
              <Input label="Role" value={form.role} onChange={handleRoleChange} options={roles} t={t} />
              <Input label="Plant Access" value={form.plant} onChange={v => setForm({ ...form, plant: v })} options={["All Plants", ...PLANTS.map(p => p.name)]} t={t} />
              <Input label="Status" value={form.status} onChange={v => setForm({ ...form, status: v })} options={["Active", "Inactive", "Suspended"]} t={t} />
            </div>

            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                <Lock size={16} /> Granular Permissions
              </div>
              <div style={{ maxHeight: 400, overflowY: "auto", paddingRight: 8 }}>
                {Object.entries(groupedPermissions).map(([category, perms]) => (
                  <div key={category} style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: t.textMuted, textTransform: "uppercase", marginBottom: 8, letterSpacing: "0.05em" }}>{category}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {perms.map(p => {
                        const isSelected = form.permissions.includes(p.id) || form.permissions.includes("all") || form.permissions.includes(p.id.split(".")[0] + ".*");
                        const isInherited = form.permissions.includes("all") || (p.id !== "all" && form.permissions.includes(p.id.split(".")[0] + ".*"));
                        
                        return (
                          <div 
                            key={p.id} 
                            onClick={() => !isInherited && togglePermission(p.id)}
                            style={{ 
                              display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", 
                              borderRadius: 8, background: isSelected ? t.accent + "15" : t.bg,
                              border: `1px solid ${isSelected ? t.accent + "44" : t.border}`,
                              cursor: isInherited ? "default" : "pointer",
                              transition: "all 0.2s"
                            }}
                          >
                            <div style={{ 
                              width: 18, height: 18, borderRadius: 4, border: `1px solid ${isSelected ? t.accent : t.textFaint}`,
                              background: isSelected ? t.accent : "transparent",
                              display: "flex", alignItems: "center", justifyContent: "center"
                            }}>
                              {isSelected && <Check size={12} color="#000" strokeWidth={3} />}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 500, color: isSelected ? t.text : t.textMuted }}>{p.label}</div>
                              {isInherited && <div style={{ fontSize: 10, color: t.accent }}>Inherited from wildcard</div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${t.border}` }}>
            <Btn t={t} variant="outline" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn t={t} onClick={handleSave}>{editingUser ? "Update User" : "Create User"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};
