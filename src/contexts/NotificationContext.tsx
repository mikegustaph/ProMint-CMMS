import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { Notification } from '../types/cmms';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (notification: Partial<Notification>) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'NOTIF-1',
      title: 'Low Stock Alert',
      message: 'Hydraulic Oil is below minimum stock level (5L remaining).',
      module: 'Inventory',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
    },
    {
      id: 'NOTIF-2',
      title: 'Overdue Work Order',
      message: 'Work Order WO-4521 is overdue by 2 days.',
      module: 'Work Orders',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
    },
    {
      id: 'NOTIF-3',
      title: 'New Asset Added',
      message: 'CNC Machine #4 has been successfully registered.',
      module: 'Assets',
      isRead: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    }
  ]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (!supabase) return;

    // Initial fetch
    const fetchNotifications = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        if (error.code === 'PGRST205' || error.code === '42P01') {
          console.warn('[Supabase] Notifications table not found. Using mock data.');
        } else {
          console.error('Error fetching notifications:', error);
        }
        return;
      }

      if (data) {
        setNotifications(prev => {
          const existingIds = new Set(prev.map(n => n.id));
          const newNotifs = data
            .filter(n => !existingIds.has(n.id))
            .map(n => ({
              id: n.id,
              userId: n.user_id,
              title: n.title,
              message: n.message,
              module: n.module,
              isRead: n.is_read,
              createdAt: n.created_at
            }));
          return [...newNotifs, ...prev].sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    };

    fetchNotifications();

    // Real-time subscription
    const channel = supabase
      .channel('notifications_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const newN = payload.new as any;
          setNotifications(prev => {
            if (prev.some(n => n.id === newN.id)) return prev;
            return [{
              id: newN.id,
              userId: newN.user_id,
              title: newN.title,
              message: newN.message,
              module: newN.module,
              isRead: newN.is_read,
              createdAt: newN.created_at
            }, ...prev];
          });
        } else if (payload.eventType === 'UPDATE') {
          const updatedN = payload.new as any;
          setNotifications(prev => prev.map(n => n.id === updatedN.id ? {
            ...n,
            isRead: updatedN.is_read
          } : n));
        } else if (payload.eventType === 'DELETE') {
          setNotifications(prev => prev.filter(n => n.id !== payload.old.id));
        }
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          console.warn('[Supabase] Real-time notifications subscription failed (likely missing table).');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const markAsRead = async (id: string) => {
    if (!supabase) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      return;
    }

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) console.error('Error marking notification as read:', error);
  };

  const markAllAsRead = async () => {
    if (!supabase) {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      return;
    }

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('is_read', false);

    if (error) console.error('Error marking all notifications as read:', error);
  };

  const addNotification = async (n: Partial<Notification>) => {
    const newId = `NOTIF-${Math.floor(Math.random() * 100000)}`;
    const newNotif = {
      id: newId,
      title: n.title || 'Notification',
      message: n.message || '',
      module: n.module,
      is_read: false,
      created_at: new Date().toISOString()
    };

    if (!supabase) {
      setNotifications(prev => [{
        id: newNotif.id,
        title: newNotif.title,
        message: newNotif.message,
        module: newNotif.module,
        isRead: newNotif.is_read,
        createdAt: newNotif.created_at
      }, ...prev]);
      return;
    }

    const { error } = await supabase.from('notifications').insert([newNotif]);
    if (error) console.error('Error adding notification:', error);
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
