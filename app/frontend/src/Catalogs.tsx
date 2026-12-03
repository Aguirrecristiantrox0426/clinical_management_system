import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { fullName, label, roleName, send, time, type Row, type Rol } from './api';
import { Badge, DataForm, Filter, Heading, Load, Overlay, Panel, Table, useResource, type Field } from './ui';

const states = ['ACTIVO', 'INACTIVO'].map(value => ({ value, text: label(value) }));
const roles = Object.entries(roleName).map(([value, text]) => ({ value, text }));
const days = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'].map(value => ({ value, text: label(value) }));
const stateField: Field = { key: 'estado', label: 'Estado', required: true, initial: 'ACTIVO', options: states };

type Column = { label: string; value: (r: Row) => ReactNode };
type Schema = {
  endpoint: string; key: string; title: string; newLabel: string; description: string; fields: Field[];
  columns: Column[]; write: boolean; search?: boolean; listQuery?: string; actions?: (row: Row) => ReactNode;
};
const col = (title: string, key: string): Column => ({ label: title, value: row => row[key] ?? '—' });
const status: Column = { label: 'Estado', value: row => <Badge value={row.estado} /> };

function Crud({ config }: { config: Schema }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Row | null>(null);
  const [saved, setSaved] = useState(false);
  const params = new URLSearchParams(config.listQuery);
  if (query) params.set('q', query);
  const data = useResource<Row[]>(config.endpoint + (params.size ? '?' + params.toString() : ''));
  const id = selected?.[config.key];
  return <>
    <Heading title={config.title} description={config.description} action={config.write &&
      <button className="button primary" onClick={() => { setSaved(false); setSelected({}); }}><Plus size={18} />{config.newLabel}</button>} />
    {saved && <p className="success" role="status">Registro guardado.</p>}
    <Panel>
      {config.search && <Filter onChange={setQuery} placeholder="Buscar por nombre o documento" />}
      <Load value={data}>{rows => <Table headers={[...config.columns.map(c => c.label), ...(config.write || config.actions ? ['Acciones'] : [])]}
        empty={!rows.length}>{rows.map(row => <tr key={String(row[config.key])}>{config.columns.map(c => <td key={c.label}>{c.value(row)}</td>)}
        {(config.write || config.actions) && <td><div className="row-actions">{config.actions?.(row)}
          {config.write && <button className="button subtle small" onClick={() => { setSaved(false); setSelected(row); }}>Editar</button>}
        </div></td>}</tr>)}</Table>}</Load>
    </Panel>
    {selected && <Overlay title={id ? 'Editar registro' : config.newLabel} onClose={() => setSelected(null)}>
      <DataForm fields={config.fields.map(f => {
        if (f.type === 'password') return { ...f, required: !id };
        if (id && config.key === 'idMedico' && f.key === 'idUsuario') return { ...f, readOnly: true };
        return f;
      })}
        initial={selected} onClose={() => setSelected(null)} submit={async payload => {
          if (config.key === 'idMedico' && id) payload.idUsuario = selected.idUsuario;
          await send(config.endpoint + (id ? '/' + id : ''), payload, id ? 'PUT' : 'POST');
          setSelected(null); setSaved(true); data.refresh();
        }} />
    </Overlay>}
  </>;
}

export function Patients({ role }: { role: Rol }) {
  return <Crud config={{ endpoint: '/pacientes', key: 'idPaciente', title: 'Pacientes', newLabel: 'Nuevo paciente',
    description: role === 'MEDICO' ? 'Pacientes asociados a tu agenda.' : 'Administra el registro y los datos de contacto.',
    write: role !== 'MEDICO', search: true, columns: [{ label: 'Paciente', value: fullName }, col('Documento', 'documento'), col('Teléfono', 'telefono'), col('Correo', 'correo'), status],
    actions: role === 'MEDICO' ? row => <Link className="button subtle small" to={'/historias?paciente=' + row.idPaciente}>Ver historia</Link> : undefined,
    fields: [{ key: 'nombres', label: 'Nombres', required: true, max: 80 }, { key: 'apellidos', label: 'Apellidos', required: true, max: 80 },
      { key: 'documento', label: 'Documento', required: true, max: 30 }, { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'date' },
      { key: 'sexo', label: 'Sexo', max: 20 }, { key: 'telefono', label: 'Teléfono', type: 'tel', max: 30 },
      { key: 'correo', label: 'Correo', type: 'email', max: 120 }, { key: 'direccion', label: 'Dirección', max: 150 }, stateField] }} />;
}

