import React, { useState } from 'react';
import { Wrench, LogIn, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginProps {
  t: any;
  onLogin?: (session: any) => void;
}

export const Login: React.FC<LoginProps> = ({ t, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoLogin = (demoEmail: string) => {
    if (onLogin) {
      onLogin({ user: { email: demoEmail } });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your secrets.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: t.bg,
      padding: '20px'
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '400px', 
        background: t.card, 
        border: `1px solid ${t.border}`, 
        borderRadius: '16px', 
        padding: '40px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            background: t.accent, 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            margin: '0 auto 16px' 
          }}>
            <Wrench size={24} color="#000" />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: t.text, margin: '0 0 8px' }}>ProMaint CMMS</h1>
          <p style={{ fontSize: '14px', color: t.textMuted, margin: 0 }}>Sign in to manage your operations</p>
        </div>

        {error && (
          <div style={{ 
            background: t.danger + '15', 
            border: `1px solid ${t.danger}44`, 
            borderRadius: '8px', 
            padding: '12px', 
            marginBottom: '20px',
            display: 'flex',
            gap: '10px',
            alignItems: 'center'
          }}>
            <AlertCircle size={16} color={t.danger} />
            <span style={{ fontSize: '13px', color: t.danger }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: t.textMuted, marginBottom: '6px', textTransform: 'uppercase' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color={t.textFaint} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
                style={{ 
                  width: '100%', 
                  padding: '12px 12px 12px 40px', 
                  background: t.bg, 
                  border: `1px solid ${t.border}`, 
                  borderRadius: '8px', 
                  color: t.text, 
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }} 
              />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: t.textMuted, marginBottom: '6px', textTransform: 'uppercase' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color={t.textFaint} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                style={{ 
                  width: '100%', 
                  padding: '12px 12px 12px 40px', 
                  background: t.bg, 
                  border: `1px solid ${t.border}`, 
                  borderRadius: '8px', 
                  color: t.text, 
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }} 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              width: '100%', 
              padding: '12px', 
              background: t.accent, 
              color: '#000', 
              border: 'none', 
              borderRadius: '8px', 
              fontSize: '14px', 
              fontWeight: 700, 
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'opacity 0.2s'
            }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: t.textFaint, marginBottom: '12px' }}>
            Don't have an account? Contact your administrator.
          </p>
          
          <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: '16px' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, color: t.textMuted, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
              Demo Access
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button 
                type="button"
                onClick={() => handleDemoLogin('a.rashid@promaint.co.tz')}
                style={{ background: t.cardAlt, border: `1px solid ${t.border}`, color: t.text, padding: '8px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}
              >
                Login as Admin
              </button>
              <button 
                type="button"
                onClick={() => handleDemoLogin('j.mwangi@promaint.co.tz')}
                style={{ background: t.cardAlt, border: `1px solid ${t.border}`, color: t.text, padding: '8px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}
              >
                Login as Technician
              </button>
              <button 
                type="button"
                onClick={() => handleDemoLogin('requestor@promaint.co.tz')}
                style={{ background: t.cardAlt, border: `1px solid ${t.border}`, color: t.text, padding: '8px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}
              >
                Login as Requestor
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
