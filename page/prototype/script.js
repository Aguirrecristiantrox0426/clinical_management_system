const app = document.querySelector('#app');
const toast = document.querySelector('#toast');
let currentRole = 'Administrador';
const roleConfig = {
  Administrador: { name: 'Cristian R.', initials: 'CR', items: ['Inicio', 'Pacientes', 'Médicos', 'Citas', 'Historias clínicas', 'Facturación', 'Reportes'], settings: true },
  Recepción: { name: 'Chaux Gómez', initials: 'CG', items: ['Inicio', 'Pacientes', 'Médicos', 'Citas', 'Facturación'], settings: false },
  Médico: { name: 'Camilo R.', initials: 'CR', items: ['Inicio', 'Pacientes', 'Citas', 'Historias clínicas'], settings: false }
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

const brandArt = `<svg class="brand-art" viewBox="0 0 360 260" aria-label="Ilustración médica" role="img"><path fill="#52d9ce" d="M181 33c-16 0-28 12-28 28v9h-9c-16 0-29 13-29 29s13 29 29 29h9v9c0 16 12 28 28 28s28-12 28-28v-9h9c16 0 29-13 29-29s-13-29-29-29h-9v-9c0-16-12-28-28-28Z"/><path fill="#158f87" d="M93 198c-30-13-47-36-50-64 31-1 57 9 74 30-6 13-14 25-24 34Zm174 0c30-13 47-36 50-64-31-1-57 9-74 30 6 13 14 25 24 34Z"/><path fill="#12aaa0" d="M182 70c-49 0-83 42-83 91 0 45 38 71 83 71s83-26 83-71c0-49-34-91-83-91Z"/><path fill="#07544f" d="M183 88c-35 0-59 29-59 61 0 32 25 50 59 50s59-18 59-50c0-32-24-61-59-61Z"/><path fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="8" d="M133 151h23l10-22 14 43 12-27h42"/><path fill="none" stroke="#d6f4f1" stroke-linecap="round" stroke-width="9" d="M115 92C82 53 57 55 55 91c-1 22 16 34 30 46"/><circle cx="254" cy="176" r="28" fill="#d5f0f0"/><circle cx="254" cy="176" r="18" fill="#758f9b"/><ellipse cx="183" cy="229" rx="107" ry="12" fill="#d6f4f1" opacity=".85"/></svg>`;
const brand = `<div class="brand"><span class="brand-mark">+</span><span>Clínica Vida</span></div>`;

function authLayout(content) {
  return `<section class="auth-layout"><aside class="brand-panel">${brand}<h1>Tu agenda y tus pacientes, en un solo lugar.</h1><p>Gestiona citas, historias clínicas y facturación sin papeles de por medio.</p>${brandArt}</aside><section class="form-panel">${content}</section></section>`;
}

function loginView() {
  app.innerHTML = authLayout(`<form class="form-card" id="login-form"><h2>Iniciar sesión</h2><p class="subtitle">Ingresa con tu cuenta de la clínica.</p><div class="field"><label for="email">Correo</label><input id="email" type="email" placeholder="ana@clinicavida.co" required /></div><div class="field"><label for="password">Contraseña</label><input id="password" type="password" placeholder="Tu contraseña" required /></div><div class="field"><label for="role">Entrar como</label><select id="role"><option>Administrador</option><option>Recepción</option><option>Médico</option></select></div><div class="row"><label class="check"><input type="checkbox" /> Recordarme</label><a href="#forgot">¿Olvidaste tu contraseña?</a></div><button class="primary" type="submit">Entrar</button><p class="form-footer">Usa un correo y una contraseña ficticios.</p></form>`);
  document.querySelector('#login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) { showToast('Completa los campos requeridos.'); return; }
    currentRole = document.querySelector('#role').value;
    dashboardView();
  });
  document.querySelector('[href="#forgot"]').addEventListener('click', (event) => { event.preventDefault(); forgotView(); });
}

function forgotView() {
  app.innerHTML = authLayout(`<form class="form-card" id="forgot-form"><h2>Restablecer contraseña</h2><p class="subtitle">Ingresa un correo ficticio para ver la confirmación de ejemplo.</p><div class="field"><label for="recovery-email">Correo electrónico</label><input id="recovery-email" type="email" placeholder="tu@clinicavida.co" required /></div><button class="primary" type="submit">Enviar enlace</button><div class="row"><span></span><a href="#login">Volver al inicio de sesión</a></div><p class="form-footer">Usa únicamente un correo de ejemplo.</p></form>`);
  document.querySelector('#forgot-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Ingresa un correo válido.'); return; } recoverySuccessView(); });
  document.querySelector('[href="#login"]').addEventListener('click', (event) => { event.preventDefault(); loginView(); });
}

function recoverySuccessView() {
  app.innerHTML = authLayout(`<section class="form-card"><h2>Enlace enviado</h2><p class="subtitle">Vista de ejemplo para el flujo de recuperación.</p><div class="success-box">Confirmación de ejemplo. Esta vista muestra cómo se verá el flujo de recuperación.</div><button class="primary" id="back-login">Volver al inicio de sesión</button><p class="form-footer">Demostración visual de recuperación.</p></section>`);
  document.querySelector('#back-login').addEventListener('click', loginView);
}

const patients = [
  { name: 'María Pérez', document: '12345678', age: 32, gender: 'Femenino', phone: '310 234 5678', email: 'maria.perez@email.com', status: 'Activo' },
  { name: 'Juan Castro', document: '87654321', age: 45, gender: 'Masculino', phone: '311 765 4321', email: 'juan.castro@email.com', status: 'Activo' },
  { name: 'Lucía Ramírez', document: '11223344', age: 28, gender: 'Femenino', phone: '320 987 6543', email: 'lucia.ramirez@email.com', status: 'Activo' },
  { name: 'Diego Álvarez', document: '44332211', age: 6, gender: 'Masculino', phone: '301 222 3344', email: 'diego.alvarez@email.com', status: 'En seguimiento' },
  { name: 'Sofía Vega', document: '55667788', age: 38, gender: 'Femenino', phone: '300 998 8776', email: 'sofia.vega@email.com', status: 'Activo' }
];

const doctors = [
  { id: 'DR-01', name: 'Rosa Cárdenas', specialty: 'Medicina general', email: 'rosa.cardenas@clinicavida.co', status: 'Activo', initials: 'RC' },
  { id: 'DR-02', name: 'Camilo Rojas', specialty: 'Medicina general', email: 'camilo.rojas@clinicavida.co', status: 'Activo', initials: 'CR' },
  { id: 'DR-03', name: 'Ana Morales', specialty: 'Pediatría', email: 'ana.morales@clinicavida.co', status: 'Activo', initials: 'AM' },
  { id: 'DR-04', name: 'Luis Gutiérrez', specialty: 'Cardiología', email: 'luis.gutierrez@clinicavida.co', status: 'Inactivo', initials: 'LG' }
];

const availability = [
  { doctor: 'Rosa Cárdenas', day: 'Lunes', hours: '08:00 - 16:00', office: 'Consultorio 1', status: 'Disponible' },
  { doctor: 'Rosa Cárdenas', day: 'Miércoles', hours: '08:00 - 16:00', office: 'Consultorio 1', status: 'Disponible' },
  { doctor: 'Camilo Rojas', day: 'Martes', hours: '10:00 - 18:00', office: 'Consultorio 2', status: 'Disponible' },
  { doctor: 'Ana Morales', day: 'Jueves', hours: '07:00 - 13:00', office: 'Consultorio 3', status: 'Disponible' }
];

const appointments = [
  { date: '2026-11-04', time: '08:00', patient: 'María Pérez', doctor: 'Rosa Cárdenas', office: 'Consultorio 1', reason: 'Control general', status: 'Completada' },
  { date: '2026-11-04', time: '09:30', patient: 'Juan Castro', doctor: 'Camilo Rojas', office: 'Consultorio 2', reason: 'Dolor de cabeza', status: 'En consulta' },
  { date: '2026-11-04', time: '11:00', patient: 'Lucía Ramírez', doctor: 'Ana Morales', office: 'Consultorio 3', reason: 'Control prenatal', status: 'Pendiente' },
  { date: '2026-11-05', time: '16:00', patient: 'Rosa Cárdenas', doctor: 'Camilo Rojas', office: 'Consultorio 2', reason: 'Control de presión', status: 'Pendiente' }
];

