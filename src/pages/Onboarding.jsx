import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { clientSteps, employeeSteps } from './steps'
import { mask } from '../utils'
const rules = { mobile: /^[6-9]\d{9}$/, altMobile: /^[6-9]\d{9}$/, emergency: /^[6-9]\d{9}$/, email: /^\S+@\S+\.\S+$/, username: /^\S+@\S+\.\S+$/, pan: /^[A-Z]{5}\d{4}[A-Z]$/i, aadhaar: /^\d{12}$/, pin: /^\d{6}$/, ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/i, account: /^\d{9,18}$/ }
const secret = ['pan','aadhaar','account']
export default function Onboarding({ kind }) {
  const steps = kind === 'clients' ? clientSteps : employeeSteps
  const [i, setI] = useState(0), [v, setV] = useState({}), [err, setErr] = useState({})
  const { add } = useData(), go = useNavigate()
  const review = i === steps.length
  const set = (k, x) => { setV(o => ({ ...o, [k]: x })); setErr(o => ({ ...o, [k]: '' })) }
  const next = () => {
    const e = {}
    steps[i][1].forEach(([k, label, , optional]) => {
      if (!v[k]) { if (!optional) e[k] = `Add ${label}` }
      else if (rules[k] && !rules[k].test(v[k])) e[k] = `Check the format of ${label}`
    })
    setErr(e)
    if (!Object.keys(e).length) setI(i + 1)
  }
  const file = (k, f) => {
    if (!f) return set(k, '')
    if (!['application/pdf','image/jpeg','image/png'].includes(f.type) || f.size > 5e6) { set(k, ''); return setErr(o => ({ ...o, [k]: 'Choose a PDF, JPG or PNG under 5 MB' })) }
    set(k, f.name)
  }
  const submit = () => {
    if (!confirm('Submit this registration?')) return
    const safe = { ...v }
    secret.forEach(k => safe[k] && (safe[k] = mask(safe[k])))
    add(kind, { ...safe, assigned: 'Unassigned', status: kind === 'clients' ? 'Pending Verification' : 'Submitted' })
    go('/' + kind)
  }
  return <div className="max-w-3xl space-y-5">
    <h1 className="text-2xl font-semibold">{kind === 'clients' ? 'Client' : 'Employee'} onboarding</h1>
    <ol className="flex flex-wrap gap-2 text-sm">{[...steps.map(s => s[0]), 'Review'].map((s, n) => <li key={s} aria-current={n === i ? 'step' : undefined} className={`flex-1 border-t-4 pt-1 ${n <= i ? 'border-teal-600 font-medium' : 'border-slate-200'}`}>{n + 1}. {s}</li>)}</ol>
    <div className="card grid sm:grid-cols-2 gap-4">
      {review ? steps.flatMap(s => s[1]).map(([k, l]) => <div key={k} className="break-words"><p className="text-sm text-slate-500">{l}</p>{secret.includes(k) ? mask(v[k]) : v[k] || 'Not provided'}</div>)
        : steps[i][1].map(([k, l, type = 'text', optional]) => <label key={i + k} className="text-sm font-medium">{l}{optional ? ' (optional)' : ''}
          {Array.isArray(type) ? <select className="input" value={v[k] || ''} onChange={e => set(k, e.target.value)}><option value="">Select</option>{type.map(o => <option key={o}>{o}</option>)}</select>
            : type === 'file' ? <><input className="input" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => file(k, e.target.files[0])} />{v[k] && <span className="text-teal-700">Selected: {v[k]}</span>}</>
            : <input className="input" type={type} value={v[k] || ''} onChange={e => set(k, e.target.value)} />}
          {err[k] && <span role="alert" className="text-red-700">{err[k]}</span>}
        </label>)}
    </div>
    <div className="flex justify-between"><button className="btn-quiet" disabled={!i} onClick={() => setI(i - 1)}>Back</button><button className="btn" onClick={review ? submit : next}>{review ? 'Submit registration' : 'Continue'}</button></div>
  </div>
}
