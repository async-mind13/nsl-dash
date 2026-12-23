import { Link } from 'react-router-dom'
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Users, Briefcase, Clock, IndianRupee } from 'lucide-react'
import { useData } from '../context/DataContext'
const months = [['Jul',34],['Aug',41],['Sep',38],['Oct',52],['Nov',47],['Dec',58]].map(([m, v]) => ({ m, v }))
const colors = ['#0b1f3a','#0d9488','#38bdf8','#f59e0b','#a78bfa']
export default function Dashboard() {
  const { clients, employees, activity } = useData()
  const count = (list, s) => list.filter(x => x.status === s).length
  const cities = Object.entries(clients.reduce((a, c) => ({ ...a, [c.city || 'Other']: (a[c.city || 'Other'] || 0) + 1 }), {})).map(([name, value]) => ({ name, value }))
  const cards = [['Total clients', clients.length, Users, 'bg-sky-50 text-sky-700'], ['Active employees', count(employees, 'Active'), Briefcase, 'bg-emerald-50 text-emerald-700'], ['Pending approvals', count(employees, 'Submitted'), Clock, 'bg-amber-50 text-amber-700'], ['Requested value', '₹' + (clients.reduce((a, c) => a + +c.amount, 0) / 1e7).toFixed(2) + ' Cr', IndianRupee, 'bg-violet-50 text-violet-700']]
  return <>
    <section className="rounded-3xl bg-gradient-to-br from-navy via-[#123a5e] to-teal-700 p-6 md:p-8 text-white">
      <h1 className="!text-white text-2xl md:text-3xl font-bold">Operations overview</h1>
      <p className="text-teal-100">{count(clients, 'Pending Verification')} clients are waiting for verification.</p>
      <ol className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">{['Incomplete','Pending Verification','Verified','Active Applicant'].map(s => <li key={s} className="rounded-2xl bg-white/10 ring-1 ring-white/15 p-4"><b className="block text-3xl">{count(clients, s)}</b><span className="text-sm text-teal-50">{s}</span></li>)}</ol>
    </section>
    <dl className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{cards.map(([label, value, Icon, tone]) => <div key={label} className="card flex items-center gap-4"><span className={`rounded-2xl p-3 ${tone}`}><Icon /></span><div><dt className="text-sm text-slate-500">{label}</dt><dd className="text-2xl font-bold text-navy">{value}</dd></div></div>)}</dl>
    <div className="grid lg:grid-cols-3 gap-4">
      <section className="card lg:col-span-2"><h2 className="font-bold mb-4">Monthly registrations (sample history)</h2>
        <ResponsiveContainer height={250}><AreaChart data={months}><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d9488" stopOpacity={0.35} /><stop offset="1" stopColor="#0d9488" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#e2e8f0" /><XAxis dataKey="m" axisLine={false} tickLine={false} /><YAxis width={30} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="v" name="Clients" stroke="#0d9488" strokeWidth={3} fill="url(#fill)" /></AreaChart></ResponsiveContainer></section>
      <section className="card"><h2 className="font-bold">Clients by city</h2>
        <ResponsiveContainer height={200}><PieChart><Pie data={cities} dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={3}>{cities.map((c, i) => <Cell key={c.name} fill={colors[i % 5]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
        <ul className="grid grid-cols-2 gap-2 text-sm">{cities.map((c, i) => <li key={c.name} className="flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: colors[i % 5] }} />{c.name} ({c.value})</li>)}</ul></section>
    </div>
    <div className="grid lg:grid-cols-3 gap-4">
      <section className="card lg:col-span-2"><h2 className="font-bold mb-4">Recent activity</h2><ol className="ml-1 border-l-2 border-slate-100 space-y-4">{activity.map((a, i) => <li key={i} className="relative pl-5"><i className="absolute -left-[5px] top-2 size-2 rounded-full bg-teal-500" />{a}</li>)}</ol></section>
      <section className="card"><h2 className="font-bold mb-4">Quick actions</h2><div className="grid gap-2">{[['Add a client','/clients/new'],['Onboard an employee','/employees/new'],['Assign a lead','/m/Lead Management'],['Review documents','/m/Document Verification']].map(([l, to]) => <Link key={to} to={to} className="btn-quiet">{l} →</Link>)}</div></section>
    </div>
  </>
}
