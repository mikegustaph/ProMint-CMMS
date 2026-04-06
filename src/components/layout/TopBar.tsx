import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Building, ChevronDown, ChevronRight, Menu, Check, Trash2, Clock } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

interface TopBarProps {
  module: string;
  t: any;
  isMobile?: boolean;
  onMenuClick?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ module, t, isMobile, onMenuClick }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const labels: Record<string, string> = { 
    dashboard: "Dashboard", workorders: "Work Orders", pm: "Preventive Maintenance",
    assets: "Asset Registry", inventory: "Inventory & Spare Parts", jobcards: "Job Cards",
    plants: "Plants & Locations", reports: "Reports", users: "Users & Roles", settings: "Settings" 
  };
  
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: isMobile ? "0 12px" : "0 24px", height: 56, borderBottom: `1px solid ${t.border}`,
      background: t.sidebar, flexShrink: 0 }}>
      <div style={{ display: "flex", gap: isMobile ? 8 : 6, alignItems: "center" }}>
        {isMobile && (
          <button onClick={onMenuClick} style={{ background: 'none', border: 'none', color: t.text, cursor: 'pointer', padding: 4 }}>
            <Menu size={20} />
          </button>
        )}
        {!isMobile && <span style={{ fontSize: 12, color: t.textMuted }}>ProMaint</span>}
        {!isMobile && <ChevronRight size={12} color={t.textFaint} />}
        <span style={{ fontSize: isMobile ? 14 : 13, fontWeight: 600, color: t.text }}>{labels[module] || "Module"}</span>
      </div>
      <div style={{ display: "flex", gap: isMobile ? 8 : 10, alignItems: "center" }}>
        {!isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.bg,
            border: `1px solid ${t.border}`, borderRadius: 8, padding: "7px 12px" }}>
            <Search size={13} color={t.textMuted} />
            <input placeholder="Global search..." style={{ background: "none", border: "none",
              color: t.text, fontSize: 12, outline: "none", width: 160 }} />
          </div>
        )}
        <div style={{ position: "relative" }} ref={dropdownRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            style={{ background: t.bg, border: `1px solid ${showDropdown ? t.accent : t.border}`, borderRadius: 8,
            padding: "7px 10px", cursor: "pointer", color: showDropdown ? t.accent : t.text, display: "flex", alignItems: "center", transition: 'all 0.2s' }}>
            <Bell size={15} />
          </button>
          {unreadCount > 0 && (
            <div style={{ position: "absolute", top: -4, right: -4, minWidth: 16, height: 16,
              background: t.danger, borderRadius: 8, border: `2px solid ${t.sidebar}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: '#fff', padding: '0 4px' }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </div>
          )}

          {showDropdown && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320,
              background: t.card, border: `1px solid ${t.border}`, borderRadius: 12,
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)', zIndex: 100,
              overflow: 'hidden', animation: 'fadeIn 0.2s ease-out'
            }}>
              <style>{`
                @keyframes fadeIn {
                  from { opacity: 0; transform: translateY(-10px); }
                  to { opacity: 1; transform: translateY(0); }
                }
              `}</style>
              <div style={{ padding: '12px 16px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: t.text }}>Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    style={{ background: 'none', border: 'none', color: t.accent, fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                    Mark all as read
                  </button>
                )}
              </div>
              <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: 32, textAlign: 'center', color: t.textMuted }}>
                    <Bell size={24} style={{ opacity: 0.2, marginBottom: 8 }} />
                    <div style={{ fontSize: 13 }}>No notifications yet</div>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => !n.isRead && markAsRead(n.id)}
                      style={{
                        padding: '12px 16px', borderBottom: `1px solid ${t.border}`,
                        background: n.isRead ? 'transparent' : t.accent + '08',
                        cursor: 'pointer', transition: 'background 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: n.isRead ? 500 : 700, color: t.text }}>{n.title}</span>
                        {!n.isRead && <div style={{ width: 6, height: 6, borderRadius: '50%', background: t.accent, marginTop: 6 }} />}
                      </div>
                      <p style={{ fontSize: 12, color: t.textMuted, margin: 0, lineHeight: 1.4 }}>{n.message}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, fontSize: 10, color: t.textFaint }}>
                        <Clock size={10} />
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {n.module && <span style={{ marginLeft: 'auto', background: t.bg, padding: '2px 6px', borderRadius: 4 }}>{n.module}</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
              {notifications.length > 0 && (
                <div style={{ padding: '8px', textAlign: 'center', borderTop: `1px solid ${t.border}` }}>
                  <button style={{ background: 'none', border: 'none', color: t.textMuted, fontSize: 12, cursor: 'pointer' }}>
                    View all notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {!isMobile && (
          <div style={{ display: "flex", gap: 6, alignItems: "center", padding: "6px 12px",
            background: t.bg, border: `1px solid ${t.border}`, borderRadius: 8 }}>
            <Building size={13} color={t.accent} />
            <span style={{ fontSize: 12, color: t.text, fontWeight: 500 }}>Plant Alpha</span>
            <ChevronDown size={11} color={t.textMuted} />
          </div>
        )}
      </div>
    </div>
  );
};