const medicalRecords = [
  { patient: 'María Pérez', date: '2026-11-04', doctor: 'Camilo Rojas', diagnosis: 'Examen médico general', treatment: 'Control de rutina y laboratorios.' },
  { patient: 'María Pérez', date: '2025-11-15', doctor: 'Ana Morales', diagnosis: 'Hipotiroidismo', treatment: 'Seguimiento y tratamiento establecido.' },
  { patient: 'Juan Castro', date: '2026-10-28', doctor: 'Rosa Cárdenas', diagnosis: 'Cefalea', treatment: 'Observación y control en siete días.' }
];

const invoices = [
  { number: 'FAC-000128', patient: 'María Pérez', doctor: 'Rosa Cárdenas', date: '2026-11-04', time: '08:00', office: 'Consultorio 1', concept: 'Consulta general', detail: 'Consulta de control general y revisión de resultados.', value: '$85.000', payment: 'Tarjeta débito', status: 'Pagada' },
  { number: 'FAC-000127', patient: 'Juan Castro', doctor: 'Camilo Rojas', date: '2026-11-04', time: '09:30', office: 'Consultorio 2', concept: 'Consulta médica', detail: 'Evaluación por dolor de cabeza.', value: '$85.000', payment: 'Pendiente', status: 'Pendiente' },
  { number: 'FAC-000126', patient: 'Lucía Ramírez', doctor: 'Ana Morales', date: '2026-11-03', time: '11:00', office: 'Consultorio 3', concept: 'Control prenatal', detail: 'Control prenatal de seguimiento.', value: '$120.000', payment: 'Transferencia', status: 'Pagada' },
  { number: 'FAC-000125', patient: 'Diego Álvarez', doctor: 'Ana Morales', date: '2026-11-02', time: '14:00', office: 'Consultorio 3', concept: 'Control pediátrico', detail: 'Control de crecimiento y desarrollo.', value: '$95.000', payment: 'Efectivo', status: 'Anulada' }
];

function dashboardFrame(content, active = 'Inicio') {
  const config = roleConfig[currentRole];
  const iconByItem = { Inicio: '⌂', Pacientes: '♙', Médicos: '⚕', Citas: '▣', 'Historias clínicas': '▤', Facturación: '▥', Reportes: '▥' };
  const items = config.items;
  const homeSearch = active === 'Inicio' ? `<div class="search-group"><select class="search-type" id="search-type" aria-label="Tipo de búsqueda"><option>Paciente</option><option>Médico</option><option>Historia clínica</option></select><input class="search" id="global-search" placeholder="Buscar por nombre, documento o diagnóstico..." /><button class="search-button" id="search-button" type="button">Buscar</button><div class="search-results" id="search-results"></div></div>` : '<div></div>';
  const settingsButton = config.settings ? '<button data-settings>⚙ <span>Configuración</span></button>' : '';
  return `<section class="dashboard"><aside class="sidebar">${brand}<nav class="nav">${items.map((item) => `<button class="${item === active ? 'active' : ''}" data-nav="${item}">${iconByItem[item]} <span>${item}</span></button>`).join('')}</nav><div class="sidebar-bottom"><nav class="nav">${settingsButton}<button id="logout">↪ <span>Cerrar sesión</span></button></nav></div></aside><section class="content"><header class="topbar">${homeSearch}<div class="profile"><span>♧</span><span class="avatar">${config.initials}</span><span>${config.name}<br /><small>${currentRole}</small></span></div></header>${content}</section></section>`;
}

function bindDashboard() {
  document.querySelectorAll('[data-nav="Pacientes"]').forEach((button) => button.addEventListener('click', patientsView));
  document.querySelectorAll('[data-nav="Médicos"]').forEach((button) => button.addEventListener('click', doctorsView));
  document.querySelectorAll('[data-nav="Citas"]').forEach((button) => button.addEventListener('click', appointmentsView));
  document.querySelectorAll('[data-nav="Historias clínicas"]').forEach((button) => button.addEventListener('click', historiesView));
  document.querySelectorAll('[data-nav="Facturación"]').forEach((button) => button.addEventListener('click', billingView));
  document.querySelectorAll('[data-nav="Reportes"]').forEach((button) => button.addEventListener('click', reportsView));
  document.querySelectorAll('[data-settings]').forEach((button) => button.addEventListener('click', settingsView));
  document.querySelectorAll('[data-nav="Inicio"]').forEach((button) => button.addEventListener('click', dashboardView));
  document.querySelector('#logout')?.addEventListener('click', () => { showToast('Sesión cerrada.'); window.setTimeout(loginView, 450); });
  bindDashboardSearch();
}

function bindDashboardSearch() {
  const search = document.querySelector('#global-search');
  const type = document.querySelector('#search-type');
  const button = document.querySelector('#search-button');
  const results = document.querySelector('#search-results');
  if (!search || !type || !button || !results) return;
  const runSearch = () => {
    const query = search.value.trim().toLowerCase();
    if (!query) { results.classList.remove('show'); return; }
    const selectedType = type.value;
    let matches = [];
    if (selectedType === 'Paciente') matches = patients.filter((item) => `${item.name} ${item.document}`.toLowerCase().includes(query)).map((item) => ({ title: item.name, detail: `Paciente · Documento ${item.document}`, action: patientsView }));
    if (selectedType === 'Médico') matches = doctors.filter((item) => `${item.name} ${item.specialty}`.toLowerCase().includes(query)).map((item) => ({ title: item.name, detail: `Médico · ${item.specialty}`, action: doctorsView }));
    if (selectedType === 'Historia clínica') matches = medicalRecords.filter((item) => `${item.patient} ${item.diagnosis}`.toLowerCase().includes(query)).map((item) => ({ title: item.patient, detail: `Historia clínica · ${item.diagnosis}`, action: historiesView }));
    results.innerHTML = matches.length ? matches.map((match, index) => `<button class="search-result" data-result="${index}"><strong>${match.title}</strong><small>${match.detail}</small></button>`).join('') : '<div class="search-result">No se encontraron resultados.</div>';
    results.classList.add('show');
    results.querySelectorAll('[data-result]').forEach((result) => result.addEventListener('click', () => { matches[Number(result.dataset.result)].action(); }));
  };
  button.addEventListener('click', runSearch);
  search.addEventListener('keydown', (event) => { if (event.key === 'Enter') runSearch(); });
  document.addEventListener('click', (event) => { if (!event.target.closest('.search-group')) results.classList.remove('show'); }, { once: true });
}

