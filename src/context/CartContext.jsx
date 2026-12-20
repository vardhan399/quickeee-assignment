import { createContext, useContext, useEffect, useReducer } from 'react'
const KEY = 'kicklab-state'
const empty = { items: [], coupon: '', order: null }
const load = () => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return empty } }
function reducer(s, a) {
  switch (a.type) {
    case 'ADD': {
      const f = s.items.find(i => i.id === a.id && i.size === a.size)
      return { ...s, items: f ? s.items.map(i => i === f ? { ...i, qty: Math.min(i.qty + 1, 10) } : i) : [...s.items, { id: a.id, size: a.size, qty: 1 }] }
    }
    case 'QTY': return { ...s, items: s.items.map(i => i.id === a.id && i.size === a.size ? { ...i, qty: Math.max(1, Math.min(10, i.qty + a.d)) } : i) }
    case 'REMOVE': return { ...s, items: s.items.filter(i => !(i.id === a.id && i.size === a.size)) }
    case 'SIZE': { // change size; merge if the target size already exists
      const cur = s.items.find(i => i.id === a.id && i.size === a.size), other = s.items.find(i => i.id === a.id && i.size === a.to)
      if (!cur || a.to === a.size) return s
      if (other) return { ...s, items: s.items.filter(i => i !== cur).map(i => i === other ? { ...i, qty: Math.min(10, i.qty + cur.qty) } : i) }
      return { ...s, items: s.items.map(i => i === cur ? { ...i, size: a.to } : i) }
    }
    case 'COUPON': return { ...s, coupon: a.code }
    case 'PLACE_ORDER': return { ...s, order: a.order }
    case 'RESET': return empty
    default: return s
  }
}
const Ctx = createContext()
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {} }, [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}
export const useCart = () => useContext(Ctx)
