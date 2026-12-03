export type Rol = 'ADMINISTRADOR' | 'RECEPCIONISTA' | 'MEDICO';
export type User = { id: number; nombre: string; correo: string; rol: Rol };
export type Row = Record<string, string | number | boolean | null | undefined>;

const key = 'clinica-session';
let token = sessionStorage.getItem(key);

export function session(value: string | null) {
  token = value;
  if (value) sessionStorage.setItem(key, value);
  else sessionStorage.removeItem(key);
}

export const hasSession = () => Boolean(token);

export async function request<T>(path: string, options: RequestInit = {}, responseType: 'json' | 'text' = 'json'): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (options.body) headers.set('Content-Type', 'application/json');
  const result = await fetch('/api' + path, { ...options, headers, cache: 'no-store' });
  if (!result.ok) {
    const detail = await result.json().catch(() => null) as { mensaje?: string } | null;
    if (result.status === 401 && token) {
      session(null);
      window.dispatchEvent(new Event('clinica:sesion'));
    }
    throw new Error(detail?.mensaje || ({ 401: 'Inicia sesión para continuar.', 403: 'Tu rol no tiene acceso.' }[result.status])
      || 'No se pudo completar la operación.');
  }
  if (result.status === 204 || result.status === 202) return undefined as T;
  return responseType === 'text' ? await result.text() as T : await result.json() as T;
}

export function send<T>(path: string, payload?: unknown, method = 'POST') {
  return request<T>(path, { method, body: payload === undefined ? undefined : JSON.stringify(payload) });
}

export const roleName: Record<Rol, string> = { ADMINISTRADOR: 'Administración', RECEPCIONISTA: 'Recepción', MEDICO: 'Médico' };
export const fullName = (r: Row) => [r.nombres, r.apellidos].filter(Boolean).join(' ');
export const money = (value: Row[string]) => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 2,
}).format(Number(value ?? 0));
export const date = (value: string) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' })
  .format(new Date(value.slice(0, 10) + 'T12:00'));
export const time = (value: string | number | boolean | null | undefined) => String(value ?? '').slice(0, 5);
export const label = (value: unknown): string => String(value ?? '').toLowerCase().replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
