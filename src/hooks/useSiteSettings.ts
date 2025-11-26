import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface SiteSettings {
  contact_email?: string | null;
  contact_phone?: string | null;
  contact_address?: string | null;
  booking_policy?: string | null;
  service_booking_policies?: Record<string, string> | null;
  points_per_booking?: string | null;
  points_to_currency_rate?: string | null;
  loyalty_policy_text?: string | null;
  loyalty_rewards_text?: string | null;
}

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch global settings (including loyalty rules) and any per-service booking policy keys
      const { data, error } = await supabase
        .from('settings')
        .select('key, value')
        .or("key.in.(contact_email,contact_phone,contact_address,booking_policy,points_per_booking,points_to_currency_rate,loyalty_policy_text,loyalty_rewards_text)")
        .order('key', { ascending: true });

      // Also fetch per-service booking_policy keys (pattern: booking_policy:service:<serviceId>)
      const { data: perServiceData, error: perServiceError } = await supabase
        .from('settings')
        .select('key, value')
        .like('key', 'booking_policy:service:%');

      if (perServiceError) {
        console.error('Error fetching per-service booking policies:', perServiceError);
      }

      if (error) {
        console.error('Error fetching site settings:', error);
        return;
      }

      const map = (data || []).reduce((acc: Record<string, string>, row: any) => {
        acc[row.key] = row.value;
        return acc;
      }, {});

      const perServiceMap: Record<string, string> = {};
      (perServiceData || []).forEach((row: any) => {
        const key: string = row.key;
        const match = key.match(/^booking_policy:service:(.+)$/);
        if (match) {
          perServiceMap[match[1]] = row.value;
        }
      });

      setSettings({
        contact_email: map.contact_email || null,
        contact_phone: map.contact_phone || null,
        contact_address: map.contact_address || null,
        booking_policy: map.booking_policy || null,
        service_booking_policies: Object.keys(perServiceMap).length ? perServiceMap : null,
        points_per_booking: map.points_per_booking || null,
        points_to_currency_rate: map.points_to_currency_rate || null,
        loyalty_policy_text: map.loyalty_policy_text || null,
        loyalty_rewards_text: map.loyalty_rewards_text || null,
      });
    } catch (err) {
      console.error('Error fetching site settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
    // Subscribe to realtime changes so updates propagate across the app immediately
    const channel = supabase
      .channel('site_settings_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => {
        fetchSettings();
      })
      .subscribe();

    // Fallback: listen to storage events so admin updates from other tabs or where realtime doesn't fire still refresh the UI
    const storageHandler = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === 'nayas-settings-updated') {
        fetchSettings();
      }
    };

    window.addEventListener('storage', storageHandler);

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch (e) {
        // ignore
      }
      window.removeEventListener('storage', storageHandler);
    };
  }, [fetchSettings]);

  return { settings, loading, refresh: fetchSettings };
};

export default useSiteSettings;
