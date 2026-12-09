import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CalendarDays, ClipboardList, DollarSign } from 'lucide-react';
import { date, label, money, request, roleName, send, time, type Row, type User } from './api';
import { Alert, Badge, DataForm, Download, Heading, Load, Panel, Table, useResource } from './ui';

const icons = [CalendarDays, Activity, ClipboardList, DollarSign];

export function Dashboard({ user }: { user: User }) {
  const source = useResource<{ fecha: string; indicadores: { etiqueta: string; valor: number }[]; agenda: Row[] }>('/panel');
  return <>
    <Heading title={'Hola, ' + user.nombre.split(' ')[0]} description={'Panel de ' + roleName[user.rol].toLowerCase()}
      action={source.data && <span className="today"><CalendarDays size={17} />{date(source.data.fecha)}</span>} />
    <Load value={source}>{panel => <>
      <div className="metrics">{panel.indicadores.map((metric, i) => {
        const Icon = icons[i % icons.length];
        return <article className="metric" key={metric.etiqueta}><span className="feature-icon"><Icon size={23} /></span>
          <div><p>{metric.etiqueta}</p><strong>{metric.valor}</strong></div></article>;
      })}</div>
      <Panel title="Agenda de hoy" action={<Link className="button subtle small" to="/citas">Ver agenda completa</Link>}>
        <Table headers={['Hora', 'Paciente', 'Médico', 'Estado']} empty={!panel.agenda.length} emptyText="No hay citas programadas para hoy.">
          {panel.agenda.map(row => <tr key={Number(row.idCita)}><td>{time(row.hora)} – {time(row.horaFin)}</td><td>{row.paciente}</td>
            <td>{row.medico}</td><td><Badge value={row.estado} /></td></tr>)}</Table>
      </Panel>
    </>}</Load>
  </>;
}

export function Reports() {
  const [range, setRange] = useState({ desde: '', hasta: '' });
  const query = new URLSearchParams();
  if (range.desde) query.set('desde', range.desde);
  if (range.hasta) query.set('hasta', range.hasta);
  const summary = useResource<Row>('/reportes/resumen?' + query);
  const history = useResource<Row[]>('/reportes');
  return <>
    <Heading title="Reportes" description="Consulta el resumen de atención y facturación por período." />
    <Panel title="Resumen operativo" action={<Download onDownload={async () => {
      const csv = await request<string>('/reportes/csv?' + query, { method: 'POST' }, 'text'); history.refresh(); return csv;
    }} />}>
      <form className="filters" onSubmit={e => { e.preventDefault(); const fields = new FormData(e.currentTarget);
        setRange({ desde: String(fields.get('desde')), hasta: String(fields.get('hasta')) }); }}>
        <label>Desde<input name="desde" type="date" /></label><label>Hasta<input name="hasta" type="date" /></label>
        <button type="submit" className="button subtle">Aplicar</button>
      </form>
      <Load value={summary}>{row => <div className="panel-content"><p className="muted">{date(String(row.desde))} a {date(String(row.hasta))}</p>
        <dl className="summary-grid">{['programadas','enAtencion','atendidas','canceladas','facturas','pagosRegistrados'].map(key =>
          <div key={key}><dt>{label(key.replace(/([A-Z])/g, ' $1'))}</dt><dd>{key === 'pagosRegistrados' ? money(row[key]) : row[key]}</dd></div>)}</dl></div>}</Load>
    </Panel>
    <Panel title="Exportaciones"><Load value={history}>{rows => <Table headers={['Tipo','Fecha','Formato']} empty={!rows.length}>
      {rows.map(r => <tr key={Number(r.idReporte)}><td>{r.tipo}</td><td>{date(String(r.fechaGeneracion))}</td><td>{r.formato}</td></tr>)}</Table>}</Load></Panel>
  </>;
}

export function Settings() {
  const source = useResource<Row[]>('/configuracion');
  const [notice, setNotice] = useState(false);
  return <><Heading title="Configuración" description="Actualiza los datos generales de la clínica." />
    {notice && <p className="success" role="status">Configuración guardada.</p>}
    <Panel title="Datos de la clínica"><div className="panel-content"><Load value={source}>{rows =>
      <DataForm fields={[{ key: 'nombreClinica', label: 'Nombre de la clínica', required: true, max: 120 },
        { key: 'telefonoClinica', label: 'Teléfono', type: 'tel', max: 30 }]}
        initial={{ nombreClinica: rows.find(r => r.clave === 'nombre_clinica')?.valor,
          telefonoClinica: rows.find(r => r.clave === 'telefono_clinica')?.valor }}
        submit={async body => { await send('/configuracion', { ...body, telefonoClinica: body.telefonoClinica ?? '' }, 'PUT'); setNotice(true); source.refresh(); }} />
    }</Load></div></Panel></>;
}

export function Notifications({ user }: { user: User }) {
  const admin = user.rol === 'ADMINISTRADOR';
  const notes = useResource<Row[]>('/notificaciones');
  const staff = useResource<Row[]>(admin ? '/usuarios' : null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<number>();
  const [sent, setSent] = useState(false);
  async function mark(id: number) {
    setError(''); setPending(id);
    try { await send('/notificaciones/' + id + '/leer'); notes.refresh(); }
    catch (e) { setError((e as Error).message); }
    finally { setPending(undefined); }
  }
  return <><Heading title="Notificaciones" description="Consulta los avisos de tu cuenta." /><Alert error={error} />
    <Panel title="Bandeja"><Load value={notes}>{rows => <Table headers={['Tipo','Aviso','Fecha','Estado','Acciones']} empty={!rows.length}>
      {rows.map(r => <tr key={Number(r.idNotificacion)}><td>{label(r.tipo)}</td><td>{r.mensaje}</td><td>{date(String(r.fechaEnvio))}</td>
        <td><Badge value={r.estado} /></td><td>{r.estado !== 'LEIDA' && <button className="button subtle small" disabled={pending === r.idNotificacion}
          onClick={() => mark(Number(r.idNotificacion))}>Marcar leída</button>}</td></tr>)}</Table>}</Load></Panel>
    {admin && <Panel title="Enviar aviso interno"><div className="panel-content">
      {sent && <p className="success" role="status">Aviso entregado a la bandeja del destinatario.</p>}
      <Load value={staff}>{rows => <DataForm fields={[
        { key: 'idUsuario', label: 'Destinatario', type: 'number', required: true,
          options: rows.filter(r => r.estado === 'ACTIVO').map(r => ({ value: Number(r.idUsuario), text: String(r.nombre) })) },
        { key: 'tipo', label: 'Tipo', required: true, max: 50, initial: 'GENERAL' },
        { key: 'mensaje', label: 'Mensaje', type: 'textarea', max: 255, required: true },
      ]} button="Enviar aviso" submit={async body => { await send('/notificaciones', body); setSent(true); notes.refresh(); }} />}</Load>
    </div></Panel>}
  </>;
}
