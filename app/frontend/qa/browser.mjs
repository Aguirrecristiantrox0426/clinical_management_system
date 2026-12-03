import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';

const envFile = process.argv[2];
const id = envFile && /^clinica-qa-([a-f0-9]{10})\.env$/.exec(basename(envFile))?.[1];
if (!id) throw new Error('Usa el archivo de entorno de flujo.ps1 -DejarIniciado.');
process.loadEnvFile(envFile);
const { CLINIC_PUBLIC_URL: base, CLINIC_ADMIN_PASSWORD: password } = process.env;
if (!base || !['localhost', '127.0.0.1'].includes(new URL(base).hostname) || !password)
  throw new Error('La prueba requiere una instancia de validación local.');
const evidence = resolve('../../tool/validation/artifacts');
await mkdir(evidence, { recursive: true });

const engine = process.env.CLINIC_QA_BROWSER ?? 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
if (!browserType) throw new Error('CLINIC_QA_BROWSER debe ser chromium, firefox o webkit.');
const browser = await browserType.launch(process.env.CLINIC_QA_CHANNEL ? { channel: process.env.CLINIC_QA_CHANNEL } : {});
const pageErrors = [];

async function pageFor(viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on('pageerror', error => pageErrors.push(error.message));
  return page;
}

async function login(page, correo, secret = password) {
  await page.goto(base + '/login');
  await page.getByLabel('Correo electrónico').fill(correo);
  await page.getByLabel('Contraseña', { exact: true }).fill(secret);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByRole('heading', { name: /^Hola,/ }).waitFor();
}

try {
  const desktop = await pageFor({ width: 1440, height: 900 });
  await login(desktop, 'admin-' + id + '@example.test');
  await desktop.getByRole('link', { name: 'Pacientes', exact: true }).click();
  await desktop.getByRole('button', { name: 'Nuevo paciente' }).click();
  const dialog = desktop.getByRole('dialog');
  await dialog.getByLabel('Nombres', { exact: true }).fill('Paciente');
  await dialog.getByLabel('Apellidos', { exact: true }).fill('Navegador');
  const document = 'WEB-' + engine + '-' + Date.now();
  await dialog.getByLabel('Documento', { exact: true }).fill(document);
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await desktop.getByText('Registro guardado.').waitFor();
  await desktop.reload();
  await desktop.getByRole('cell', { name: document }).waitFor();
  await desktop.screenshot({ path: resolve(evidence, 'pacientes-' + engine + '.png'), fullPage: true });
  console.log('OK | Navegador de escritorio: acceso, alta de paciente y relectura de datos al recargar');

  await desktop.getByRole('link', { name: 'Facturación' }).click();
  await desktop.getByRole('button', { name: 'Ver factura' }).first().click();
  await desktop.getByRole('dialog').getByText('QA-FAC-001', { exact: true }).waitFor();
  await desktop.getByRole('button', { name: /Ver PAG-/ }).first().click();
  await desktop.getByRole('button', { name: 'Imprimir comprobante' }).waitFor();
  await desktop.getByText(/Comprobante PAG-/).waitFor();
  await desktop.getByRole('button', { name: 'Cerrar ventana' }).click();
  await desktop.getByRole('button', { name: 'Cerrar sesión' }).click();
  await desktop.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
  console.log('OK | Escritorio: factura, comprobante impreso disponible y cierre de sesión');

  const mobile = await pageFor({ width: 390, height: 844 });
  await login(mobile, 'medico-' + id + '@example.test');
  await mobile.getByRole('button', { name: 'Abrir menú' }).click();
  assert.equal(await mobile.getByRole('link', { name: 'Facturación' }).count(), 0);
  await mobile.getByRole('link', { name: 'Citas', exact: true }).click();
  await mobile.getByRole('heading', { name: 'Mis citas' }).waitFor();
  await mobile.getByRole('link', { name: 'Historia clínica', exact: true }).first().click();
  await mobile.getByRole('heading', { name: 'Historias clínicas' }).waitFor();
  await mobile.locator('summary').first().click();
  await mobile.getByText(/Diagnóstico ficticio de prueba/).first().waitFor();
  assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await mobile.screenshot({ path: resolve(evidence, 'historia-movil-' + engine + '.png'), fullPage: true });
  console.log('OK | Vista móvil: menú médico, agenda propia e historia clínica autorizada');

  const prototype = await pageFor({ width: 1024, height: 768 });
  await prototype.goto(base + '/prototipo/');
  await prototype.getByRole('heading', { name: 'Iniciar sesión' }).waitFor();
  await prototype.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
  await prototype.getByRole('heading', { name: 'Restablecer contraseña' }).waitFor();
  await prototype.getByLabel('Correo electrónico').fill('demo@example.test');
  await prototype.getByRole('button', { name: 'Enviar enlace' }).click();
  await prototype.getByText(/Confirmación de ejemplo/).waitFor();
  assert.deepEqual(pageErrors, []);
  console.log('OK | Prototipo aislado: navegación y confirmación de recuperación de ejemplo');
  console.log('Motor y versión: ' + engine + ' ' + browser.version());
} finally {
  await browser.close();
}
