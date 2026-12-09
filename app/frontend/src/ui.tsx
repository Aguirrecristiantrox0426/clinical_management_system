import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ArrowDownToLine, LoaderCircle, Search, X } from 'lucide-react';
import { request, label, type Row } from './api';

export function useResource<T>(path: string | null) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(path));
  const [version, setVersion] = useState(0);
  useEffect(() => {
    setData(undefined);
    setError('');
    if (!path) { setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    request<T>(path, { signal: controller.signal })
      .then(setData).catch(e => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [path, version]);
  return { data, error, loading, refresh: () => setVersion(v => v + 1) };
}

export type Source<T> = ReturnType<typeof useResource<T>>;

export function Load<T>({ value, children }: { value: Source<T>; children: (data: T) => ReactNode }) {
  if (value.error) return <div className="feedback" role="alert"><AlertCircle size={18} /><span>{value.error}</span><button className="button subtle" onClick={value.refresh}>Reintentar</button></div>;
  if (value.loading) return <p className="empty" role="status"><LoaderCircle size={18} className="spin" /> Cargando…</p>;
  return value.data === undefined ? null : children(value.data);
}

export function Heading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

export function Panel({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return <section className="panel">{title && <header className="panel-heading"><h2>{title}</h2>{action}</header>}{children}</section>;
}

export function Alert({ error }: { error: string }) {
  return error ? <p className="feedback" role="alert"><AlertCircle size={18} /> {error}</p> : null;
}

export function Table({ headers, children, empty = false, emptyText = 'Aún no hay registros.' }:
    { headers: string[]; children: ReactNode; empty?: boolean; emptyText?: string }) {
  if (empty) return <p className="empty">{emptyText}</p>;
  return <div className="table-wrap"><table><thead><tr>{headers.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

export function Badge({ value }: { value: unknown }) {
  return <span className={'badge state-' + String(value).toLowerCase()}>{label(value)}</span>;
}

export function Filter({ onChange, placeholder }: { onChange: (value: string) => void; placeholder: string }) {
  const [text, setText] = useState('');
  return <form className="filter" onSubmit={e => { e.preventDefault(); onChange(text); }}>
    <Search size={17} aria-hidden /><input type="search" value={text} onChange={e => { setText(e.target.value); if (!e.target.value) onChange(''); }} placeholder={placeholder} aria-label={placeholder} />
    <button type="submit" className="button subtle">Buscar</button>
  </form>;
}

export function Overlay({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const [node, setNode] = useState<HTMLDialogElement | null>(null);
  useEffect(() => { if (node && !node.open) node.showModal(); }, [node]);
  return <dialog ref={setNode} onCancel={e => { e.preventDefault(); onClose(); }} aria-labelledby="dialog-title">
    <header className="panel-heading"><h2 id="dialog-title">{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar ventana"><X size={20} /></button></header>
    <div className="dialog-body">{children}</div>
  </dialog>;
}

export type Field = { key: string; label: string; type?: string; required?: boolean; options?: { value: string | number; text: string }[];
  initial?: string | number; min?: string | number; max?: number; step?: string; readOnly?: boolean };

export function Fields({ fields, row = {} }: { fields: Field[]; row?: Row }) {
  return <div className="form-grid">{fields.map(f => {
    const common = { name: f.key, id: f.key, required: f.required, defaultValue: String(row[f.key] ?? f.initial ?? '') };
    return <label className={f.type === 'textarea' ? 'span-two' : ''} key={f.key} htmlFor={f.key}>
      <span>{f.label}</span>
      {f.options ? <select {...common} disabled={f.readOnly}>{!f.required && <option value="">Seleccionar</option>}
        {f.required && !common.defaultValue && <option value="" disabled>Seleccionar</option>}
        {f.options.map(option => <option key={option.value} value={option.value}>{option.text}</option>)}</select>
        : f.type === 'textarea' ? <textarea {...common} rows={3} maxLength={f.max} required={f.required} />
          : <input {...common} type={f.type ?? 'text'} min={f.type === 'password' ? undefined : f.min} minLength={f.type === 'password' ? Number(f.min ?? 12) : undefined}
            maxLength={f.type === 'number' ? undefined : f.max} max={f.type === 'number' ? f.max : undefined} step={f.step} readOnly={f.readOnly}
            autoComplete={f.type === 'password' ? 'new-password' : undefined} />}
    </label>;
  })}</div>;
}

export function values(form: HTMLFormElement, fields: Field[]) {
  const data = new FormData(form);
  return Object.fromEntries(fields.map(f => {
    const item = String(data.get(f.key) ?? '');
    return [f.key, item === '' ? (f.required && f.type !== 'number' ? '' : null) : f.type === 'number' ? Number(item) : item];
  }));
}

export function DataForm({ fields, initial, submit, onClose, button = 'Guardar' }: {
  fields: Field[]; initial?: Row; submit: (data: Row) => Promise<unknown>; onClose?: () => void; button?: string;
}) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = values(event.currentTarget, fields);
    setError('');
    setPending(true);
    try { await submit(data); } catch (e) { setError((e as Error).message); }
    finally { setPending(false); }
  }
  return <form className="stack" onSubmit={handle}><Fields fields={fields} row={initial} /><Alert error={error} />
    <div className="actions">{onClose && <button className="button subtle" type="button" onClick={onClose}>Cerrar</button>}
      <button className="button primary" disabled={pending} type="submit">{pending ? 'Guardando…' : button}</button></div></form>;
}

export function Download({ onDownload }: { onDownload: () => Promise<string> }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  async function click() {
    setError('');
    setPending(true);
    try {
      const url = URL.createObjectURL(new Blob([await onDownload()], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'resumen-clinica.csv';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError((e as Error).message); }
    finally { setPending(false); }
  }
  return <><button className="button primary" onClick={click} disabled={pending}><ArrowDownToLine size={17} /> Descargar CSV</button><Alert error={error} /></>;
}
