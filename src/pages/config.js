const rows = (prefix, keys, list) => list.map((r, i) => ({ id: `${prefix}-${101 + i}`, history: ['Record created'], ...Object.fromEntries(keys.map((k, n) => [k, r[n]])) }))
// flow: status -> statuses it can move to
const leadStatuses = ['New','Contacted','Interested','Follow-up Required','Visit Scheduled','Documents Pending','Application Submitted','Converted','Not Interested']
export const modules = {
  'Loan Applications': { fields: [['client','Client'],['type','Loan type'],['amount','Amount (₹)','number'],['tenure','Tenure (months)','number']], start: 'Submitted',
    flow: { Submitted: ['Under Review','Rejected'], 'Under Review': ['Approved','Rejected'], Approved: ['Disbursed'], Disbursed: [], Rejected: [] },
    seed: rows('LA', ['client','type','amount','tenure','status'], [['Priya Nair','Home',2400000,180,'Under Review'],['Aarav Sharma','Personal',300000,36,'Submitted'],['Sneha Iyer','Vehicle',750000,60,'Disbursed'],['Kavita Joshi','Business',900000,48,'Approved']]) },
  'Lead Management': { fields: [['name','Customer name'],['mobile','Mobile','tel'],['source','Source'],['assigned','Assigned employee'],['followUp','Follow-up date','date']], start: 'New',
    flow: Object.fromEntries(leadStatuses.map(s => [s, leadStatuses.filter(x => x !== s)])),
    seed: rows('LD', ['name','mobile','source','assigned','followUp','status'], [['Rahul Verma','9811100001','Referral','Sanjay Kadam','2026-12-24','Interested'],['Meera Das','9811100002','Website','Pooja Desai','2026-12-26','New'],['Suresh Pillai','9811100003','Field visit','Sanjay Kadam','2026-12-23','Follow-up Required'],['Anita Roy','9811100004','Website','Pooja Desai','2026-12-28','Converted']]) },
  'Document Verification': { fields: [['client','Client'],['document','Document type']], start: 'Pending',
    flow: { Pending: ['Verified','Rejected'], Rejected: ['Pending'], Verified: [] },
    seed: rows('DOC', ['client','document','status'], [['Aarav Sharma','PAN card','Pending'],['Aarav Sharma','Bank statement','Pending'],['Priya Nair','Address proof','Verified'],['Rohan Patil','Salary slip','Rejected']]) },
  'Field Operations': { fields: [['employee','Employee'],['customer','Customer'],['area','Area'],['date','Visit date','date']], start: 'Scheduled',
    flow: { Scheduled: ['In Progress','Cancelled'], 'In Progress': ['Completed','Cancelled'], Completed: [], Cancelled: ['Scheduled'] },
    seed: rows('VS', ['employee','customer','area','date','status'], [['Sanjay Kadam','Rahul Verma','Andheri East','2026-12-23','In Progress'],['Pooja Desai','Meera Das','Camp','2026-12-24','Scheduled'],['Sanjay Kadam','Suresh Pillai','Andheri West','2026-12-21','Completed']]) },
  'Commission Management': { fields: [['employee','Employee'],['loan','Loan ID'],['amount','Disbursed amount (₹)','number']], start: 'Pending',
    flow: { Pending: ['Approved','On Hold'], 'On Hold': ['Pending'], Approved: ['Paid'], Paid: [] },
    seed: rows('CM', ['employee','loan','amount','status'], [['Sanjay Kadam','LA-103',750000,'Pending'],['Pooja Desai','LA-090',500000,'Paid'],['Sanjay Kadam','LA-087',1200000,'Approved']]) },
}