function historiesView() {
  const selectedPatient = patients[0].name;
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Historias clínicas</h1><p>Consulta las atenciones, diagnósticos y tratamientos registrados.</p></div><button class="primary compact-button" id="new-consultation">+ Nueva consulta</button></div><section class="history-layout"><article class="panel"><h3>Seleccionar paciente</h3><input class="search" id="history-search" placeholder="Buscar paciente..." /><div class="patient-selector">${patients.map((patient, index) => `<button class="${index === 0 ? 'active' : ''}" data-history-patient="${patient.name}"><strong>${patient.name}</strong><br /><small>${patient.document} · ${patient.age} años</small></button>`).join('')}</div></article><article class="panel" id="history-detail"></article></section>`, 'Historias clínicas');
  bindDashboard();
  document.querySelector('#new-consultation').addEventListener('click', consultationView);
  renderHistoryDetail(selectedPatient);
  document.querySelectorAll('[data-history-patient]').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('[data-history-patient]').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    renderHistoryDetail(button.dataset.historyPatient);
    showToast(`Historial de ${button.dataset.historyPatient} seleccionado.`);
  }));
  document.querySelector('#history-search').addEventListener('input', (event) => {
    const query = event.target.value.toLowerCase();
    document.querySelectorAll('[data-history-patient]').forEach((button) => { button.hidden = !button.dataset.historyPatient.toLowerCase().includes(query); });
  });
}

function renderHistoryDetail(patientName) {
  const patient = patients.find((item) => item.name === patientName);
  const records = medicalRecords.filter((record) => record.patient === patientName);
  const initials = patientName.split(' ').map((part) => part[0]).slice(0, 2).join('');
  document.querySelector('#history-detail').innerHTML = `<div class="patient-summary"><span class="doctor-avatar">${initials}</span><span><strong>${patientName}</strong><small>Documento ${patient?.document || 'No disponible'} · ${patient?.age || '-'} años · ${patient?.gender || 'No disponible'}</small></span></div>${records.length ? records.map((record) => `<div class="history-item"><h4>Consulta médica · ${record.date}</h4><p><strong>Profesional:</strong> ${record.doctor}</p><p><strong>Diagnóstico:</strong> ${record.diagnosis}</p><p><strong>Tratamiento:</strong> ${record.treatment}</p></div>`).join('') : '<div class="success-box">Este paciente todavía no tiene consultas registradas.</div>'}`;
}

function consultationView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Consulta médica</h1><p>Registra la atención médica y el plan de tratamiento.</p></div></div><article class="panel"><form id="consultation-form"><div class="form-layout"><div class="field"><label for="consultation-patient">Paciente</label><select id="consultation-patient" required>${patients.map((patient) => `<option>${patient.name}</option>`).join('')}</select></div><div class="field"><label for="consultation-doctor">Profesional</label><select id="consultation-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option>${doctor.name}</option>`).join('')}</select></div><div class="field full"><label for="consultation-reason">Motivo de consulta</label><textarea id="consultation-reason" rows="3" required placeholder="Describe el motivo de la consulta"></textarea></div><div class="field full"><label for="diagnosis">Diagnóstico</label><textarea id="diagnosis" rows="3" required placeholder="Registra el diagnóstico"></textarea></div><div class="field full"><label for="treatment">Tratamiento y recomendaciones</label><textarea id="treatment" rows="4" required placeholder="Registra el tratamiento y las recomendaciones"></textarea></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-consultation">Cancelar</button><button class="primary" type="submit">Guardar consulta</button></div></form></article>`, 'Historias clínicas');
  bindDashboard();
  document.querySelector('#cancel-consultation').addEventListener('click', historiesView);
  document.querySelector('#consultation-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa los campos obligatorios.'); return; } showToast('Consulta médica guardada correctamente.'); window.setTimeout(historiesView, 500); });
}

function billingView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Facturación</h1><p>Consulta y controla los comprobantes generados por la clínica.</p></div><button class="primary compact-button" id="new-invoice">+ Nueva factura</button></div><div class="toolbar"><input class="search" id="invoice-search" placeholder="Buscar por número o paciente..." /><select class="filter" id="invoice-filter"><option value="Todas">Todos los estados</option><option>Pagada</option><option>Pendiente</option><option>Anulada</option></select></div><article class="panel data-panel"><table class="appointment-table"><thead><tr><th>Número</th><th>Paciente</th><th>Fecha</th><th>Concepto</th><th>Valor</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="invoice-rows"></tbody></table></article>`, 'Facturación');
  bindDashboard();
  const render = () => {
    const query = document.querySelector('#invoice-search').value.toLowerCase();
    const status = document.querySelector('#invoice-filter').value;
    const visible = invoices.filter((invoice) => (`${invoice.number} ${invoice.patient}`).toLowerCase().includes(query) && (status === 'Todas' || invoice.status === status));
    document.querySelector('#invoice-rows').innerHTML = visible.map((invoice) => `<tr><td>${invoice.number}</td><td>${invoice.patient}</td><td>${invoice.date}</td><td>${invoice.concept}</td><td>${invoice.value}</td><td><span class="badge">${invoice.status}</span></td><td><button class="table-action" data-invoice="${invoices.indexOf(invoice)}">Ver</button></td></tr>`).join('') || '<tr><td colspan="7">No se encontraron facturas.</td></tr>';
    document.querySelectorAll('[data-invoice]').forEach((button) => button.addEventListener('click', () => invoiceDetailView(invoices[Number(button.dataset.invoice)])));
  };
  document.querySelector('#invoice-search').addEventListener('input', render);
  document.querySelector('#invoice-filter').addEventListener('change', render);
  document.querySelector('#new-invoice').addEventListener('click', newInvoiceView);
  render();
}

function invoiceDetailView(invoice) {
  const patient = patients.find((item) => item.name === invoice.patient);
  const doctor = doctors.find((item) => item.name === invoice.doctor);
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Detalle de facturación</h1><p>Consulta toda la información del servicio recibido.</p></div><button class="secondary compact-button" id="back-invoices">← Volver a facturación</button></div><section class="detail-grid"><article class="panel"><h3>Información de la factura</h3><dl class="detail-list"><div><dt>Número</dt><dd>${invoice.number}</dd></div><div><dt>Fecha</dt><dd>${invoice.date}</dd></div><div><dt>Concepto</dt><dd>${invoice.concept}</dd></div><div><dt>Detalle del servicio</dt><dd>${invoice.detail}</dd></div><div><dt>Valor total</dt><dd><strong>${invoice.value}</strong></dd></div><div><dt>Método de pago</dt><dd>${invoice.payment}</dd></div><div><dt>Estado</dt><dd><span class="badge">${invoice.status}</span></dd></div></dl><div class="form-actions"><button class="primary" id="edit-invoice" type="button">Modificar factura</button></div></article><article class="panel"><h3>Paciente y atención recibida</h3><dl class="detail-list"><div><dt>Paciente</dt><dd>${invoice.patient}</dd></div><div><dt>Documento</dt><dd>${patient?.document || 'No disponible'}</dd></div><div><dt>Teléfono</dt><dd>${patient?.phone || 'No disponible'}</dd></div><div><dt>Correo</dt><dd>${patient?.email || 'No disponible'}</dd></div><div><dt>Médico</dt><dd>${invoice.doctor}</dd></div><div><dt>Especialidad</dt><dd>${doctor?.specialty || 'No disponible'}</dd></div><div><dt>Fecha y hora de cita</dt><dd>${invoice.date} · ${invoice.time}</dd></div><div><dt>Consultorio</dt><dd>${invoice.office}</dd></div></dl></article></section>`, 'Facturación');
  bindDashboard();
  document.querySelector('#back-invoices').addEventListener('click', billingView);
  document.querySelector('#edit-invoice').addEventListener('click', () => editInvoiceView(invoice));
}

