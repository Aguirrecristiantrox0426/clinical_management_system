import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';
import { session } from './api';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json' },
});
const medico = { id: 4, nombre: 'Camilo Cruz', correo: 'medico@example.test', rol: 'MEDICO' };

afterEach(() => { session(null); vi.unstubAllGlobals(); });

test('envía credenciales, toma el rol de la API y abre el panel médico', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(json({ usuario: medico, token: 'jwt' }))
    .mockResolvedValueOnce(json({ agenda: [], fecha: '2026-12-02', indicadores: [{ etiqueta: 'Mis citas hoy', valor: 0 }] }));
  vi.stubGlobal('fetch', fetch);
  render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: medico.correo } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'consultorio-2026' } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByRole('heading', { name: 'Hola, Camilo' })).toBeVisible();
  expect(await screen.findByText('Mis citas hoy')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument();
  expect(fetch.mock.calls[0][0]).toBe('/api/auth/login');
  expect(fetch.mock.calls[1][1].headers.get('Authorization')).toBe('Bearer jwt');
});

test('muestra errores de autenticación devueltos por la API', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ mensaje: 'Correo o contraseña incorrectos' }, 401)));
  render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: medico.correo } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'incorrecta' } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
});

test('redirige un intento de acceder a facturación con rol médico', async () => {
  session('jwt');
  const fetch = vi.fn().mockResolvedValueOnce(json(medico))
    .mockResolvedValueOnce(json({ agenda: [], fecha: '2026-12-02', indicadores: [] }));
  vi.stubGlobal('fetch', fetch);
  render(<MemoryRouter initialEntries={['/facturas']}><App /></MemoryRouter>);
  expect(await screen.findByRole('heading', { name: 'Hola, Camilo' })).toBeVisible();
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(fetch.mock.calls.map(call => call[0])).toEqual(['/api/auth/yo', '/api/panel']);
});
