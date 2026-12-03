import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Bell, CalendarDays, ClipboardPlus, Clock3, FileText, HeartPulse, Home, LogOut, Menu, Settings2, Stethoscope, UsersRound, UserCog, X } from 'lucide-react';
import { Auth, Brand } from './Auth';
import { hasSession, request, roleName, send, session, type Rol, type User } from './api';
import { Patients, Doctors, Users, Specialties, Availability } from './Catalogs';
import { Appointments, Histories } from './Agenda';
import { Billing } from './Billing';
import { Dashboard, Notifications, Reports, Settings } from './Operations';
import { Alert } from './ui';

const admin: Rol[] = ['ADMINISTRADOR'];
const administrative: Rol[] = ['ADMINISTRADOR', 'RECEPCIONISTA'];
const medical: Rol[] = ['MEDICO'];

const links = [
  { path: '/', name: 'Inicio', icon: Home },
  { path: '/pacientes', name: 'Pacientes', icon: UsersRound },
  { path: '/medicos', name: 'Médicos', icon: Stethoscope, roles: administrative },
  { path: '/especialidades', name: 'Especialidades', icon: HeartPulse, roles: admin },
  { path: '/disponibilidad', name: 'Disponibilidad', icon: Clock3, roles: administrative },
  { path: '/citas', name: 'Citas', icon: CalendarDays },
  { path: '/historias', name: 'Historias clínicas', icon: ClipboardPlus, roles: medical },
  { path: '/facturas', name: 'Facturación', icon: FileText, roles: administrative },
  { path: '/reportes', name: 'Reportes', icon: FileText, roles: admin },
  { path: '/usuarios', name: 'Usuarios', icon: UserCog, roles: admin },
  { path: '/configuracion', name: 'Configuración', icon: Settings2, roles: admin },
];

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(hasSession);
  const [sessionError, setSessionError] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [closing, setClosing] = useState(false);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const authPaths = ['/login','/recuperar','/restablecer','/correo-solicitado','/clave-actualizada'];
  useEffect(() => {
    const expired = () => { setUser(null); setSessionError(''); };
    window.addEventListener('clinica:sesion', expired);
    const controller = new AbortController();
    if (hasSession()) request<User>('/auth/yo', { signal: controller.signal })
      .then(setUser).catch(e => { if (!controller.signal.aborted && hasSession()) setSessionError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); window.removeEventListener('clinica:sesion', expired); };
  }, []);
  useEffect(() => { setMenu(false); }, [location.pathname]);
  async function logout() {
    setLogoutError(''); setClosing(true);
    try { await send('/auth/logout'); session(null); setUser(null); }
    catch (e) { if (hasSession()) setLogoutError((e as Error).message); }
    finally { setClosing(false); }
  }
  if (loading) return <main className="center" role="status">Validando sesión…</main>;
  if (sessionError) return <main className="center"><Alert error={sessionError} /><button className="button primary" onClick={() => window.location.reload()}>Reintentar</button></main>;
  if (!user || location.pathname === '/restablecer') {
    return authPaths.includes(location.pathname) ? <Auth onLogin={setUser} onReset={() => setUser(null)} /> : <Navigate to="/login" replace />;
  }
  if (authPaths.includes(location.pathname)) return <Navigate to="/" replace />;
  const permit = (view: ReactNode, roles: Rol[]) => roles.includes(user.rol) ? view : <Navigate to="/" replace />;
  const section = links.find(item => item.path === location.pathname)?.name ?? 'Notificaciones';
  const initials = user.nombre.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  return <div className="shell">
    <a className="skip" href="#contenido">Ir al contenido</a>
    <aside className={'sidebar' + (menu ? ' open' : '')} aria-label="Menú principal">
      <Link to="/" className="side-brand"><Brand /></Link>
      <div className="side-group">Área de trabajo</div>
      <nav aria-label="Módulos">{links.filter(item => !item.roles || item.roles.includes(user.rol)).map(item =>
        <NavLink key={item.path} to={item.path} end={item.path === '/'}><item.icon size={19} strokeWidth={1.8} />{item.name}</NavLink>)}</nav>
      <div className="sidebar-footer"><button className="sign-out" type="button" onClick={logout} disabled={closing}><LogOut size={19} /> Cerrar sesión</button></div>
    </aside>
    {menu && <button type="button" className="backdrop" aria-label="Cerrar menú" onClick={() => setMenu(false)} />}
    <div className="workspace"><header className="topbar">
      <div className="top-start"><button className="icon-button menu-toggle" type="button" onClick={() => setMenu(o => !o)}
        aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menu}>{menu ? <X size={22} /> : <Menu size={22} />}</button><span>{section}</span></div>
      <div className="top-end">
        <NavLink className="icon-button notification-link" to="/notificaciones" aria-label="Notificaciones"><Bell size={20} /></NavLink>
        <div className="profile"><span className="avatar" aria-hidden>{initials}</span><span><strong>{user.nombre}</strong><small>{roleName[user.rol]}</small></span></div>
      </div>
    </header>
    <main id="contenido" className="content"><Alert error={logoutError} /><Routes>
      <Route index element={<Dashboard user={user} />} />
      <Route path="/pacientes" element={<Patients role={user.rol} />} />
      <Route path="/medicos" element={permit(<Doctors role={user.rol} />, administrative)} />
      <Route path="/especialidades" element={permit(<Specialties />, admin)} />
      <Route path="/disponibilidad" element={permit(<Availability role={user.rol} selected={new URLSearchParams(location.search).get('medico')} />, administrative)} />
      <Route path="/usuarios" element={permit(<Users />, admin)} />
      <Route path="/citas" element={<Appointments role={user.rol} />} />
      <Route path="/historias" element={permit(<Histories />, medical)} />
      <Route path="/facturas" element={permit(<Billing role={user.rol} />, administrative)} />
      <Route path="/reportes" element={permit(<Reports />, admin)} />
      <Route path="/configuracion" element={permit(<Settings />, admin)} />
      <Route path="/notificaciones" element={<Notifications user={user} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></main></div>
  </div>;
}
