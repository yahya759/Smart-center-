// معرّف جهاز ثابت لمنع تكرار التقييم من نفس الجهاز (localStorage + cookie احتياطي)
const KEY = 'smc_device_id';
function readCookie(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${KEY}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}
export function getDeviceId(): string {
  let id: string | null = null;
  try { id = localStorage.getItem(KEY); } catch { /* ignore */ }
  if (!id) id = readCookie();
  if (!id) {
    id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);
  }
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
  document.cookie = `${KEY}=${encodeURIComponent(id)}; max-age=63072000; path=/; SameSite=Lax`;
  return id;
}
