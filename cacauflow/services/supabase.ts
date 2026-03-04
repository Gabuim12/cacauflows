import { createClient } from '@supabase/supabase-js';

const getSupabaseConfig = () => {
    // Try environment variables first
    const envUrl = import.meta.env.VITE_SUPABASE_URL;
    const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (envUrl && envKey) {
        return { url: envUrl, key: envKey };
    }

    // Fallback to localStorage
    const storageUrl = localStorage.getItem('cacauflow_supabase_url');
    const storageKey = localStorage.getItem('cacauflow_supabase_key');

    if (storageUrl && storageKey) {
        return { url: storageUrl, key: storageKey };
    }

    return null;
};

const config = getSupabaseConfig();
export const supabase = config ? createClient(config.url, config.key) : null;

export const checkSupabaseConnection = async () => {
    if (!supabase) return false;
    try {
        const { error } = await supabase.from('tasks').select('id').limit(1);
        return !error;
    } catch {
        return false;
    }
};

export const saveSupabaseConfig = (url: string, key: string) => {
    localStorage.setItem('cacauflow_supabase_url', url);
    localStorage.setItem('cacauflow_supabase_key', key);
    window.location.reload(); // Reload to re-initialize client
};

export const clearSupabaseConfig = () => {
    localStorage.removeItem('cacauflow_supabase_url');
    localStorage.removeItem('cacauflow_supabase_key');
    window.location.reload();
};
