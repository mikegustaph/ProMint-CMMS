import React, { useMemo } from 'react';
import { 
  LayoutDashboard, Wrench, ClipboardList, Package, Users, 
  BarChart2, Settings, Calendar, Factory, Layers, 
  LogOut, ChevronRight, ChevronLeft, X 
} from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

interface SidebarProps {
  active: string;
  onNavigate: (id: string) => void;
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  t: any;
  onLogout?: () => void;
  isMobile?: boolean;
  mobileMenuOpen?: boolean;
  setMobileMenuOpen?: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  active, onNavigate, collapsed, setCollapsed, t, onLogout, 
  isMobile, mobileMenuOpen, setMobileMenuOpen 
}) => {
  const { notifications } = useNotifications();
  const sidebarWidth = collapsed ? 60 : 228;

  const navItems = useMemo(() => {
    const counts: Record<string, number> = {};
    notifications.filter(n => !n.isRead).forEach(n => {
      if (n.module) {
        const mod = n.module.toLowerCase().replace(/\s+/g, '');
        counts[mod] = (counts[mod] || 0) + 1;
      }
    });

    return [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "workorders", label: "Work Orders", icon: Wrench, badge: counts['workorders'] },
      { id: "pm", label: "Preventive Maint.", icon: Calendar, badge: counts['preventivemaintenance'] || counts['pm'] },
      { id: "assets", label: "Assets", icon: Layers, badge: counts['assets'] },
      { id: "inventory", label: "Inventory", icon: Package, badge: counts['inventory'] },
      { id: "jobcards", label: "Job Cards", icon: ClipboardList, badge: counts['jobcards'] },
      { id: "plants", label: "Plants", icon: Factory },
      { id: "reports", label: "Reports", icon: BarChart2 },
      { id: "users", label: "Users & Roles", icon: Users },
      { id: "settings", label: "Settings", icon: Settings },
    ];
  }, [notifications]);
  
  return (
    <div style={{
      width: isMobile ? 228 : sidebarWidth, 
      minHeight: "100vh", 
      background: t.sidebar,
      borderRight: `1px solid ${t.border}`, 
      display: "flex", 
      flexDirection: "column",
      transition: "all 0.2s", 
      flexShrink: 0, 
      position: isMobile ? "fixed" : "relative",
      left: isMobile ? (mobileMenuOpen ? 0 : -228) : 0,
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ padding: "18px 16px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, background: t.accent, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Wrench size={16} color="#000" />
        </div>
        {(!collapsed || isMobile) && (
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: t.text, lineHeight: 1.1 }}>ProMaint</div>
            <div style={{ fontSize: 10, color: t.textMuted, letterSpacing: "0.1em" }}>CMMS v2.5</div>
          </div>
        )}
        {isMobile && (
          <button onClick={() => setMobileMenuOpen?.(false)} style={{ background: 'none', border: 'none', color: t.textMuted }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto" }}>
        {navItems.map(item => {
          const isActive = active === item.id;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: (collapsed && !isMobile) ? "10px 14px" : "9px 12px", borderRadius: 8, border: "none",
              background: isActive ? t.accent + "20" : "transparent",
              color: isActive ? t.accent : t.textMuted, cursor: "pointer", marginBottom: 2,
              borderLeft: `3px solid ${isActive ? t.accent : "transparent"}`,
              transition: "all 0.1s", position: "relative",
            }}>
              <item.icon size={17} style={{ flexShrink: 0 }} />
              {(!collapsed || isMobile) && <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 500, flex: 1, textAlign: "left" }}>{item.label}</span>}
              {item.badge && item.badge > 0 && (
                <span style={{ 
                  fontSize: 10, fontWeight: 800, background: t.danger, color: "#fff",
                  borderRadius: 9999, padding: "1px 6px", minWidth: 18, textAlign: "center",
                  position: (collapsed && !isMobile) ? 'absolute' : 'static',
                  top: (collapsed && !isMobile) ? 4 : 'auto',
                  right: (collapsed && !isMobile) ? 4 : 'auto',
                }}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ padding: "12px 10px", borderTop: `1px solid ${t.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: t.accent + "30",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 800, color: t.accent, flexShrink: 0 }}>AR</div>
          {(!collapsed || isMobile) && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: t.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Ahmed Rashid</div>
              <div style={{ fontSize: 10, color: t.textMuted }}>Admin</div>
            </div>
          )}
          {(!collapsed || isMobile) && <LogOut size={14} color={t.textFaint} style={{ cursor: "pointer", flexShrink: 0 }} onClick={onLogout} />}
        </div>
      </div>

      {/* Collapse toggle */}
      {!isMobile && (
        <button onClick={() => setCollapsed(!collapsed)} style={{
          position: "absolute", right: -12, top: "50%", transform: "translateY(-50%)",
          width: 24, height: 24, borderRadius: "50%", background: t.sidebar,
          border: `1px solid ${t.border}`, display: "flex", alignItems: "center",
          justifyContent: "center", cursor: "pointer", zIndex: 10,
        }}>
          {collapsed ? <ChevronRight size={12} color={t.textMuted} /> : <ChevronLeft size={12} color={t.textMuted} />}
        </button>
      )}
    </div>
  );
};