function editInvoiceView(invoice) {
  const value = invoice.value.replace(/[^0-9]/g, '');
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Modificar factura</h1><p>Actualiza la información de la facturación registrada.</p></div></div><article class="panel"><form id="edit-invoice-form"><div class="form-layout"><div class="field"><label for="edit-invoice-patient">Paciente</label><select id="edit-invoice-patient" required>${patients.map((patient) => `<option ${patient.name === invoice.patient ? 'selected' : ''}>${patient.name}</option>`).join('')}</select></div><div class="field"><label for="edit-invoice-doctor">Médico</label><select id="edit-invoice-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option ${doctor.name === invoice.doctor ? 'selected' : ''}>${doctor.name}</option>`).join('')}</select></div><div class="field"><label for="edit-invoice-date">Fecha del servicio</label><input id="edit-invoice-date" type="date" class="date-field" value="${invoice.date}" required /></div><div class="field"><label for="edit-invoice-time">Hora</label><input id="edit-invoice-time" type="time" value="${invoice.time}" required /></div><div class="field"><label for="edit-invoice-office">Consultorio</label><input id="edit-invoice-office" value="${invoice.office}" required /></div><div class="field"><label for="edit-invoice-value">Valor</label><input id="edit-invoice-value" type="number" min="0" value="${value}" required /></div><div class="field"><label for="edit-invoice-payment">Método de pago</label><select id="edit-invoice-payment" required><option ${invoice.payment === 'Efectivo' ? 'selected' : ''}>Efectivo</option><option ${invoice.payment === 'Tarjeta débito' ? 'selected' : ''}>Tarjeta débito</option><option ${invoice.payment === 'Tarjeta crédito' ? 'selected' : ''}>Tarjeta crédito</option><option ${invoice.payment === 'Transferencia' ? 'selected' : ''}>Transferencia</option><option ${invoice.payment === 'Pendiente' ? 'selected' : ''}>Pendiente</option></select></div><div class="field"><label for="edit-invoice-status">Estado</label><select id="edit-invoice-status"><option ${invoice.status === 'Pagada' ? 'selected' : ''}>Pagada</option><option ${invoice.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option><option ${invoice.status === 'Anulada' ? 'selected' : ''}>Anulada</option></select></div><div class="field full"><label for="edit-invoice-concept">Concepto</label><input id="edit-invoice-concept" value="${invoice.concept}" required /></div><div class="field full"><label for="edit-invoice-detail">Detalle del servicio</label><textarea id="edit-invoice-detail" rows="3" required>${invoice.detail}</textarea></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-edit-invoice">Cancelar</button><button class="primary" type="submit">Guardar cambios</button></div></form></article>`, 'Facturación');
  bindDashboard();
  document.querySelector('#cancel-edit-invoice').addEventListener('click', () => invoiceDetailView(invoice));
  document.querySelector('#edit-invoice-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } invoice.patient = document.querySelector('#edit-invoice-patient').value; invoice.doctor = document.querySelector('#edit-invoice-doctor').value; invoice.date = document.querySelector('#edit-invoice-date').value; invoice.time = document.querySelector('#edit-invoice-time').value; invoice.office = document.querySelector('#edit-invoice-office').value.trim(); invoice.value = `$${Number(document.querySelector('#edit-invoice-value').value).toLocaleString('es-CO')}`; invoice.payment = document.querySelector('#edit-invoice-payment').value; invoice.status = document.querySelector('#edit-invoice-status').value; invoice.concept = document.querySelector('#edit-invoice-concept').value.trim(); invoice.detail = document.querySelector('#edit-invoice-detail').value.trim(); showToast('Información de facturación actualizada.'); window.setTimeout(() => invoiceDetailView(invoice), 500); });
}

function newInvoiceView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Agregar facturación</h1><p>Registra el servicio recibido por el paciente.</p></div></div><article class="panel"><form id="invoice-form"><div class="form-layout"><div class="field"><label for="invoice-patient">Paciente</label><select id="invoice-patient" required>${patients.map((patient) => `<option>${patient.name}</option>`).join('')}</select></div><div class="field"><label for="invoice-doctor">Médico</label><select id="invoice-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option>${doctor.name}</option>`).join('')}</select></div><div class="field"><label for="invoice-date">Fecha del servicio</label><input id="invoice-date" type="date" class="date-field" value="2026-11-05" required /></div><div class="field"><label for="invoice-time">Hora</label><input id="invoice-time" type="time" value="08:00" required /></div><div class="field"><label for="invoice-office">Consultorio</label><input id="invoice-office" placeholder="Consultorio 1" required /></div><div class="field"><label for="invoice-value">Valor</label><input id="invoice-value" type="number" min="0" placeholder="85000" required /></div><div class="field"><label for="invoice-payment">Método de pago</label><select id="invoice-payment" required><option>Efectivo</option><option>Tarjeta débito</option><option>Tarjeta crédito</option><option>Transferencia</option><option>Pendiente</option></select></div><div class="field"><label for="invoice-status">Estado</label><select id="invoice-status"><option>Pagada</option><option>Pendiente</option><option>Anulada</option></select></div><div class="field full"><label for="invoice-concept">Concepto</label><input id="invoice-concept" required placeholder="Consulta general" /></div><div class="field full"><label for="invoice-detail">Detalle del servicio</label><textarea id="invoice-detail" rows="3" required placeholder="Describe el servicio recibido por el paciente"></textarea></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-invoice">Cancelar</button><button class="primary" type="submit">Guardar factura</button></div></form></article>`, 'Facturación');
  bindDashboard();
  document.querySelector('#cancel-invoice').addEventListener('click', billingView);
  document.querySelector('#invoice-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } const value = Number(document.querySelector('#invoice-value').value).toLocaleString('es-CO'); const patient = document.querySelector('#invoice-patient').value; const doctor = document.querySelector('#invoice-doctor').value; invoices.push({ number: `FAC-${String(129 + invoices.length).padStart(6, '0')}`, patient, doctor, date: document.querySelector('#invoice-date').value, time: document.querySelector('#invoice-time').value, office: document.querySelector('#invoice-office').value.trim(), concept: document.querySelector('#invoice-concept').value.trim(), detail: document.querySelector('#invoice-detail').value.trim(), value: `$${value}`, payment: document.querySelector('#invoice-payment').value, status: document.querySelector('#invoice-status').value }); showToast('Facturación registrada correctamente.'); window.setTimeout(billingView, 500); });
}

function reportsView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Reportes</h1><p>Consulta indicadores generales de la operación de la clínica.</p></div><button class="primary compact-button" id="export-report">Exportar reporte</button></div><section class="report-grid"><article class="report-card"><span>Pacientes atendidos</span><strong>248</strong><span>+12% este mes</span></article><article class="report-card"><span>Citas realizadas</span><strong>310</strong><span>+8% este mes</span></article><article class="report-card"><span>Consultas médicas</span><strong>186</strong><span>+15% este mes</span></article><article class="report-card"><span>Ingresos</span><strong>$28,5 M</strong><span>+10% este mes</span></article></section><article class="panel"><h3>Atenciones por mes</h3><div class="bar-chart"><div class="bar"><i style="height: 42%"></i><small>Jun</small></div><div class="bar"><i style="height: 58%"></i><small>Jul</small></div><div class="bar"><i style="height: 48%"></i><small>Ago</small></div><div class="bar"><i style="height: 76%"></i><small>Sep</small></div><div class="bar"><i style="height: 68%"></i><small>Oct</small></div><div class="bar"><i style="height: 92%"></i><small>Nov</small></div></div></article><article class="panel" style="margin-top:18px"><h3>Resumen por especialidad</h3><div class="table-row"><strong>Especialidad</strong><strong>Consultas</strong><strong>Participación</strong><strong>Estado</strong></div><div class="table-row"><span>Medicina general</span><span>112</span><span>60%</span><span class="badge">Principal</span></div><div class="table-row"><span>Pediatría</span><span>44</span><span>24%</span><span class="badge">Activa</span></div><div class="table-row"><span>Cardiología</span><span>30</span><span>16%</span><span class="badge">Activa</span></div></article>`, 'Reportes');
  bindDashboard();
  document.querySelector('#export-report').addEventListener('click', () => showToast('Reporte preparado para exportación.'));
}

function settingsView(section = 'Perfil') {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Configuración</h1><p>Administra la información y las preferencias de la clínica.</p></div></div><section class="settings-layout"><nav class="panel settings-menu"><button class="active" data-setting-section="Perfil">Mi perfil</button><button data-setting-section="Usuarios y roles">Usuarios y roles</button><button data-setting-section="Clínica">Datos de la clínica</button><button data-setting-section="Notificaciones">Notificaciones</button><button data-setting-section="Seguridad">Seguridad</button></nav><article class="panel settings-section" id="settings-content"></article></section>`, 'Configuración');
  bindDashboard();
  document.querySelectorAll('[data-setting-section]').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('[data-setting-section]').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    renderSettingsSection(button.dataset.settingSection);
  }));
  renderSettingsSection(section);
}

