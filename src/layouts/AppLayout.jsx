import { useState, useEffect } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { LayoutDashboard, Users, UserPlus, Briefcase, IdCard, Landmark, Target, FileCheck2, MapPin, BarChart3, IndianRupee, Bell, Settings, ShieldCheck, Menu, Plus, Moon, Sun, Search } from 'lucide-react'
const m = name => '/m/' + name
const groups = [
  ['Overview', [['Dashboard','/',LayoutDashboard]]],
  ['People', [['Client Management','/clients',Users],['Client Onboarding','/clients/new',UserPlus],['Employee Management','/employees',Briefcase],['Employee Onboarding','/employees/new',IdCard]]],
  ['Operations', [['Loan Applications',m('Loan Applications'),Landmark],['Lead Management',m('Lead Management'),Target],['Document Verification',m('Document Verification'),FileCheck2],['Field Operations',m('Field Operations'),MapPin]]],
  ['Business', [['Reports & Analytics',m('Reports & Analytics'),BarChart3],['Commission Management',m('Commission Management'),IndianRupee]]],
  ['System', [['Notifications',m('Notifications'),Bell],['Settings',m('Settings'),Settings],['User & Role Management',m('User & Role Management'),ShieldCheck]]],
]
const initialDark = () => {
  try { const t = localStorage.getItem('theme'); if (t) return t === 'dark' } catch { /* storage blocked */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}
function GlobalSearch() {
  const [q, setQ] = useState('')
  const { clients, employees } = useData(), go = useNavigate()
  const term = q.trim().toLowerCase()
  const records = (list, type, path) => list.filter(r => [r.name, r.id, r.mobile, r.email].join(' ').toLowerCase().includes(term))
    .map(r => [`${r.name} (${r.id})`, type, `${path}?q=${encodeURIComponent(r.id)}`])
  const results = !term ? [] : [...records(employees, 'Employee', '/employees'), ...records(clients, 'Client', '/clients'),
    ...groups.flatMap(g => g[1]).filter(([l]) => l.toLowerCase().includes(term)).map(([l, to]) => [l, 'Page', to])].slice(0, 8)
  const open = to => { setQ(''); go(to) }
  return <form role="search" className="relative flex-1 min-w-0 max-w-md" onSubmit={e => { e.preventDefault(); if (results[0]) open(results[0][2]) }}>
    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
    <input type="search" aria-label="Search everything" placeholder="Search people or pages" className="input !mt-0 !pl-9" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Escape' && setQ('')} />
    {term && <ul className="card absolute inset-x-0 top-full mt-2 !p-2">
      {results.map(([label, type, to]) => <li key={to}><button type="button" className="flex w-full justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-500/10" onClick={() => open(to)}>{label}<span className="text-slate-500">{type}</span></button></li>)}
      {!results.length && <li className="px-3 py-2 text-sm">No matches. Try a name, ID or mobile number.</li>}
    </ul>}
  </form>
}
export default function AppLayout() {
  const [dark, setDark] = useState(initialDark)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  const toggleTheme = () => { setDark(!dark); try { localStorage.setItem('theme', dark ? 'light' : 'dark') } catch { /* storage blocked */ } }
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen lg:flex">
    {open && <div className="fixed inset-0 z-20 bg-navy/50 lg:hidden" onClick={() => setOpen(false)} />}
    <nav className={`${open ? '' : 'max-lg:hidden'} fixed lg:sticky top-0 z-30 h-screen w-64 shrink-0 overflow-y-auto bg-gradient-to-b from-navy to-[#102f52] px-3 py-5 text-slate-300`}>
      <p className="flex items-center gap-3 px-3 text-xl font-bold text-white"><span className="rounded-xl bg-teal-500 p-2"><Landmark size={20} /></span>Loandesk</p>
      {groups.map(([group, items]) => <div key={group} className="mt-5"><p className="px-3 mb-1 text-xs text-slate-500">{group}</p>
        {items.map(([label, to, Icon]) => <NavLink key={to} to={to} end onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-teal-500/20 text-white font-semibold' : 'hover:bg-white/5 hover:text-white'}`}><Icon size={18} />{label}</NavLink>)}</div>)}
    </nav>
    <div className="flex-1 min-w-0">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white/85 backdrop-blur px-5 py-3">
        <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(true)}><Menu /></button>
        <GlobalSearch />
        <button className="ml-auto rounded-xl p-2 hover:bg-slate-100" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
        <Link to={m('Notifications')} aria-label="Notifications" className="rounded-xl p-2 hover:bg-slate-100"><Bell size={20} /></Link>
        <Link to="/clients/new" className="btn max-md:!hidden"><Plus size={16} />Add client</Link>
        <span aria-label="Signed in as Admin" className="grid size-10 place-items-center rounded-full bg-teal-100 font-bold text-teal-800">A</span>
      </header>
      <main className="mx-auto max-w-7xl p-4 md:p-7 space-y-6"><Outlet /></main>
    </div>
  </div>
}