import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useStore } from '../context/store'
import { modules } from './config'
import Records from './Records'

function Reports() {
  const [loans] = useStore('Loan Applications', modules['Loan Applications'].seed)
  const [leads] = useStore('Lead Management', modules['Lead Management'].seed)
  const group = (list, key) => Object.entries(list.reduce((a, r) => ({ ...a, [r[key]]: (a[r[key]] || 0) + 1 }), {})).map(([label, count]) => ({ label, count }))
  const reports = [['Loans by status', group(loans, 'status')], ['Leads by source', group(leads, 'source')], ['Leads by employee', group(leads, 'assigned')], ['Loans by type', group(loans, 'type')]]
  const download = (title, data) => {
    const cell = x => `"${String(x).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([['Label,Count', ...data.map(d => `${cell(d.label)},${d.count}`)].join('\n')], { type: 'text/csv' }))
    a.download = `${title}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }
  return <div className="grid lg:grid-cols-2 gap-4">{reports.map(([t, d]) => <section key={t} className="card"><div className="flex justify-between mb-3"><h2 className="font-semibold">{t}</h2><button className="text-teal-700" onClick={() => download(t, d)}>Download CSV</button></div>
    <ResponsiveContainer height={220}><BarChart data={d}><XAxis dataKey="label" /><YAxis width={30} allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#0d9488" /></BarChart></ResponsiveContainer></section>)}</div>
}
function Notifications() {
  const [items, setItems] = useStore('notes', [['Follow up with Suresh Pillai today'],['2 documents are waiting for verification'],['Amit Pawar is waiting for approval']].map(([text], id) => ({ id, text, read: false })))
  return <div className="card"><button className="btn-quiet mb-3" onClick={() => setItems(items.map(n => ({ ...n, read: true })))}>Mark all as read</button>
    {items.map(n => <button key={n.id} onClick={() => setItems(items.map(x => x.id === n.id ? { ...x, read: !x.read } : x))} className={`block w-full text-left border-t border-slate-100 py-3 ${n.read ? 'text-slate-400' : 'font-medium'}`}>{n.text}</button>)}</div>
}
function Settings() {
  const [rate, setRate] = useStore('rate', 1)
  const [org, setOrg] = useStore('org', { company: 'Loandesk Finance', email: 'ops@example.com', timeout: 30 })
  const [form, setForm] = useState({ ...org, rate }), [saved, setSaved] = useState(false)
  return <form className="card max-w-lg space-y-3" onSubmit={e => { e.preventDefault(); const { rate, ...rest } = form; setRate(+rate); setOrg(rest); setSaved(true) }}>
    {[['company','Company name','text'],['email','Support email','email'],['timeout','Session timeout (minutes)','number'],['rate','Commission rate (%)','number']].map(([k, l, type]) => <label key={k} className="block">{l}<input required className="input" type={type} min="0" step="any" value={form[k]} onChange={e => { setForm({ ...form, [k]: e.target.value }); setSaved(false) }} /></label>)}
    <button className="btn">Save settings</button>{saved && <span role="status" className="ml-3 text-teal-700">Settings saved</span>}</form>
}
const roles = ['Super Admin','Admin','HR Manager','Verification Officer','Field Manager','Field Employee']
const areas = ['Clients','Employees','Loans','Leads','Documents','Reports','Settings']
const defaults = { 'Super Admin': areas, Admin: areas.slice(0, 6), 'HR Manager': ['Employees'], 'Verification Officer': ['Clients','Documents'], 'Field Manager': ['Leads','Reports','Employees'], 'Field Employee': ['Leads','Clients'] }
function Roles() {
  const [perms, setPerms] = useStore('perms', defaults)
  const [users, setUsers] = useStore('users', [{ email: 'admin@example.com', role: 'Super Admin', active: true }, { email: 'hr@example.com', role: 'HR Manager', active: true }])
  const [email, setEmail] = useState(''), [role, setRole] = useState('Admin')
  return <>
    <section className="card space-y-3"><h2 className="font-semibold">Users</h2>
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (users.some(u => u.email === email)) return alert('A user with this email already exists.'); setUsers([...users, { email, role, active: true }]); setEmail('') }}>
        <input required type="email" aria-label="Email" placeholder="Email" className="input max-w-xs" value={email} onChange={e => setEmail(e.target.value)} />
        <select aria-label="Role" className="input max-w-xs" value={role} onChange={e => setRole(e.target.value)}>{roles.map(r => <option key={r}>{r}</option>)}</select><button className="btn">Add user</button></form>
      {users.map(u => <div key={u.email} className="flex justify-between gap-2 border-t border-slate-100 pt-2"><span>{u.email}, {u.role}</span>{u.role !== 'Super Admin' && <button className="text-teal-700" onClick={() => confirm('Change account access?') && setUsers(users.map(x => x === u ? { ...u, active: !u.active } : x))}>{u.active ? 'Deactivate' : 'Activate'}</button>}</div>)}</section>
    <section className="card overflow-x-auto"><h2 className="font-semibold mb-3">Permissions</h2><table className="w-full text-sm"><thead><tr><th />{areas.map(a => <th key={a} className="p-2">{a}</th>)}</tr></thead>
      <tbody>{roles.map(r => <tr key={r}><th className="text-left p-2">{r}</th>{areas.map(a => <td key={a} className="text-center"><input type="checkbox" aria-label={`${r}: ${a}`} disabled={r === 'Super Admin'} checked={perms[r].includes(a)} onChange={() => setPerms({ ...perms, [r]: perms[r].includes(a) ? perms[r].filter(x => x !== a) : [...perms[r], a] })} /></td>)}</tr>)}</tbody></table></section>
  </>
}
const pages = { 'Reports & Analytics': Reports, Notifications, Settings, 'User & Role Management': Roles }
export default function Modules() {
  const { name } = useParams()
  if (modules[name]) return <Records key={name} name={name} config={modules[name]} />
  const Page = pages[name]
  return Page ? <><h1 className="text-2xl font-semibold">{name}</h1><Page key={name} /></> : <p className="card">Page not found.</p>
}