function renderSettingsSection(section) {
  const content = document.querySelector('#settings-content');
  const sections = {
    Perfil: `<h3>Mi perfil</h3><p class="settings-note">Actualiza la información de la cuenta administradora.</p><form class="settings-form"><div class="form-layout"><div class="field"><label>Nombre completo</label><input value="Cristian Rojas" required /></div><div class="field"><label>Rol</label><input value="Administrador" disabled /></div><div class="field"><label>Correo electrónico</label><input type="email" value="cristian@clinicavida.co" required /></div><div class="field"><label>Teléfono</label><input value="300 123 4567" /></div></div><div class="form-actions"><button class="primary" type="submit">Guardar cambios</button></div></form>`,
    'Usuarios y roles': `<h3>Usuarios y roles</h3><p class="settings-note">Administra el acceso de las personas que usan el sistema.</p><div class="table-row"><strong>Usuario</strong><strong>Correo</strong><strong>Rol</strong><strong>Estado</strong></div><div class="table-row"><span>Cristian Rojas</span><span>cristian@clinicavida.co</span><span>Administrador</span><span class="badge">Activo</span></div><div class="table-row"><span>Camilo Rojas</span><span>camilo@clinicavida.co</span><span>Médico</span><span class="badge">Activo</span></div><div class="table-row"><span>Chaux Gómez</span><span>chaux@clinicavida.co</span><span>Recepción</span><span class="badge">Activo</span></div><div class="form-actions"><button class="primary" id="new-user" type="button">+ Nuevo usuario</button></div>`,
    Clínica: `<h3>Datos de la clínica</h3><p class="settings-note">Esta información se mostrará en los documentos y comunicaciones.</p><form class="settings-form"><div class="form-layout"><div class="field"><label>Nombre de la clínica</label><input value="Clínica Vida" required /></div><div class="field"><label>Teléfono</label><input value="(608) 875 0000" required /></div><div class="field full"><label>Dirección</label><input value="Carrera 5 # 10-25, Neiva" required /></div><div class="field full"><label>Correo institucional</label><input type="email" value="contacto@clinicavida.co" required /></div></div><div class="form-actions"><button class="primary" type="submit">Guardar cambios</button></div></form>`,
    Notificaciones: `<h3>Notificaciones</h3><p class="settings-note">Selecciona los eventos sobre los que deseas recibir avisos.</p><div class="field"><label class="check"><input type="checkbox" checked /> Recordatorios de citas</label></div><div class="field"><label class="check"><input type="checkbox" checked /> Confirmación de citas</label></div><div class="field"><label class="check"><input type="checkbox" checked /> Cancelaciones</label></div><div class="field"><label class="check"><input type="checkbox" /> Nuevas atenciones médicas</label></div><div class="form-actions"><button class="primary" id="save-notifications" type="button">Guardar preferencias</button></div>`,
    Seguridad: `<h3>Seguridad</h3><p class="settings-note">Actualiza la contraseña de acceso a la plataforma.</p><form class="settings-form"><div class="field"><label>Contraseña actual</label><input type="password" required /></div><div class="field"><label>Nueva contraseña</label><input type="password" minlength="8" required /></div><div class="field"><label>Confirmar nueva contraseña</label><input type="password" minlength="8" required /></div><div class="form-actions"><button class="primary" type="submit">Actualizar contraseña</button></div></form>`
  };
  content.innerHTML = sections[section];
  content.querySelectorAll('form').forEach((form) => form.addEventListener('submit', (event) => { event.preventDefault(); if (!form.checkValidity()) { showToast('Completa correctamente los campos.'); return; } showToast('Cambios guardados correctamente.'); }));
  content.querySelector('#save-notifications')?.addEventListener('click', () => showToast('Preferencias guardadas correctamente.'));
  content.querySelector('#new-user')?.addEventListener('click', () => showToast('El registro de usuarios estará disponible en la siguiente iteración.'));
}

function doctorsView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Médicos</h1><p>Consulta los profesionales y administra sus horarios de atención.</p></div><div class="doctor-actions"><button class="secondary compact-button" id="new-availability">+ Disponibilidad</button><button class="primary compact-button" id="new-doctor">+ Agregar médico</button></div></div><div class="toolbar"><input class="search" id="doctor-search" placeholder="Buscar por nombre o especialidad..." /><select class="filter" id="doctor-status"><option value="Todos">Todos los estados</option><option>Activo</option><option>Inactivo</option></select></div><section class="availability-grid"><article class="panel"><h3>Profesionales registrados</h3><div id="doctor-list"></div></article><article class="panel"><h3>Disponibilidad semanal</h3><table class="availability-table"><thead><tr><th>Médico</th><th>Día</th><th>Horario</th><th>Consultorio</th><th>Estado</th></tr></thead><tbody id="availability-rows"></tbody></table></article></section>`, 'Médicos');
  bindDashboard();
  document.querySelector('#new-availability').addEventListener('click', newAvailabilityView);
  document.querySelector('#new-doctor').addEventListener('click', newDoctorView);
  const render = () => {
    const query = document.querySelector('#doctor-search').value.toLowerCase();
    const status = document.querySelector('#doctor-status').value;
    const visible = doctors.filter((doctor) => `${doctor.name} ${doctor.specialty}`.toLowerCase().includes(query) && (status === 'Todos' || doctor.status === status));
    document.querySelector('#doctor-list').innerHTML = visible.map((doctor) => `<div class="doctor-card"><div class="doctor-info"><span class="doctor-avatar">${doctor.initials}</span><span><strong>${doctor.name}</strong><small>${doctor.specialty} · ${doctor.status}</small></span></div><div class="doctor-actions"><button class="table-action" data-edit-doctor="${doctor.id}">Modificar</button><button class="table-action" data-doctor="${doctor.id}">Horarios</button></div></div>`).join('') || '<p class="settings-note">No se encontraron médicos.</p>';
    document.querySelector('#availability-rows').innerHTML = availability.map((slot) => `<tr><td>${slot.doctor}</td><td>${slot.day}</td><td>${slot.hours}</td><td>${slot.office}</td><td><span class="badge">${slot.status}</span></td></tr>`).join('');
    document.querySelectorAll('[data-doctor]').forEach((button) => button.addEventListener('click', () => editDoctorAvailabilityView(doctors.find((item) => item.id === button.dataset.doctor))));
    document.querySelectorAll('[data-edit-doctor]').forEach((button) => button.addEventListener('click', () => editDoctorView(doctors.find((item) => item.id === button.dataset.editDoctor))));
  };
  document.querySelector('#doctor-search').addEventListener('input', render);
  document.querySelector('#doctor-status').addEventListener('change', render);
  render();
}

function newDoctorView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Agregar médico</h1><p>Registra un nuevo profesional en la clínica.</p></div></div><article class="panel"><form id="doctor-form"><div class="form-layout"><div class="field"><label for="doctor-name">Nombre completo</label><input id="doctor-name" required placeholder="Nombre del médico" /></div><div class="field"><label for="doctor-specialty">Especialidad</label><input id="doctor-specialty" required placeholder="Medicina general" /></div><div class="field"><label for="doctor-email">Correo electrónico</label><input id="doctor-email" type="email" required placeholder="medico@clinicavida.co" /></div><div class="field"><label for="doctor-phone">Teléfono</label><input id="doctor-phone" required placeholder="300 123 4567" /></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-doctor">Cancelar</button><button class="primary" type="submit">Guardar médico</button></div></form></article>`, 'Médicos');
  bindDashboard();
  document.querySelector('#cancel-doctor').addEventListener('click', doctorsView);
  document.querySelector('#doctor-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } const name = document.querySelector('#doctor-name').value.trim(); doctors.push({ id: `DR-0${doctors.length + 1}`, name, specialty: document.querySelector('#doctor-specialty').value.trim(), email: document.querySelector('#doctor-email').value.trim(), phone: document.querySelector('#doctor-phone').value.trim(), status: 'Activo', initials: name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() }); showToast('Médico registrado correctamente.'); window.setTimeout(doctorsView, 500); });
}

