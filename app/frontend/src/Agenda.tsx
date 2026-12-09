import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import { date, fullName, label, send, time, type Rol, type Row } from './api';
import { Alert, Badge, DataForm, Heading, Load, Overlay, Panel, Table, useResource, type Field } from './ui';

type Appointment = Row & { idCita: number; paciente: string; medico: string; fecha: string; estado: string; idPaciente: number };
const schedule: Field[] = [{ key: 'fecha', label: 'Fecha', type: 'date', required: true },
  { key: 'hora', label: 'Hora inicial', type: 'time', required: true }, { key: 'horaFin', label: 'Hora final', type: 'time', required: true }];
const reason: Field = { key: 'motivo', label: 'Motivo del cambio', type: 'textarea', max: 250, required: true };

export function Appointments({ role }: { role: Rol }) {
  const medical = role === 'MEDICO';
  const [day, setDay] = useState('');
  const [status, setStatus] = useState('');
  const [active, setActive] = useState<Appointment | null>(null);
  const [mode, setMode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const query = new URLSearchParams();
  if (day) query.set('fecha', day);
  if (status) query.set('estado', status);
  const data = useResource<Appointment[]>('/citas?' + query.toString());
  const doctors = useResource<Row[]>(!medical && (mode === 'new' || mode === 'move') ? '/medicos' : null);
  const patients = useResource<Row[]>(mode === 'new' ? '/pacientes' : null);
  const history = useResource<Row[]>(mode === 'history' && active ? '/citas/' + active.idCita + '/historial' : null);
  const id = active?.idCita;
  const close = () => { setMode(''); setActive(null); setError(''); };
  function open(next: string, row: Appointment | null = null) { setActive(row); setMode(next); setNotice(''); setError(''); }
  async function save(action: string, payload: Row | undefined, message: string) {
    await send(action, payload); close(); setNotice(message); data.refresh();
  }
  async function start() {
    setBusy(true);
    try { await save('/citas/' + id + '/iniciar-atencion', undefined, 'Atención iniciada.'); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  function scheduleForm(medicList: Row[], patientList: Row[]) {
    const chooseDoctor: Field = { key: 'idMedico', label: 'Médico', type: 'number', required: true,
      options: medicList.filter(d => d.estado === 'ACTIVO').map(d => ({ value: Number(d.idMedico), text: String(d.nombre) })) };
    const form: Field[] = mode === 'new' ? [
      { key: 'idPaciente', label: 'Paciente', type: 'number', required: true,
        options: patientList.filter(r => r.estado === 'ACTIVO').map(r => ({ value: Number(r.idPaciente), text: fullName(r) })) },
      chooseDoctor, ...schedule, { key: 'motivoConsulta', label: 'Motivo de consulta', type: 'textarea', max: 200, required: true },
    ] : [chooseDoctor, ...schedule, reason];
    return <DataForm fields={form} initial={active ? { ...active, hora: time(active.hora), horaFin: time(active.horaFin) } : undefined}
      onClose={close} submit={body => save(mode === 'new' ? '/citas' : '/citas/' + id + '/reprogramar', body,
        mode === 'new' ? 'Cita programada.' : 'Cita reprogramada. El cambio quedó en el historial.')} />;
  }

  const headings: Record<string, string> = { new: 'Programar cita', move: 'Reprogramar cita', cancel: 'Cancelar cita',
    history: 'Historial de la cita', start: 'Iniciar atención', complete: 'Registrar atención' };
  return <>
    <Heading title={medical ? 'Mis citas' : 'Citas'} description={medical ? 'Consulta tu agenda y registra la atención de tus pacientes.' : 'Programa, reprograma y consulta la agenda de la clínica.'}
      action={!medical && <button className="button primary" onClick={() => open('new')}><CalendarPlus size={18} /> Programar cita</button>} />
    {notice && <p className="success" role="status">{notice}</p>}
    <Panel title="Agenda">
      <div className="filters"><label>Fecha<input aria-label="Fecha de la agenda" type="date" value={day} onChange={e => setDay(e.target.value)} /></label>
        <label>Estado<select value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos los estados</option>
          {['PROGRAMADA','EN_ATENCION','ATENDIDA','CANCELADA'].map(state => <option key={state} value={state}>{label(state)}</option>)}</select></label>
      </div>
      <Load value={data}>{rows => <Table headers={['Fecha y hora', 'Paciente', 'Médico', 'Estado', 'Acciones']} empty={!rows.length}>
        {rows.map(row => <tr key={row.idCita}><td><strong>{date(row.fecha)}</strong><small>{time(row.hora)} – {time(row.horaFin)}</small></td>
          <td>{row.paciente}</td><td>{row.medico}</td><td><Badge value={row.estado} /></td><td><div className="row-actions">
          <button className="button subtle small" onClick={() => open('history', row)}>Historial</button>
          {row.estado === 'PROGRAMADA' && !medical && <><button className="button subtle small" onClick={() => open('move', row)}>Reprogramar</button>
            <button className="button subtle small danger" onClick={() => open('cancel', row)}>Cancelar</button></>}
          {row.estado === 'PROGRAMADA' && medical && <button className="button subtle small" onClick={() => open('start', row)}>Iniciar atención</button>}
          {row.estado === 'EN_ATENCION' && medical && <button className="button primary small" onClick={() => open('complete', row)}>Registrar atención</button>}
          {medical && row.estado !== 'CANCELADA' && <Link className="button subtle small" to={'/historias?paciente=' + row.idPaciente}>Historia clínica</Link>}
          </div></td></tr>)}</Table>}</Load>
    </Panel>
    {mode && <Overlay title={headings[mode]} onClose={close}>
      {active && <p className="muted">{active.paciente} · {date(active.fecha)} · {time(active.hora)}</p>}
      {mode === 'new' && <Load value={doctors}>{d => <Load value={patients}>{p => scheduleForm(d, p)}</Load>}</Load>}
      {mode === 'move' && <Load value={doctors}>{d => scheduleForm(d, [])}</Load>}
      {mode === 'cancel' && <DataForm fields={[reason]} button="Confirmar cancelación" onClose={close}
        submit={body => save('/citas/' + id + '/cancelar', body, 'Cita cancelada. El registro quedó en el historial.')} />}
      {mode === 'start' && <div className="stack"><p>La cita pasará a En atención.</p><Alert error={error} />
        <button className="button primary" disabled={busy} onClick={start}>Confirmar inicio</button></div>}
      {mode === 'complete' && <DataForm fields={[
        { key: 'diagnostico', label: 'Diagnóstico', required: true, max: 250 },
        { key: 'tratamiento', label: 'Tratamiento e indicaciones', type: 'textarea', max: 8000, required: true },
        { key: 'observaciones', label: 'Observaciones', type: 'textarea', max: 8000 },
        { key: 'resultado', label: 'Resultado', type: 'textarea', max: 8000 },
      ]} button="Guardar y finalizar" onClose={close} submit={body => save('/citas/' + id + '/atencion', body, 'Atención registrada en la historia clínica.')} />}
      {mode === 'history' && <><p>{active?.motivoConsulta}</p><Load value={history}>{rows =>
        <Table headers={['Operación', 'Horario anterior', 'Horario nuevo', 'Motivo']} empty={!rows.length}>
          {rows.map(row => <tr key={Number(row.idHistorial)}><td><strong>{label(row.operacion)}</strong><small>{String(row.fechaCambio).replace('T', ' ').slice(0, 16)}</small></td>
            <td>{row.fechaAnterior ? date(String(row.fechaAnterior)) + ' ' + time(row.horaAnterior) : '—'}</td>
            <td>{date(String(row.fechaNueva))} {time(row.horaNueva)}</td><td>{row.motivo ?? '—'}</td></tr>)}</Table>}</Load></>}
    </Overlay>}
  </>;
}

type ClinicalHistory = { idHistoria: number | null; idPaciente: number; paciente: string; fechaApertura: string | null; atenciones: Row[] };

export function Histories() {
  const [params, setParams] = useSearchParams();
  const id = params.get('paciente');
  const patients = useResource<Row[]>('/pacientes');
  const detail = useResource<ClinicalHistory>(id ? '/historias-clinicas/' + encodeURIComponent(id) : null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function create() {
    setError(''); setBusy(true);
    try { await send('/historias-clinicas/' + id); detail.refresh(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <><Heading title="Historias clínicas" description="Consulta las atenciones registradas de los pacientes de tu agenda." />
    <Panel><Load value={patients}>{rows => <div className="filters"><label>Paciente<select value={id ?? ''}
      onChange={e => { setError(''); setParams(e.target.value ? { paciente: e.target.value } : {}); }}>
      <option value="">Seleccionar paciente</option>
      {rows.map(row => <option key={Number(row.idPaciente)} value={Number(row.idPaciente)}>{fullName(row)} · {row.documento}</option>)}</select></label></div>}</Load>
    </Panel><Load value={detail}>{row => <Panel title={row.paciente}>
      <Alert error={error} />
      {!row.idHistoria ? <div className="panel-content"><p>No hay una historia abierta para este paciente.</p>
        <button className="button primary" onClick={create} disabled={busy}>Abrir historia clínica</button></div>
        : <div className="panel-content"><p className="muted">Historia #{row.idHistoria} · Abierta el {date(String(row.fechaApertura))}</p>
          {!row.atenciones.length && <p>Aún no se registran atenciones.</p>}
          {row.atenciones.map(visit => <details className="entry" key={Number(visit.idAtencion)}><summary>
            {date(String(visit.fechaAtencion))} · {visit.motivoConsulta}</summary>
            <dl><dt>Diagnóstico</dt><dd>{visit.diagnostico ?? '—'}</dd><dt>Tratamiento e indicaciones</dt><dd>{visit.tratamiento ?? '—'}</dd>
              <dt>Observaciones</dt><dd>{visit.observaciones ?? '—'}</dd><dt>Resultado</dt><dd>{visit.resultado ?? '—'}</dd></dl></details>)}</div>}
    </Panel>}</Load></>;
}
