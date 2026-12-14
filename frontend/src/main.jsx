import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { modules } from './modules.js';
import './style.css';

async function request(path, options) {
  const response = await fetch('/api/records/' + path, options);
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(problem.detail || 'A API não respondeu como esperado.');
  }
  return response.status === 204 ? undefined : response.json();
}

function App() {
  const [area, setArea] = useState('students');
  return <div className="shell">
    <aside>
      <div className="brand"><span aria-hidden="true">GA</span> Gym Axis</div>
      <nav aria-label="Módulos">
        {Object.entries(modules).map(([key, module]) =>
          <button type="button" key={key} aria-current={key === area ? 'page' : undefined}
            onClick={() => setArea(key)}>{module.label}</button>
        )}
      </nav>
    </aside>
    <Records key={area} area={area} />
  </div>;
}

function Records({ area }) {
  const { label, fields } = modules[area];
  const [rows, setRows] = useState([]);
  const [record, setRecord] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    request(area, { signal: controller.signal })
      .then(data => {
        setRows(data);
        setLoading(false);
      })
      .catch(problem => {
        if (controller.signal.aborted) return;
        setError(problem.message);
        setLoading(false);
      });
    return () => controller.abort();
  }, [area]);

  async function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError('');
    try {
      const saved = await request(record.id ? area + '/' + record.id : area, {
        method: record.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      setRows(previous => record.id
        ? previous.map(row => row.id === saved.id ? saved : row)
        : [saved, ...previous]);
      setRecord(null);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Excluir este registro?')) return;
    setSaving(true);
    setError('');
    try {
      await request(area + '/' + id, { method: 'DELETE' });
      setRows(previous => previous.filter(row => row.id !== id));
      setRecord(previous => previous?.id === id ? null : previous);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSaving(false);
    }
  }

  const visible = rows.filter(row => fields.some(([key]) =>
    row[key].toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR'))
  ));

  return <main>
    <header><div><h1>{label}</h1><p>{rows.length} {rows.length === 1 ? 'registro' : 'registros'}</p></div>
      <button className="primary" disabled={loading || saving} onClick={() => setRecord({})}>Novo registro</button>
    </header>
    {error && <p role="alert" className="error">{error}</p>}
    {record && <form className="panel" onSubmit={save} key={record.id || 'new'}>
      <h2>{record.id ? 'Editar registro' : 'Novo registro'}</h2>
      <div className="fields">{fields.map(([key, title, type = 'text']) =>
        <label key={key}>{title}
          {Array.isArray(type)
            ? <select name={key} defaultValue={record[key] || ''} required>
                <option value="" disabled>Selecione</option>
                {type.map(option => <option key={option}>{option}</option>)}
              </select>
            : <input name={key} type={type} defaultValue={record[key]} required maxLength={240}
                min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined} />}
        </label>
      )}</div>
      <div className="actions">
        <button className="primary" disabled={saving}>Salvar</button>
        <button type="button" disabled={saving} onClick={() => setRecord(null)}>Cancelar</button>
      </div>
    </form>}
    <section className="panel" aria-label={'Registros de ' + label}>
      <label className="search">Buscar <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      {loading ? <p role="status">Carregando…</p> : visible.length === 0 ? <p>Nenhum registro encontrado.</p> :
        <div className="table-scroll"><table>
          <thead><tr>{fields.map(([key, title]) => <th scope="col" key={key}>{title}</th>)}<th scope="col">Ações</th></tr></thead>
          <tbody>{visible.map(row => <tr key={row.id}>
            {fields.map(([key, , type]) => <td key={key}>{format(row[key], type)}</td>)}
            <td><div className="actions">
              <button disabled={saving} onClick={() => setRecord(row)}>Editar</button>
              <button disabled={saving} onClick={() => remove(row.id)}>Excluir</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>}
    </section>
  </main>;
}

function format(value, type) {
  if (type === 'date') return value.split('-').reverse().join('/');
  if (type === 'number') return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return value;
}

createRoot(document.getElementById('root')).render(<App />);
