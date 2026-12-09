import { useState, type FormEvent } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { date, fullName, label, money, send, type Rol, type Row } from './api';
import { Alert, Badge, DataForm, Heading, Load, Overlay, Panel, Table, useResource } from './ui';

type Invoice = Row & { idFactura: number; idPaciente: number; numero: string; fecha: string; estado: string };
type InvoiceDetail = { factura: Invoice; detalles: Row[]; pagos: Row[]; comprobantes: Row[] };
type Item = { key: number; concepto: string; cantidad: string; valorUnitario: string };

function InvoiceForm({ detail, patients, submit }: { detail?: InvoiceDetail; patients: Row[];
  submit: (body: unknown) => Promise<void> }) {
  const [items, setItems] = useState<Item[]>(detail?.detalles.map((line, key) => ({
    key, concepto: String(line.concepto), cantidad: String(line.cantidad), valorUnitario: String(line.valorUnitario),
  })) ?? [{ key: 0, concepto: '', cantidad: '1', valorUnitario: '' }]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tax, setTax] = useState(String(detail?.factura.impuestos ?? 0));
  const total = items.reduce((sum, item) => sum + Number(item.cantidad) * Number(item.valorUnitario), 0) + Number(tax);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(''); setBusy(true);
    try { await submit({ numero: String(data.get('numero')).trim(), idPaciente: Number(data.get('paciente')),
      impuestos: Number(tax), detalles: items.map(({ concepto, cantidad, valorUnitario }) => ({
        concepto: concepto.trim(), cantidad: Number(cantidad), valorUnitario: Number(valorUnitario),
      })) }); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  function change(key: number, prop: 'concepto' | 'cantidad' | 'valorUnitario', value: string) {
    setItems(previous => previous.map(row => row.key === key ? { ...row, [prop]: value } : row));
  }
  return <form className="stack" onSubmit={save}>
    <div className="form-grid"><label>Número de factura<input name="numero" maxLength={40} defaultValue={detail?.factura.numero} required /></label>
      <label>Paciente<select name="paciente" required defaultValue={detail?.factura.idPaciente ?? ''}>
        <option value="" disabled>Seleccionar</option>{patients.map(r => <option key={Number(r.idPaciente)} value={Number(r.idPaciente)}>{fullName(r)}</option>)}</select></label>
      <label>Impuestos (COP)<input type="number" value={tax} onChange={e => setTax(e.target.value)} step=".01" min="0" max="999999999999.99" required /></label></div>
    <fieldset className="invoice-items"><legend>Conceptos</legend>{items.map((line, i) => <div className="invoice-line" key={line.key}>
      <label>Concepto<input aria-label={'Concepto ' + (i + 1)} value={line.concepto} onChange={e => change(line.key, 'concepto', e.target.value)} required maxLength={200} /></label>
      <label>Cantidad<input aria-label={'Cantidad ' + (i + 1)} type="number" value={line.cantidad} onChange={e => change(line.key, 'cantidad', e.target.value)} min="1" max="1000000" required /></label>
      <label>Valor unitario<input aria-label={'Valor unitario ' + (i + 1)} type="number" value={line.valorUnitario} onChange={e => change(line.key, 'valorUnitario', e.target.value)} min="0" max="999999999999.99" step=".01" required /></label>
      <button className="icon-button danger" type="button" aria-label={'Quitar concepto ' + (i + 1)} disabled={items.length <= 1}
        onClick={() => setItems(previous => previous.filter(row => row.key !== line.key))}><Trash2 size={18} /></button></div>)}</fieldset>
    <div className="billing-total"><button type="button" className="button subtle" disabled={items.length >= 100} onClick={() =>
      setItems(previous => [...previous, { key: Math.max(...previous.map(x => x.key)) + 1, concepto: '', cantidad: '1', valorUnitario: '' }])}>
      <Plus size={16} /> Agregar concepto</button><strong>{money(total)}</strong></div>
    <Alert error={error} /><div className="actions"><button type="submit" className="button primary" disabled={busy}>Guardar borrador</button></div>
  </form>;
}

export function Billing({ role }: { role: Rol }) {
  const [mode, setMode] = useState('');
  const [id, setId] = useState<number>();
  const [proof, setProof] = useState<Row>();
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useResource<Invoice[]>('/facturas');
  const details = useResource<InvoiceDetail>(id ? '/facturas/' + id : null);
  const patients = useResource<Row[]>(mode === 'new' || mode === 'edit' ? '/pacientes' : null);
  function close() { setMode(''); setId(undefined); setProof(undefined); setError(''); }
  function view(id: number) { setId(id); setMode('view'); setNotice(''); }
  function updated(message: string) { setNotice(message); setMode('view'); list.refresh(); details.refresh(); }
  async function mutate(action: 'emitir' | 'anular') {
    setBusy(true); setError('');
    try { await send('/facturas/' + id + '/' + action); updated(action === 'emitir' ? 'Factura emitida.' : 'Factura anulada. Se conservó su historial.'); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <>
    <Heading title="Facturación" description="Emite facturas y registra los pagos recibidos por la clínica."
      action={<button className="button primary" onClick={() => { setMode('new'); setNotice(''); }}><Plus size={18} /> Nueva factura</button>} />
    {notice && <p className="success" role="status">{notice}</p>}
    <Panel title="Facturas"><Load value={list}>{rows => <Table headers={['Número', 'Paciente', 'Fecha', 'Total', 'Saldo', 'Estado', 'Acciones']}
      empty={!rows.length}>{rows.map(row => <tr key={row.idFactura}><td><strong>{row.numero}</strong></td><td>{row.paciente}</td>
        <td>{date(row.fecha)}</td><td>{money(row.total)}</td><td>{money(row.saldo)}</td><td><Badge value={row.estado} /></td>
        <td><button className="button subtle small" onClick={() => view(row.idFactura)}>Ver factura</button></td></tr>)}</Table>}</Load></Panel>
    {mode && <Overlay title={mode === 'new' ? 'Nueva factura' : mode === 'edit' ? 'Editar borrador' : 'Factura'} onClose={close}>
      {mode === 'new' && <Load value={patients}>{rows => <InvoiceForm patients={rows.filter(r => r.estado === 'ACTIVO')}
        submit={async body => { const saved = await send<InvoiceDetail>('/facturas', body); view(saved.factura.idFactura); updated('Borrador guardado.'); }} />}</Load>}
      {mode !== 'new' && <Load value={details}>{record => <>
        {mode === 'edit' && <Load value={patients}>{rows => <InvoiceForm detail={record} patients={rows.filter(r => r.estado === 'ACTIVO')}
          submit={async body => { await send('/facturas/' + id, body, 'PUT'); updated('Borrador actualizado.'); }} />}</Load>}
        {mode === 'view' && <div className="stack"><div className="invoice-heading"><div><h3>{record.factura.numero}</h3><p>{record.factura.paciente}</p></div>
          <Badge value={record.factura.estado} /></div>
          <Table headers={['Concepto','Cantidad','Valor unitario','Subtotal']} empty={!record.detalles.length}>{record.detalles.map(r =>
            <tr key={Number(r.idDetalle)}><td>{r.concepto}</td><td>{r.cantidad}</td><td>{money(r.valorUnitario)}</td><td>{money(r.subtotal)}</td></tr>)}</Table>
          <dl className="invoice-summary"><div><dt>Subtotal</dt><dd>{money(record.factura.subtotal)}</dd></div><div><dt>Impuestos</dt><dd>{money(record.factura.impuestos)}</dd></div>
            <div><dt>Total</dt><dd>{money(record.factura.total)}</dd></div><div><dt>Pagado</dt><dd>{money(record.factura.pagado)}</dd></div><div><dt>Saldo</dt><dd>{money(record.factura.saldo)}</dd></div></dl>
          <Alert error={error} />
          {record.factura.estado === 'BORRADOR' && <div className="actions"><button className="button subtle" onClick={() => setMode('edit')}>Editar</button>
            <button className="button primary" onClick={() => setMode('emitir')}>Emitir factura</button></div>}
          {record.factura.estado === 'EMITIDA' && <div className="actions">{role === 'ADMINISTRADOR' && <button className="button subtle danger" onClick={() => setMode('anular')}>Anular factura</button>}
            {Number(record.factura.saldo) > 0 && <button className="button primary" onClick={() => setMode('pay')}>Registrar pago</button>}</div>}
          <h3>Pagos registrados</h3><Table headers={['Fecha', 'Método', 'Valor']} empty={!record.pagos.length}>
            {record.pagos.map(r => <tr key={Number(r.idPago)}><td>{date(String(r.fecha))}</td><td>{label(r.metodoPago)}</td><td>{money(r.valor)}</td></tr>)}</Table>
          {record.comprobantes.length > 0 && <><h3>Comprobantes</h3><div className="row-actions">{record.comprobantes.map(r =>
            <button key={Number(r.idComprobante)} className="button subtle" onClick={() => { setProof(r); setMode('proof'); }}>Ver {r.numero}</button>)}</div></>}
        </div>}
        {mode === 'pay' && <><p className="muted">Saldo de la factura {record.factura.numero} · {money(record.factura.saldo)}</p>
          <DataForm fields={[{ key: 'valor', label: 'Valor recibido', required: true, type: 'number', step: '.01', min: '.01', max: Number(record.factura.saldo) },
            { key: 'metodoPago', label: 'Método externo', required: true, options: ['EFECTIVO', 'TRANSFERENCIA', 'CONSIGNACION', 'OTRO'].map(value => ({ value, text: label(value) })) }]}
            button="Registrar pago" onClose={() => setMode('view')} submit={async body => { await send('/facturas/' + id + '/pagos', body); updated('Pago registrado y comprobante generado.'); }} /></>}
        {(mode === 'emitir' || mode === 'anular') && <div className="stack">
          <p>{mode === 'emitir' ? 'Al emitir se fijan los valores y se genera el comprobante de la factura.' : 'La factura, los pagos y los comprobantes quedarán guardados en el historial.'}</p>
          <Alert error={error} /><div className="actions"><button className="button subtle" disabled={busy} onClick={() => setMode('view')}>Volver</button>
            <button className="button primary" disabled={busy} onClick={() => mutate(mode)}>Confirmar</button></div></div>}
        {mode === 'proof' && proof && <div className="stack"><article className="receipt"><h3>Clínica Vida</h3>
          <p>Comprobante {proof.numero} · {label(proof.tipo)}</p><p>Fecha {date(String(proof.fecha))}</p>
          <p>Factura {record.factura.numero}</p><p>Paciente {record.factura.paciente}</p><p>Estado actual {label(record.factura.estado)}</p>
          <strong>{money(proof.idPago ? record.pagos.find(r => r.idPago === proof.idPago)?.valor : record.factura.total)}</strong></article>
          <div className="actions"><button onClick={() => setMode('view')} className="button subtle">Volver</button>
            <button onClick={() => window.print()} className="button primary"><Printer size={18} /> Imprimir comprobante</button></div></div>}
      </>}</Load>}
    </Overlay>}
  </>;
}
