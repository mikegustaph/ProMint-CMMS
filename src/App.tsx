import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Sidebar } from "./components/layout/Sidebar";
import { TopBar } from "./components/layout/TopBar";
import { Dashboard } from "./components/modules/Dashboard";
import { WorkOrders } from "./components/modules/WorkOrders";
import { PreventiveMaintenance } from "./components/modules/PreventiveMaintenance";
import { AssetsModule } from "./components/modules/AssetsModule";
import { InventoryModule } from "./components/modules/InventoryModule";
import { JobCards } from "./components/modules/JobCards";
import { PlantsModule } from "./components/modules/PlantsModule";
import { ReportsModule } from "./components/modules/ReportsModule";
import { UsersModule } from "./components/modules/UsersModule";
import { SettingsModule } from "./components/modules/SettingsModule";
import { Login } from "./pages/Login";
import { Loader2 } from "lucide-react";
import { api } from "./services/api";
import { TeamUser } from "./types/cmms";
import { NotificationProvider } from "./contexts/NotificationContext";

// ─────────────────────────────────────────────
// THEME
// ─────────────────────────────────────────────
const THEMES: Record<string, any> = {
  dark: {
    bg: "#0d1117", sidebar: "#161c2d", card: "#1c2333", cardAlt: "#212940",
    border: "#2d3a52", accent: "#f59e0b", accentDim: "#7c5218",
    accentText: "#fef3c7", text: "#e2e8f0", textMuted: "#8899b4",
    textFaint: "#4a5a78", success: "#22c55e", warning: "#f59e0b",
    danger: "#ef4444", info: "#3b82f6", purple: "#a78bfa",
  },
  light: {
    bg: "#f0f4f8", sidebar: "#1c2333", card: "#ffffff", cardAlt: "#f8fafc",
    border: "#dde3ef", accent: "#d97706", accentDim: "#fef3c7",
    accentText: "#92400e", text: "#1e293b", textMuted: "#64748b",
    textFaint: "#94a3b8", success: "#16a34a", warning: "#d97706",
    danger: "#dc2626", info: "#2563eb", purple: "#7c3aed",
  },
};

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<TeamUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [module, setModule] = useState("dashboard");
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("en");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  const t = THEMES[theme] || THEMES.dark;

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchUserProfile(session.user.email);
      else setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchUserProfile(session.user.email);
      else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (email: string) => {
    try {
      const users = await api.getUsers();
      const profile = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (profile) {
        setUserProfile(profile);
      } else {
        // Fallback for demo if user not in list
        setUserProfile({
          id: 0,
          name: email.split('@')[0],
          email: email,
          role: "Admin",
          plant: "All Plants",
          status: "Active",
          lastLogin: new Date().toISOString(),
          permissions: ["all"]
        });
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
  };

  if (loading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        background: THEMES.dark.bg,
        color: THEMES.dark.text
      }}>
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Login t={t} onLogin={setSession} />;
  }

  const moduleMap: Record<string, React.ReactNode> = {
    dashboard: <Dashboard t={t} onNavigate={setModule} />,
    workorders: <WorkOrders t={t} currentUserRole={userProfile?.role} currentUserPermissions={userProfile?.permissions} userProfile={userProfile} />,
    pm: <PreventiveMaintenance t={t} />,
    assets: <AssetsModule t={t} currentUserPermissions={userProfile?.permissions} userProfile={userProfile} />,
    inventory: <InventoryModule t={t} currentUserPermissions={userProfile?.permissions} />,
    jobcards: <JobCards t={t} />,
    plants: <PlantsModule t={t} />,
    reports: <ReportsModule t={t} userProfile={userProfile} />,
    users: <UsersModule t={t} currentUserRole={userProfile?.role} currentUserPermissions={userProfile?.permissions} userProfile={userProfile} />,
    settings: <SettingsModule t={t} theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} />,
  };

  return (
    <NotificationProvider>
      <div style={{ display: "flex", height: "100vh", background: t.bg, fontFamily: "system-ui, -apple-system, sans-serif", overflow: "hidden", position: 'relative' }}>
        <Sidebar 
          active={module} 
          onNavigate={(id) => {
            setModule(id);
            if (isMobile) setMobileMenuOpen(false);
          }} 
          collapsed={collapsed} 
          setCollapsed={setCollapsed} 
          t={t} 
          onLogout={handleLogout}
          isMobile={isMobile}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        
        {isMobile && mobileMenuOpen && (
          <div 
            onClick={() => setMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 40,
              backdropFilter: 'blur(2px)'
            }}
          />
        )}

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <TopBar 
            module={module} 
            t={t} 
            isMobile={isMobile} 
            onMenuClick={() => setMobileMenuOpen(true)} 
          />
          <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "16px" : "24px 28px" }}>
            {moduleMap[module] || <Dashboard t={t} onNavigate={setModule} />}
          </div>
        </div>
      </div>
    </NotificationProvider>
  );
}
