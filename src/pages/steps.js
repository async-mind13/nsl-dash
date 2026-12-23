// field: [key, label, type or options, optional]
export const clientSteps = [
  ['Personal', [['name','Full name'],['mobile','Mobile number','tel'],['altMobile','Alternate mobile','tel',1],['email','Email','email'],['dob','Date of birth','date'],['gender','Gender',['Female','Male','Other']],['pan','PAN number'],['aadhaar','Aadhaar number','password'],['marital','Marital status',['Single','Married','Other']]]],
  ['Address', [['current','Current address'],['permanent','Permanent address'],['state','State'],['city','City'],['district','District'],['pin','PIN code'],['residence','Residence type',['Owned','Rented','Family']],['years','Years at address','number']]],
  ['Employment', [['empType','Employment type',['Salaried','Self-employed']],['company','Company or business'],['occupation','Occupation'],['monthly','Monthly income','number'],['annual','Annual income','number'],['experience','Work experience (years)','number'],['office','Office address']]],
  ['Loan', [['loanType','Loan type',['Personal','Home','Business','Vehicle']],['amount','Required amount','number'],['purpose','Purpose'],['tenure','Tenure (months)','number'],['existing','Existing loans','text',1],['emi','Monthly EMIs','number',1]]],
  ['Documents', [['panDoc','PAN card','file'],['aadhaarDoc','Aadhaar','file'],['addressDoc','Address proof','file'],['incomeDoc','Income proof','file'],['bankDoc','Bank statement','file'],['photo','Photograph','file'],['otherDoc','Other document','file',1]]],
]
const personal = clientSteps[0][1]
export const employeeSteps = [
  ['Personal', [...personal.slice(0, 2), ...personal.slice(3, 6), ['emergency','Emergency contact','tel'], ['photo','Profile photograph','file']]],
  ['Identity', [personal[6], personal[7], ['panDoc','PAN document','file'], ['aadhaarDoc','Aadhaar document','file'], ['addressDoc','Address proof','file']]],
  ['Employment', [['designation','Designation'],['department','Department'],['empType','Employment type',['Full-time','Contract']],['date','Joining date','date'],['manager','Reporting manager'],['branch','Branch'],['city','Assigned city'],['area','Assigned area']]],
  ['Banking', [['holder','Account holder'],['bank','Bank name'],['account','Account number','password'],['ifsc','IFSC code'],['cheque','Cancelled cheque','file']]],
  ['Access', [['username','Login email','email'],['role','Role',['Field Employee','Field Manager','Verification Officer','HR Manager']]]],
]