function editDoctorView(doctor) {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Modificar médico</h1><p>Actualiza la información profesional y de contacto.</p></div></div><article class="panel"><form id="edit-doctor-form"><div class="form-layout"><div class="field"><label for="edit-doctor-name">Nombre completo</label><input id="edit-doctor-name" value="${doctor.name}" required /></div><div class="field"><label for="edit-doctor-specialty">Especialidad</label><input id="edit-doctor-specialty" value="${doctor.specialty}" required /></div><div class="field"><label for="edit-doctor-email">Correo electrónico</label><input id="edit-doctor-email" type="email" value="${doctor.email}" required /></div><div class="field"><label for="edit-doctor-status">Estado</label><select id="edit-doctor-status"><option ${doctor.status === 'Activo' ? 'selected' : ''}>Activo</option><option ${doctor.status === 'Inactivo' ? 'selected' : ''}>Inactivo</option></select></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-edit-doctor">Cancelar</button><button class="primary" type="submit">Guardar cambios</button></div></form></article>`, 'Médicos');
  bindDashboard();
  document.querySelector('#cancel-edit-doctor').addEventListener('click', doctorsView);
  document.querySelector('#edit-doctor-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } doctor.name = document.querySelector('#edit-doctor-name').value.trim(); doctor.specialty = document.querySelector('#edit-doctor-specialty').value.trim(); doctor.email = document.querySelector('#edit-doctor-email').value.trim(); doctor.status = document.querySelector('#edit-doctor-status').value; doctor.initials = doctor.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase(); showToast('Información del médico actualizada.'); window.setTimeout(doctorsView, 500); });
}

function editDoctorAvailabilityView(doctor) {
  const slot = availability.find((item) => item.doctor === doctor.name);
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Modificar disponibilidad</h1><p>Actualiza el horario de atención de ${doctor.name}.</p></div></div><article class="panel"><form id="edit-availability-form"><div class="form-layout"><div class="field"><label>Médico</label><input value="${doctor.name}" disabled /></div><div class="field"><label for="edit-availability-day">Día de atención</label><select id="edit-availability-day"><option ${slot?.day === 'Lunes' ? 'selected' : ''}>Lunes</option><option ${slot?.day === 'Martes' ? 'selected' : ''}>Martes</option><option ${slot?.day === 'Miércoles' ? 'selected' : ''}>Miércoles</option><option ${slot?.day === 'Jueves' ? 'selected' : ''}>Jueves</option><option>Viernes</option><option>Sábado</option></select></div><div class="field"><label for="edit-start-time">Hora de inicio</label><input id="edit-start-time" type="time" value="${slot ? slot.hours.split(' - ')[0] : '08:00'}" required /></div><div class="field"><label for="edit-end-time">Hora de finalización</label><input id="edit-end-time" type="time" value="${slot ? slot.hours.split(' - ')[1] : '16:00'}" required /></div><div class="field full"><label for="edit-office">Consultorio</label><input id="edit-office" value="${slot?.office || ''}" required /></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-edit-availability">Cancelar</button><button class="primary" type="submit">Guardar disponibilidad</button></div></form></article>`, 'Médicos');
  bindDashboard();
  document.querySelector('#cancel-edit-availability').addEventListener('click', doctorsView);
  document.querySelector('#edit-availability-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } if (slot) { slot.day = document.querySelector('#edit-availability-day').value; slot.hours = `${document.querySelector('#edit-start-time').value} - ${document.querySelector('#edit-end-time').value}`; slot.office = document.querySelector('#edit-office').value.trim(); } else { availability.push({ doctor: doctor.name, day: document.querySelector('#edit-availability-day').value, hours: `${document.querySelector('#edit-start-time').value} - ${document.querySelector('#edit-end-time').value}`, office: document.querySelector('#edit-office').value.trim(), status: 'Disponible' }); } showToast('Disponibilidad actualizada correctamente.'); window.setTimeout(doctorsView, 500); });
}

function newAvailabilityView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Registrar disponibilidad</h1><p>Define los días y horarios en los que atenderá el profesional.</p></div></div><article class="panel"><form id="availability-form"><div class="form-layout"><div class="field"><label for="availability-doctor">Médico</label><select id="availability-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option>${doctor.name}</option>`).join('')}</select></div><div class="field"><label for="availability-day">Día de atención</label><select id="availability-day" required><option>Lunes</option><option>Martes</option><option>Miércoles</option><option>Jueves</option><option>Viernes</option><option>Sábado</option></select></div><div class="field"><label for="start-time">Hora de inicio</label><input id="start-time" type="time" value="08:00" required /></div><div class="field"><label for="end-time">Hora de finalización</label><input id="end-time" type="time" value="16:00" required /></div><div class="field full"><label for="office">Consultorio</label><input id="office" placeholder="Consultorio 1" required /></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-availability">Cancelar</button><button class="primary" type="submit">Guardar disponibilidad</button></div></form></article>`, 'Médicos');
  bindDashboard();
  document.querySelector('#cancel-availability').addEventListener('click', doctorsView);
  document.querySelector('#availability-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa los campos obligatorios.'); return; } showToast('Disponibilidad registrada correctamente.'); window.setTimeout(doctorsView, 500); });
}

function appointmentBadge(status) {
  const className = status === 'Pendiente' ? 'status-pending' : status === 'Cancelada' ? 'status-cancelled' : '';
  return `<span class="badge ${className}">${status}</span>`;
}

function appointmentsView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Citas</h1><p>Programa y consulta las citas de la clínica.</p></div><button class="primary compact-button" id="new-appointment">+ Programar cita</button></div><div class="toolbar"><input class="search" id="appointment-search" placeholder="Buscar por paciente o médico..." /><select class="filter" id="appointment-filter"><option value="Todas">Todos los estados</option><option>Pendiente</option><option>En consulta</option><option>Completada</option><option>Cancelada</option></select></div><article class="panel data-panel"><table class="appointment-table"><thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Médico</th><th>Motivo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="appointment-rows"></tbody></table></article>`, 'Citas');
  bindDashboard();
  const render = () => {
    const query = document.querySelector('#appointment-search').value.toLowerCase();
    const status = document.querySelector('#appointment-filter').value;
    const visible = appointments.filter((appointment) => (`${appointment.patient} ${appointment.doctor} ${appointment.reason}`).toLowerCase().includes(query) && (status === 'Todas' || appointment.status === status));
    document.querySelector('#appointment-rows').innerHTML = visible.map((appointment) => `<tr><td>${appointment.date}</td><td>${appointment.time}</td><td>${appointment.patient}</td><td>${appointment.doctor}</td><td>${appointment.reason}</td><td>${appointmentBadge(appointment.status)}</td><td><button class="table-action" data-appointment="${appointments.indexOf(appointment)}">Ver</button></td></tr>`).join('') || '<tr><td colspan="7">No se encontraron citas.</td></tr>';
    document.querySelectorAll('[data-appointment]').forEach((button) => button.addEventListener('click', () => appointmentDetailView(appointments[Number(button.dataset.appointment)])));
  };
  document.querySelector('#appointment-search').addEventListener('input', render);
  document.querySelector('#appointment-filter').addEventListener('change', render);
  document.querySelector('#new-appointment').addEventListener('click', newAppointmentView);
  render();
}

