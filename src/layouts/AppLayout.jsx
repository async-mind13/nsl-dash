import { useState } from 'react'
import { NavLink, Link, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, UserPlus, Briefcase, IdCard, Landmark, Target, FileCheck2, MapPin, BarChart3, IndianRupee, Bell, Settings, ShieldCheck, Menu, Plus } from 'lucide-react'
const m = name => '/m/' + name
const groups = [
  ['Overview', [['Dashboard','/',LayoutDashboard]]],
  ['People', [['Client Management','/clients',Users],['Client Onboarding','/clients/new',UserPlus],['Employee Management','/employees',Briefcase],['Employee Onboarding','/employees/new',IdCard]]],
  ['Operations', [['Loan Applications',m('Loan Applications'),Landmark],['Lead Management',m('Lead Management'),Target],['Document Verification',m('Document Verification'),FileCheck2],['Field Operations',m('Field Operations'),MapPin]]],
  ['Business', [['Reports & Analytics',m('Reports & Analytics'),BarChart3],['Commission Management',m('Commission Management'),IndianRupee]]],
  ['System', [['Notifications',m('Notifications'),Bell],['Settings',m('Settings'),Settings],['User & Role Management',m('User & Role Management'),ShieldCheck]]],
]
export default function AppLayout() {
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
        <span className="text-sm text-slate-500 max-sm:hidden">{new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}</span>
        <Link to={m('Notifications')} aria-label="Notifications" className="ml-auto rounded-xl p-2 hover:bg-slate-100"><Bell size={20} /></Link>
        <Link to="/clients/new" className="btn"><Plus size={16} />Add client</Link>
        <span aria-label="Signed in as Admin" className="grid size-10 place-items-center rounded-full bg-teal-100 font-bold text-teal-800">A</span>
      </header>
      <main className="mx-auto max-w-7xl p-4 md:p-7 space-y-6"><Outlet /></main>
    </div>
  </div>
}
