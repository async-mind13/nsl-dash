import { useState } from 'react'
const cache = {}
// Keeps module data while the app is open; resets on refresh.
export function useStore(key, initial) {
  const [value, setValue] = useState(() => cache[key] ?? initial)
  return [value, next => setValue(old => (cache[key] = typeof next === 'function' ? next(old) : next))]
}