function appointmentDetailView(appointment) {
  const patient = patients.find((item) => item.name === appointment.patient);
  const doctor = doctors.find((item) => item.name === appointment.doctor);
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Detalle de la cita</h1><p>Consulta y modifica la información de la cita programada.</p></div><button class="secondary compact-button" id="back-appointments">← Volver a citas</button></div><section class="detail-grid"><article class="panel"><h3>Información de la cita</h3><dl class="detail-list"><div><dt>Fecha</dt><dd>${appointment.date}</dd></div><div><dt>Hora</dt><dd>${appointment.time}</dd></div><div><dt>Consultorio</dt><dd>${appointment.office}</dd></div><div><dt>Motivo</dt><dd>${appointment.reason}</dd></div><div><dt>Estado</dt><dd>${appointmentBadge(appointment.status)}</dd></div></dl><div class="form-actions"><button class="primary" id="edit-appointment" type="button">Modificar cita</button></div></article><article class="panel"><h3>Paciente y profesional</h3><dl class="detail-list"><div><dt>Paciente</dt><dd>${appointment.patient}</dd></div><div><dt>Documento</dt><dd>${patient?.document || 'No disponible'}</dd></div><div><dt>Teléfono</dt><dd>${patient?.phone || 'No disponible'}</dd></div><div><dt>Médico</dt><dd>${appointment.doctor}</dd></div><div><dt>Especialidad</dt><dd>${doctor?.specialty || 'No disponible'}</dd></div><div><dt>Correo médico</dt><dd>${doctor?.email || 'No disponible'}</dd></div></dl></article></section>`, 'Citas');
  bindDashboard();
  document.querySelector('#back-appointments').addEventListener('click', appointmentsView);
  document.querySelector('#edit-appointment').addEventListener('click', () => editAppointmentView(appointment));
}

function editAppointmentView(appointment) {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Modificar cita</h1><p>Actualiza el horario, consultorio, motivo o estado de la cita.</p></div></div><article class="panel"><form id="edit-appointment-form"><div class="form-layout"><div class="field"><label for="edit-appointment-patient">Paciente</label><select id="edit-appointment-patient" required>${patients.map((patient) => `<option ${patient.name === appointment.patient ? 'selected' : ''}>${patient.name}</option>`).join('')}</select></div><div class="field"><label for="edit-appointment-doctor">Médico</label><select id="edit-appointment-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option ${doctor.name === appointment.doctor ? 'selected' : ''}>${doctor.name}</option>`).join('')}</select></div><div class="field"><label for="edit-appointment-date">Fecha</label><input id="edit-appointment-date" class="date-field" type="date" value="${appointment.date}" required /></div><div class="field"><label for="edit-appointment-time">Hora</label><select id="edit-appointment-time" required><option ${appointment.time === '08:00' ? 'selected' : ''}>08:00</option><option ${appointment.time === '09:30' ? 'selected' : ''}>09:30</option><option ${appointment.time === '10:00' ? 'selected' : ''}>10:00</option><option ${appointment.time === '11:00' ? 'selected' : ''}>11:00</option><option ${appointment.time === '14:00' ? 'selected' : ''}>14:00</option><option ${appointment.time === '16:00' ? 'selected' : ''}>16:00</option></select></div><div class="field"><label for="edit-appointment-office">Consultorio</label><input id="edit-appointment-office" value="${appointment.office}" required /></div><div class="field"><label for="edit-appointment-status">Estado</label><select id="edit-appointment-status"><option ${appointment.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option><option ${appointment.status === 'En consulta' ? 'selected' : ''}>En consulta</option><option ${appointment.status === 'Completada' ? 'selected' : ''}>Completada</option><option ${appointment.status === 'Cancelada' ? 'selected' : ''}>Cancelada</option></select></div><div class="field full"><label for="edit-appointment-reason">Motivo de consulta</label><textarea id="edit-appointment-reason" rows="3" required>${appointment.reason}</textarea></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-edit-appointment">Cancelar</button><button class="primary" type="submit">Guardar cambios</button></div></form></article>`, 'Citas');
  bindDashboard();
  document.querySelector('#cancel-edit-appointment').addEventListener('click', () => appointmentDetailView(appointment));
  document.querySelector('#edit-appointment-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; } appointment.patient = document.querySelector('#edit-appointment-patient').value; appointment.doctor = document.querySelector('#edit-appointment-doctor').value; appointment.date = document.querySelector('#edit-appointment-date').value; appointment.time = document.querySelector('#edit-appointment-time').value; appointment.office = document.querySelector('#edit-appointment-office').value.trim(); appointment.status = document.querySelector('#edit-appointment-status').value; appointment.reason = document.querySelector('#edit-appointment-reason').value.trim(); showToast('Información de la cita actualizada.'); window.setTimeout(() => appointmentDetailView(appointment), 500); });
}

function newAppointmentView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Programar cita</h1><p>Selecciona el paciente, el médico y el horario disponible.</p></div></div><article class="panel"><form id="appointment-form"><div class="form-layout"><div class="field"><label for="appointment-patient">Paciente</label><select id="appointment-patient" required>${patients.map((patient) => `<option>${patient.name}</option>`).join('')}</select></div><div class="field"><label for="appointment-doctor">Médico</label><select id="appointment-doctor" required>${doctors.filter((doctor) => doctor.status === 'Activo').map((doctor) => `<option>${doctor.name}</option>`).join('')}</select></div><div class="field"><label for="appointment-date">Fecha</label><input class="date-field" id="appointment-date" type="date" value="2026-11-05" required /></div><div class="field"><label for="appointment-time">Hora</label><select id="appointment-time" required><option>08:00</option><option>09:30</option><option>10:00</option><option>11:00</option><option>14:00</option><option>16:00</option></select></div><div class="field full"><label for="appointment-reason">Motivo de consulta</label><input id="appointment-reason" required placeholder="Describe brevemente el motivo de la cita" /></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-appointment">Cancelar</button><button class="primary" type="submit">Confirmar cita</button></div></form></article>`, 'Citas');
  bindDashboard();
  document.querySelector('#cancel-appointment').addEventListener('click', appointmentsView);
  document.querySelector('#appointment-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa los campos obligatorios.'); return; } showToast('Cita programada correctamente.'); window.setTimeout(appointmentsView, 500); });
}

function patientsView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Pacientes</h1><p>Gestiona la información de todos los pacientes de tu clínica.</p></div><button class="primary compact-button" id="new-patient">+ Nuevo paciente</button></div><div class="toolbar"><input class="search" id="patient-search" placeholder="Buscar por nombre o documento..." /><select class="filter" id="status-filter"><option value="Todos">Todos los estados</option><option>Activo</option><option>En seguimiento</option></select></div><article class="panel data-panel"><table class="patient-table"><thead><tr><th>Paciente</th><th>Documento</th><th>Edad</th><th>Género</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="patient-rows"></tbody></table></article>`, 'Pacientes');
  bindDashboard();
  const render = () => {
    const query = document.querySelector('#patient-search').value.toLowerCase();
    const status = document.querySelector('#status-filter').value;
    const visible = patients.filter((patient) => (`${patient.name} ${patient.document}`).toLowerCase().includes(query) && (status === 'Todos' || patient.status === status));
    document.querySelector('#patient-rows').innerHTML = visible.map((patient) => `<tr><td>${patient.name}</td><td>${patient.document}</td><td>${patient.age} años</td><td>${patient.gender}</td><td>${patient.phone}</td><td><span class="badge">${patient.status}</span></td><td><button class="table-action" data-patient="${patient.document}">Ver</button></td></tr>`).join('') || '<tr><td colspan="7">No se encontraron pacientes.</td></tr>';
    document.querySelectorAll('[data-patient]').forEach((button) => button.addEventListener('click', () => patientDetailView(patients.find((patient) => patient.document === button.dataset.patient))));
  };
  document.querySelector('#patient-search').addEventListener('input', render);
  document.querySelector('#status-filter').addEventListener('change', render);
  document.querySelector('#new-patient').addEventListener('click', newPatientView);
  render();
}

function patientDetailView(patient) {
  const initials = patient.name.split(' ').map((part) => part[0]).slice(0, 2).join('');
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Detalle del paciente</h1><p>Consulta la información general y el estado del registro.</p></div><button class="secondary compact-button" id="back-patients">← Volver a pacientes</button></div><section class="detail-grid"><article class="panel"><div class="patient-summary"><span class="doctor-avatar">${initials}</span><span><strong>${patient.name}</strong><small>Paciente activo en Clínica Vida</small></span></div><dl class="detail-list"><div><dt>Nombre completo</dt><dd>${patient.name}</dd></div><div><dt>Documento</dt><dd>${patient.document}</dd></div><div><dt>Edad</dt><dd>${patient.age} años</dd></div><div><dt>Género</dt><dd>${patient.gender}</dd></div><div><dt>Estado</dt><dd><span class="badge">${patient.status}</span></dd></div></dl><div class="form-actions"><button class="primary" id="edit-patient" type="button">Modificar información</button></div></article><article class="panel"><h3>Información de contacto</h3><dl class="detail-list"><div><dt>Teléfono</dt><dd>${patient.phone}</dd></div><div><dt>Correo electrónico</dt><dd>${patient.email}</dd></div><div><dt>Última visita</dt><dd>04 de noviembre de 2026</dd></div><div><dt>Historia clínica</dt><dd><span class="badge">Disponible</span></dd></div></dl><div class="form-actions"><button class="secondary" id="view-patient-history" type="button">Ver historia clínica</button></div></article></section>`, 'Pacientes');
  bindDashboard();
  document.querySelector('#back-patients').addEventListener('click', patientsView);
  document.querySelector('#view-patient-history').addEventListener('click', historiesView);
  document.querySelector('#edit-patient').addEventListener('click', () => editPatientView(patient));
}

