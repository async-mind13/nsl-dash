export const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN')
export const mask = v => v ? '••••' + String(v).slice(-4) : ''
