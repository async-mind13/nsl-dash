const tones = [['bg-emerald-50 text-emerald-700', ['Verified','Active','Active Applicant','Approved','Disbursed','Completed','Converted','Paid']], ['bg-red-50 text-red-700', ['Rejected','Cancelled','Not Interested','Suspended']], ['bg-sky-50 text-sky-700', ['New','Submitted','Scheduled','Contacted','Interested','In Progress']]]
export default function Badge({ status }) {
  const tone = tones.find(t => t[1].includes(status))?.[0] ?? 'bg-amber-50 text-amber-700'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tone}`}><i className="size-1.5 rounded-full bg-current" />{status}</span>
}
