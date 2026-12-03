import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HeartPulse, MailCheck } from 'lucide-react';
import { send, session, type User } from './api';
import { Alert } from './ui';

export function Brand() {
  return <div className="brand"><span className="brand-mark"><HeartPulse size={22} strokeWidth={2.5} /></span><span>Clínica Vida</span></div>;
}

export function Auth({ onLogin, onReset }: { onLogin: (user: User) => void; onReset: () => void }) {
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  useEffect(() => { setError(''); }, [pathname]);
  const forgot = pathname === '/recuperar';
  const reset = pathname === '/restablecer';
  const sent = pathname === '/correo-solicitado';
  const resetDone = pathname === '/clave-actualizada';

  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const correo = String(data.get('correo') ?? '');
    const contrasena = String(data.get('contrasena') ?? '');
    setPending(true);
    setError('');
    try {
      if (forgot) { await send('/auth/recuperar', { correo }); navigate('/correo-solicitado'); }
      else if (reset) {
        const token = new URLSearchParams(hash.slice(1)).get('token') ?? '';
        if (!token) throw new Error('Abre el enlace recibido por correo para restablecer tu contraseña.');
        if (contrasena !== data.get('confirmar')) throw new Error('Las contraseñas no coinciden.');
        await send('/auth/restablecer', { token, contrasena });
        session(null);
        onReset();
        navigate('/clave-actualizada', { replace: true });
      } else {
        const auth = await send<{ usuario: User; token: string }>('/auth/login', { correo, contrasena });
        session(auth.token);
        onLogin(auth.usuario);
        navigate('/', { replace: true });
      }
    } catch (err) { setError((err as Error).message); }
    finally { setPending(false); }
  }

  const heading = forgot ? 'Recuperar contraseña' : reset ? 'Nueva contraseña'
    : sent ? 'Revisa tu correo' : resetDone ? 'Contraseña actualizada' : 'Iniciar sesión';

  return <main className="auth-page"><aside className="auth-brand">
    <Brand /><div className="auth-intro"><h2>La atención de tu clínica comienza aquí.</h2>
      <p>Agenda, pacientes e historias clínicas en un solo lugar.</p></div>
    <span className="auth-footer">Sistema de gestión clínica</span>
  </aside><section className="auth-form">
    <div className="auth-card">
      {(sent || resetDone) && <span className="feature-icon"><MailCheck size={24} /></span>}
      <h1>{heading}</h1>
      <p>{forgot ? 'Ingresa el correo de tu cuenta de la clínica.' : reset ? 'Elige una contraseña de al menos 12 caracteres.'
        : sent ? 'Si el correo corresponde a una cuenta activa, recibirás un enlace que vence en 15 minutos.'
        : resetDone ? 'Ya puedes ingresar con tu nueva contraseña.' : 'Ingresa con tu cuenta de la clínica.'}</p>
      {sent || resetDone ? <Link className="button primary block" to="/login">Volver al inicio de sesión</Link>
        : <form key={pathname} className="stack" onSubmit={handle}>
          {!reset && <label>Correo electrónico<input name="correo" type="email" autoComplete="username" required maxLength={120} /></label>}
          {!forgot && <label>Contraseña<input name="contrasena" type="password" autoComplete={reset ? 'new-password' : 'current-password'} minLength={reset ? 12 : undefined} maxLength={reset ? 72 : 100} required /></label>}
          {reset && <label>Confirmar contraseña<input name="confirmar" type="password" autoComplete="new-password" minLength={12} required /></label>}
          <Alert error={error} />
          <button type="submit" className="button primary block" disabled={pending}>{pending ? 'Procesando…' : forgot ? 'Enviar enlace' : reset ? 'Guardar contraseña' : 'Entrar'}</button>
          <Link className="auth-link" to={forgot || reset ? '/login' : '/recuperar'}>{forgot || reset ? 'Volver al inicio de sesión' : '¿Olvidaste tu contraseña?'}</Link>
        </form>}
    </div>
  </section></main>;
}
