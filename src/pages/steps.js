// field: [key, label, type or options, optional]
export const clientSteps = [
  ['Personal', [['name', 'Full name'], ['mobile', 'Mobile number', 'tel'], ['altMobile', 'Alternate mobile', 'tel', 1], ['email', 'Email', 'email'], ['dob', 'Date of birth', 'date'], ['gender', 'Gender', ['Female', 'Male', 'Other']], ['pan', 'PAN number'], ['aadhaar', 'Aadhaar number', 'password'], ['marital', 'Marital status', ['Single', 'Married', 'Other']]]],
  ['Address', [['current', 'Current address'], ['permanent', 'Permanent address'], ['state', 'State'], ['city', 'City'], ['district', 'District'], ['pin', 'PIN code'], ['residence', 'Residence type', ['Owned', 'Rented', 'Family']], ['years', 'Years at address', 'number']]],
  ['Employment', [['empType', 'Employment type', ['Salaried', 'Self-employed']], ['company', 'Company or business'], ['occupation', 'Occupation'], ['monthly', 'Monthly income', 'number'], ['annual', 'Annual income', 'number'], ['experience', 'Work experience (years)', 'number'], ['office', 'Office address']]],
  ['Loan', [['loanType', 'Loan type', ['Personal', 'Home', 'Business', 'Vehicle']], ['amount', 'Required amount', 'number'], ['purpose', 'Purpose'], ['tenure', 'Tenure (months)', 'number'], ['existing', 'Existing loans', 'text', 1], ['emi', 'Monthly EMIs', 'number', 1]]],
  ['Documents', [['panDoc', 'PAN card', 'file'], ['aadhaarDoc', 'Aadhaar', 'file'], ['addressDoc', 'Address proof', 'file'], ['incomeDoc', 'Income proof', 'file'], ['bankDoc', 'Bank statement', 'file'], ['photo', 'Photograph', 'file'], ['otherDoc', 'Other document', 'file', 1]]],
]
const personal = clientSteps[0][1]
const f = (k, l, type, optional) => [k, l, type, optional]
const head = title => ['h_' + title, title, 'head']
export const addressKeys = ['pin', 'locality', 'district', 'state', 'house', 'building', 'street', 'landmark', 'city', 'country']
const addressLabels = ['PIN code', 'Area name', 'District', 'State', 'House/Flat number', 'Building/Society name', 'Street', 'Landmark', 'City', 'Country']
const address = (p, optional) => addressKeys.map((k, n) => f(`${p}_${k}`, addressLabels[n], k === 'locality' ? 'pinArea' : undefined, optional || k === 'landmark'))
export const educationFields = [
  f('level', 'Qualification level', ['Graduation', 'Post Graduation', 'Diploma', 'Other']),
  f('mode', 'Mode', ['Full Time', 'Part Time', 'Distance', 'Correspondence']),
  f('university', 'University name'),
  f('course', 'Course / Degree', ['B.Sc', 'B.Com', 'BA', 'BBA', 'BCA', 'B.Tech', 'M.Sc', 'M.Com', 'MBA', 'MCA', 'Other']),
  f('specialization', 'Specialization'), f('district', 'District'), f('state', 'State'),
  f('score', 'Percentage / CGPA'), f('division', 'Division', ['First', 'Second', 'Third', 'Distinction']),
  f('year', 'Passing year', 'number'), f('certificate', 'Marksheet / Certificate', 'file'),
]
// Sample data: replace with your own areas, cities and branches (later from the API).
const locations = {
  'Mumbai Region': { Mumbai: ['Andheri', 'Dadar', 'Borivali'], Thane: ['Thane', 'Kalyan'], 'Navi Mumbai': ['Vashi', 'Belapur'] },
  'Pune Region': { Pune: ['Pune Camp', 'Kothrud', 'Hadapsar'], 'Pimpri-Chinchwad': ['Pimpri', 'Wakad'] },
  'North Maharashtra': { Nashik: ['Nashik Road', 'College Road'] },
}
export const employeeSteps = [
  ['Personal', [f('name', 'Full name'), f('email', 'Personal email', 'email'), f('username', 'Official login email', 'email'), f('mobile', 'Mobile number', 'tel'), personal[5], personal[4],
  f('marital', 'Married', ['Yes', 'No']), f('father', "Father's name"), f('mother', "Mother's name"), f('spouse', 'Spouse name'),
  f('photo', 'Profile photograph', 'file'), head('Emergency contact'), f('emergencyName', 'Name'), f('emergency', 'Mobile number', 'tel'), f('relation', 'Relationship')]],
  ['Employment', [f('designation', 'Role', ['Field Employee', 'Field Manager', 'Verification Officer', 'HR Manager']), f('department', 'Department'),
  f('empType', 'Employment type', ['Full Time', 'Part Time', 'Contract', 'Temporary', 'Intern']), f('date', 'Joining date', 'date'), f('area', 'Assigned area', () => Object.keys(locations)), f('city', 'Assigned city', v => Object.keys(locations[v.area] || {})), f('branch', 'Branch', v => locations[v.area]?.[v.city] || []), f('manager', 'Reporting manager')]],
  ['Banking', [f('bank', 'Bank name'), f('holder', 'Account holder name'), f('account', 'Account number', 'password'), f('confirmAccount', 'Confirm account number', 'password'), f('ifsc', 'IFSC code'), f('cheque', 'Cancelled cheque', 'file')]],
  ['Identity', [f('panDoc', 'PAN card', 'file'), f('aadhaarDoc', 'Aadhaar card', 'file'), f('addressDoc', 'Address proof', 'file')]],
  ['Address', [head('Present address'), ...address('present'), head('Permanent address'), f('sameAddress', 'Same as present address', 'check', 1), ...address('permanent'), head('Visit address (optional)'), ...address('visit', 1)]],
  ['Education', [f('education', 'Qualifications', 'repeat')]],
]