import { useState } from 'react'
import { useStore } from '../context/store'
import Badge from '../components/Badge'
import { inr } from '../utils'
export default function Records({ name, config }) {
  const [rows, setRows] = useStore(name, config.seed)
  const [rate] = useStore('rate', 1)
  const [q, setQ] = useState(''), [filter, setFilter] = useState(''), [page, setPage] = useState(0)
  const [openId, setOpen] = useState(null), [draft, setDraft] = useState(null), [note, setNote] = useState('')
  const commission = name === 'Commission Management'
  const show = (k, v) => k === 'amount' ? inr(v) : v
  const found = rows.filter(r => (!filter || r.status === filter) && Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()))
  const pages = Math.max(1, Math.ceil(found.length / 8)), p = Math.min(page, pages - 1)
  const current = rows.find(r => r.id === openId)
  const update = (patch, entry) => setRows(all => all.map(r => r.id === openId ? { ...r, ...patch, history: [`${new Date().toLocaleString('en-IN')}: ${entry}`, ...r.history] } : r))
  const move = status => {
    if (['Rejected','On Hold','Cancelled','Not Interested'].includes(status) && !note.trim()) return alert('Write the reason in the note box first.')
    if (!confirm(`Change status to ${status}?`)) return
    update({ status }, `${status}${note ? ` (${note})` : ''}`); setNote('')
  }
  const save = e => {
    e.preventDefault()
    setRows(all => [{ ...draft, id: `NEW-${101 + all.length}`, status: config.start, history: ['Record created'] }, ...all]); setDraft(null)
  }
  return <>
    <div className="flex justify-between items-center"><h1 className="text-2xl font-semibold">{name}</h1><button className="btn" onClick={() => setDraft({})}>Add record</button></div>
    <div className="flex flex-wrap gap-2">{['', ...Object.keys(config.flow)].map(s => <button key={s} aria-pressed={filter === s} onClick={() => { setFilter(s); setPage(0) }} className={filter === s ? 'btn' : 'btn-quiet'}>{s || 'All'} ({rows.filter(r => !s || r.status === s).length})</button>)}</div>
    {draft && <form onSubmit={save} className="card grid sm:grid-cols-2 gap-3">{config.fields.map(([k, l, type = 'text']) => <label key={k}>{l}<input required className="input" type={type} min={type === 'number' ? 1 : undefined} pattern={type === 'tel' ? '[6-9][0-9]{9}' : undefined} value={draft[k] || ''} onChange={e => setDraft({ ...draft, [k]: e.target.value })} /></label>)}
      <div className="flex gap-2 sm:col-span-2"><button className="btn">Save record</button><button type="button" className="btn-quiet" onClick={() => setDraft(null)}>Cancel</button></div></form>}
    <input className="input max-w-xs" aria-label="Search" placeholder="Search records" value={q} onChange={e => { setQ(e.target.value); setPage(0) }} />
    <div className="card overflow-x-auto"><table className="w-full text-sm text-left whitespace-nowrap">
      <thead><tr><th className="p-2">ID</th>{config.fields.map(([k, l]) => <th key={k} className="p-2">{l}</th>)}{commission && <th>Commission</th>}<th className="p-2">Status</th><th /></tr></thead>
      <tbody>{found.slice(p * 8, p * 8 + 8).map(r => <tr key={r.id} className="border-t border-slate-100"><td className="p-2">{r.id}</td>{config.fields.map(([k]) => <td key={k} className="p-2">{show(k, r[k])}</td>)}{commission && <td>{inr(r.amount * rate / 100)}</td>}<td className="p-2"><Badge status={r.status} /></td><td><button className="text-teal-700 font-medium" onClick={() => { setOpen(r.id); setNote('') }}>View</button></td></tr>)}</tbody>
    </table>{!found.length && <p className="p-6 text-center">No records match. Clear the search or choose All.</p>}</div>
    <div className="flex gap-3 items-center"><button className="btn-quiet" disabled={!p} onClick={() => setPage(p - 1)}>Previous</button>Page {p + 1} of {pages}<button className="btn-quiet" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Next</button></div>
    {current && <aside className="fixed inset-y-0 right-0 w-full max-w-sm bg-white border-l border-slate-300 p-5 overflow-y-auto space-y-3">
      <button className="btn-quiet" onClick={() => setOpen(null)}>Close</button>
      <h2 className="text-lg font-semibold">{current.id}</h2><Badge status={current.status} />
      {config.fields.map(([k, l]) => <p key={k}><span className="text-slate-500">{l}: </span>{show(k, current[k])}</p>)}
      <textarea className="input" aria-label="Note" placeholder="Note or reason" value={note} onChange={e => setNote(e.target.value)} />
      <button className="btn-quiet" disabled={!note.trim()} onClick={() => { update({}, `Note: ${note}`); setNote('') }}>Add note</button>
      <div className="flex flex-wrap gap-2">{config.flow[current.status].map(s => <button key={s} className="btn-quiet" onClick={() => move(s)}>{s}</button>)}</div>
      <h3 className="font-semibold">Activity history</h3><ol className="border-l-2 border-teal-600 pl-3 text-sm space-y-2">{current.history.map((h, i) => <li key={i}>{h}</li>)}</ol>
    </aside>}
  </>
}
