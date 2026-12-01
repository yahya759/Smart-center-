import { createClient } from '@supabase/supabase-js';

// المفتاح "publishable" مصمم ليكون عاماً في الواجهة. الحماية الفعلية بسياسات RLS.
const URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://jzbtxrfgxlioxyjbufqj.supabase.co';
const KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_R-l1Oey2KCFmNCZK9-5z1A_loaRTWcr';

export const supabase = createClient(URL, KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
});
