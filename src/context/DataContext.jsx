import { createContext, useContext, useState } from 'react'
const Ctx = createContext()
export const useData = () => useContext(Ctx)
const names = ['Aarav Sharma','Priya Nair','Rohan Patil','Sneha Iyer','Imran Shaikh','Kavita Joshi','Vikram Rao','Neha Gupta','Arjun Mehta','Farah Khan','Manoj Yadav','Divya Menon']
const pick = (a, i) => a[i % a.length]
const clients = names.map((name, i) => ({ id: `CL-${1012 - i}`, name, mobile: `98200 0${1000 + i}`, city: pick(['Mumbai','Pune','Thane','Nashik'], i), loanType: pick(['Personal','Home','Business','Vehicle'], i), amount: (i % 5 + 2) * 150000, assigned: pick(['Sanjay Kadam','Pooja Desai'], i), date: `2026-12-${String(22 - i).padStart(2, '0')}`, status: pick(['Pending Verification','Verified','Active Applicant','Incomplete','Rejected'], i) }))
const employees = ['Sanjay Kadam','Pooja Desai','Amit Pawar'].map((name, i) => ({ id: `EMP-${201 + i}`, name, mobile: `99300 0${2000 + i}`, designation: 'Field Executive', branch: pick(['Andheri','Pune Camp','Thane'], i), area: pick(['Andheri East','Camp','Naupada'], i), date: '2026-08-01', status: i === 2 ? 'Submitted' : 'Active' }))

export function DataProvider({ children }) {
  const [data, setData] = useState({ clients, employees, activity: ['Priya Nair was verified', 'Aarav Sharma uploaded a bank statement', 'Amit Pawar submitted onboarding'] })
  const [toast, setToast] = useState('')
  const notify = m => { setToast(m); setTimeout(() => setToast(''), 3000) }
  const log = (d, m) => [m, ...d.activity].slice(0, 6)
  const add = (kind, row) => {
    const id = kind === 'clients' ? `CL-${1001 + data.clients.length}` : `REQ-${301 + data.employees.length}`
    const rec = { ...row, id, date: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString(), createdBy: 'Admin' }
    setData(d => ({ ...d, [kind]: [rec, ...d[kind]], activity: log(d, `${row.name} was registered (${id})`) }))
    notify(`Registered ${row.name}. ID: ${id}`)
  }
  const setStatus = (kind, id, status) => {
    setData(d => {
      const row = d[kind].find(r => r.id === id)
      const newId = kind === 'employees' && id.startsWith('REQ') ? `EMP-${201 + d.employees.filter(e => e.id.startsWith('EMP')).length}` : id
      return { ...d, [kind]: d[kind].map(r => r.id === id ? { ...r, id: newId, status } : r), activity: log(d, `${row.name} is now ${status}`) }
    })
    notify(`Status changed to ${status}`)
  }
  return <Ctx.Provider value={{ ...data, add, setStatus }}>{children}
    {toast && <div role="status" className="fixed bottom-4 right-4 bg-navy text-white rounded-lg px-4 py-3">{toast}</div>}
  </Ctx.Provider>
}