export function Users() {
  return <Crud config={{ endpoint: '/usuarios', key: 'idUsuario', title: 'Usuarios', newLabel: 'Nuevo usuario',
    description: 'Gestiona las cuentas y los permisos del personal.', write: true,
    columns: [col('Nombre', 'nombre'), col('Correo', 'correo'), { label: 'Rol', value: row => roleName[row.rol as Rol] }, status],
    fields: [{ key: 'nombre', label: 'Nombre', required: true, max: 120 }, { key: 'correo', label: 'Correo', required: true, type: 'email', max: 120 },
      { key: 'rol', label: 'Rol', options: roles, required: true }, stateField,
      { key: 'contrasena', label: 'Contraseña nueva (12 caracteres como mínimo)', type: 'password', min: 12, max: 72 }] }} />;
}

export function Specialties() {
  return <Crud config={{ endpoint: '/especialidades', key: 'idEspecialidad', title: 'Especialidades', newLabel: 'Nueva especialidad',
    description: 'Administra el catálogo de especialidades de la clínica.', write: true,
    columns: [col('Especialidad', 'nombre'), col('Descripción', 'descripcion'), status],
    fields: [{ key: 'nombre', label: 'Nombre', required: true, max: 100 }, { key: 'descripcion', label: 'Descripción', type: 'textarea', max: 200 }, stateField] }} />;
}

export function Doctors({ role }: { role: Rol }) {
  const admin = role === 'ADMINISTRADOR';
  const users = useResource<Row[]>(admin ? '/usuarios' : null);
  const specialties = useResource<Row[]>(admin ? '/especialidades' : null);
  const options = (users.data ?? []).filter(u => u.rol === 'MEDICO').map(u => ({ value: Number(u.idUsuario), text: String(u.nombre) }));
  const fields: Field[] = [
    { key: 'idUsuario', label: 'Cuenta del médico', options, type: 'number', required: true },
    { key: 'idEspecialidad', label: 'Especialidad principal', options: (specialties.data ?? []).map(s => ({ value: Number(s.idEspecialidad), text: String(s.nombre) })), type: 'number', required: true },
    { key: 'documento', label: 'Documento', required: true, max: 30 }, { key: 'numeroRegistro', label: 'Registro profesional', required: true, max: 50 },
    { key: 'telefono', label: 'Teléfono', type: 'tel', max: 30 }, stateField,
  ];
  const content = <Crud config={{ endpoint: '/medicos', key: 'idMedico', title: 'Médicos', newLabel: 'Nuevo médico',
    description: 'Consulta el equipo médico, sus especialidades y su disponibilidad.', write: admin, search: true, fields,
    columns: [col('Médico', 'nombre'), col('Especialidad', 'especialidad'), col('Registro profesional', 'numeroRegistro'), status],
    actions: row => <Link className="button subtle small" to={'/disponibilidad?medico=' + row.idMedico}>Disponibilidad</Link> }} />;
  return admin ? <Load value={users}>{() => <Load value={specialties}>{() => content}</Load>}</Load> : content;
}

export function Availability({ role, selected }: { role: Rol; selected: string | null }) {
  const doctors = useResource<Row[]>('/medicos');
  return <Load value={doctors}>{rows => <Crud config={{
    endpoint: '/disponibilidades', listQuery: selected ? 'medico=' + encodeURIComponent(selected) : undefined,
    key: 'idDisponibilidad', title: 'Disponibilidad', newLabel: 'Nueva franja',
    description: 'Franjas semanales de atención por médico.', write: role === 'ADMINISTRADOR',
    columns: [{ label: 'Médico', value: row => rows.find(r => r.idMedico === row.idMedico)?.nombre ?? '—' },
      { label: 'Día', value: row => label(row.diaSemana) }, { label: 'Inicio', value: row => time(row.horaInicio) },
      { label: 'Fin', value: row => time(row.horaFin) }, status],
    fields: [{ key: 'idMedico', label: 'Médico', required: true, type: 'number', initial: selected ?? undefined,
      options: rows.map(row => ({ value: Number(row.idMedico), text: String(row.nombre) })) },
      { key: 'diaSemana', label: 'Día', required: true, options: days },
      { key: 'horaInicio', label: 'Hora inicial', type: 'time', required: true },
      { key: 'horaFin', label: 'Hora final', type: 'time', required: true }, stateField] }} />}</Load>;
}