function editPatientView(patient) {
  const [firstName, ...lastNames] = patient.name.split(' ');
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Modificar paciente</h1><p>Actualiza la información general y de contacto.</p></div></div><article class="panel"><form id="edit-patient-form"><div class="form-layout"><div class="field"><label for="edit-first-name">Nombres</label><input id="edit-first-name" value="${firstName}" required /></div><div class="field"><label for="edit-last-name">Apellidos</label><input id="edit-last-name" value="${lastNames.join(' ')}" required /></div><div class="field"><label for="edit-document">Número de documento</label><input id="edit-document" value="${patient.document}" required /></div><div class="field"><label for="edit-age">Edad</label><input id="edit-age" type="number" min="0" value="${patient.age}" required /></div><div class="field"><label for="edit-phone">Teléfono</label><input id="edit-phone" value="${patient.phone}" required /></div><div class="field"><label for="edit-email">Correo electrónico</label><input id="edit-email" type="email" value="${patient.email}" required /></div><div class="field"><label for="edit-gender">Género</label><select id="edit-gender"><option ${patient.gender === 'Femenino' ? 'selected' : ''}>Femenino</option><option ${patient.gender === 'Masculino' ? 'selected' : ''}>Masculino</option><option ${patient.gender === 'Otro' ? 'selected' : ''}>Otro</option></select></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-edit">Cancelar</button><button class="primary" type="submit">Guardar cambios</button></div></form></article>`, 'Pacientes');
  bindDashboard();
  document.querySelector('#cancel-edit').addEventListener('click', () => patientDetailView(patient));
  document.querySelector('#edit-patient-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) { showToast('Completa correctamente los campos.'); return; }
    patient.name = `${document.querySelector('#edit-first-name').value.trim()} ${document.querySelector('#edit-last-name').value.trim()}`;
    patient.document = document.querySelector('#edit-document').value.trim();
    patient.age = Number(document.querySelector('#edit-age').value);
    patient.phone = document.querySelector('#edit-phone').value.trim();
    patient.email = document.querySelector('#edit-email').value.trim();
    patient.gender = document.querySelector('#edit-gender').value;
    showToast('Información del paciente actualizada.');
    window.setTimeout(() => patientDetailView(patient), 500);
  });
}

function newPatientView() {
  app.innerHTML = dashboardFrame(`<div class="page-heading"><div><h1>Registrar nuevo paciente</h1><p>Completa la información para crear su registro.</p></div></div><article class="panel"><form id="patient-form"><div class="form-layout"><div class="field"><label for="first-name">Nombres</label><input id="first-name" required placeholder="María Alejandra" /></div><div class="field"><label for="last-name">Apellidos</label><input id="last-name" required placeholder="Gómez Ruiz" /></div><div class="field"><label for="document">Número de documento</label><input id="document" required placeholder="12345678" /></div><div class="field"><label for="birth-date">Fecha de nacimiento</label><input id="birth-date" type="date" required /></div><div class="field"><label for="phone">Teléfono</label><input id="phone" required placeholder="310 234 5678" /></div><div class="field"><label for="gender">Género</label><select id="gender"><option>Femenino</option><option>Masculino</option><option>Otro</option></select></div><div class="field full"><label for="email">Correo electrónico</label><input id="email" type="email" required placeholder="paciente@email.com" /></div></div><div class="form-actions"><button class="secondary" type="button" id="cancel-patient">Cancelar</button><button class="primary" type="submit">Guardar paciente</button></div></form></article>`, 'Pacientes');
  bindDashboard();
  document.querySelector('#cancel-patient').addEventListener('click', patientsView);
  document.querySelector('#patient-form').addEventListener('submit', (event) => { event.preventDefault(); if (!event.currentTarget.checkValidity()) { showToast('Completa los campos obligatorios.'); return; } showToast('Paciente registrado correctamente.'); window.setTimeout(patientsView, 500); });
}

function dashboardView() {
  const config = roleConfig[currentRole];
  const stats = currentRole === 'Médico'
    ? `<article class="stat clickable" data-dashboard-target="appointments"><span>▣ Mis citas hoy</span><strong>8</strong><span>2 en consulta</span></article><article class="stat clickable" data-dashboard-target="patients"><span>♙ Mis pacientes</span><strong>24</strong><span>3 nuevos esta semana</span></article><article class="stat clickable" data-dashboard-target="histories"><span>▤ Historias pendientes</span><strong>6</strong><span>Por revisar</span></article><article class="stat clickable" data-dashboard-target="histories"><span>⚕ Consultas del mes</span><strong>42</strong><span>+8% este mes</span></article>`
    : currentRole === 'Recepción'
      ? `<article class="stat clickable" data-dashboard-target="appointments"><span>▣ Citas de hoy</span><strong>12</strong><span>2 en curso</span></article><article class="stat clickable" data-dashboard-target="patients"><span>♙ Pacientes activos</span><strong>48</strong><span>+5 esta semana</span></article><article class="stat clickable" data-dashboard-target="billing"><span>▥ Facturas pendientes</span><strong>7</strong><span>Por gestionar</span></article><article class="stat clickable" data-dashboard-target="appointments"><span>◷ Próxima cita</span><strong>16:00</strong><span>Rosa Cárdenas</span></article>`
      : `<article class="stat clickable" data-dashboard-target="appointments"><span>▣ Citas hoy</span><strong>12</strong><span>2 en curso</span></article><article class="stat clickable" data-dashboard-target="patients"><span>♙ Pacientes activos</span><strong>48</strong><span>+5 esta semana</span></article><article class="stat clickable" data-dashboard-target="histories"><span>▤ Historias clínicas</span><strong>36</strong><span>Actualizadas este mes</span></article><article class="stat clickable" data-dashboard-target="billing"><span>▥ Facturación hoy</span><strong>$2.850</strong><span>8 comprobantes</span></article>`;
  app.innerHTML = dashboardFrame(`<div class="welcome"><h1>Hola, ${config.name.split(' ')[0]}</h1><p>${currentRole === 'Médico' ? 'Aquí tienes el resumen de tu actividad médica.' : currentRole === 'Recepción' ? 'Gestiona las citas y la atención de los pacientes.' : 'Aquí tienes un resumen de tu clínica hoy.'}</p></div><section class="stats">${stats}</section><section class="dashboard-grid"><article class="panel clickable" data-dashboard-target="appointments"><h3>${currentRole === 'Médico' ? 'Mis citas de hoy' : 'Citas de hoy'}</h3><div class="table-row"><strong>Hora</strong><strong>Paciente</strong><strong>Motivo</strong><strong>Estado</strong></div><div class="table-row"><span>08:00</span><span>María Pérez</span><span>Control general</span><span class="badge">Completada</span></div><div class="table-row"><span>09:30</span><span>Juan Castro</span><span>Dolor de cabeza</span><span class="badge">En consulta</span></div><div class="table-row"><span>11:00</span><span>Lucía Ramírez</span><span>Control prenatal</span><span class="badge">Pendiente</span></div></article><article class="panel"><h3>Próximas citas</h3><div class="schedule"><div class="schedule-item"><strong>16:00</strong><span>Rosa Cárdenas<small>Control de presión arterial</small></span></div><div class="schedule-item"><strong>16:30</strong><span>Tomás Morales<small>Consulta de rutina</small></span></div><div class="schedule-item"><strong>17:00</strong><span>Ana Contreras<small>Evaluación de laboratorio</small></span></div></div></article></section>`, 'Inicio');
  bindDashboard();
  const destinations = { appointments: appointmentsView, patients: patientsView, histories: historiesView, billing: billingView };
  document.querySelectorAll('[data-dashboard-target]').forEach((card) => card.addEventListener('click', () => destinations[card.dataset.dashboardTarget]()));
}

window.addEventListener('hashchange', () => { if (location.hash === '#forgot') forgotView(); else loginView(); });
loginView();
