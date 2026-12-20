import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { coupons } from '../data/coupons'
import { useCart } from '../context/CartContext'
import { couponIssue, findCoupon, inr, totals } from '../utils/calculations'
export default function Coupons() {
  const { state, dispatch } = useCart(), nav = useNavigate(), t = totals(state.items, '')
  const [code, setCode] = useState(''), [error, setError] = useState('')
  const apply = c => { dispatch({ type: 'COUPON', code: c.code }); nav('/bag') } // replaces any existing coupon
  const submit = e => {
    e.preventDefault()
    const c = findCoupon(code)
    if (!code.trim()) return setError('Enter a coupon code.')
    if (!c) return setError('This code is not valid. Check the spelling and try again.')
    const issue = couponIssue(c, t.subtotal)
    if (issue) return setError(issue + '.')
    apply(c)
  }
  const rows = coupons.map(c => ({ c, issue: couponIssue(c, t.subtotal) }))
  const Item = ({ c, issue }) => <div className={`bg-white border p-4 flex justify-between gap-3 items-center ${issue ? 'border-line opacity-70' : 'border-ink'}`}>
    <div><p className="font-black tracking-wide">{c.code}</p><p className="font-semibold text-sm">{c.title}</p><p className="text-sm text-zinc-500">{c.desc}</p>
      <p className="text-xs text-zinc-500 mt-1">Valid till {new Date(c.expiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
      {issue && <p className="err font-semibold">{issue}</p>}</div>
    {state.coupon === c.code && !issue ? <span className="text-sm font-bold text-emerald-700">Applied</span>
      : <button className="btn" disabled={!!issue} onClick={() => apply(c)}>Apply</button>}</div>
  return <div className="max-w-2xl mx-auto">
    <Link to="/bag" className="text-sm underline">Back to bag</Link>
    <h1 className="text-3xl font-black my-4">Coupons</h1>
    <p className="text-sm text-zinc-500 mb-4">Bag value: {inr(t.subtotal)}. Only one coupon can be applied at a time.</p>
    <form onSubmit={submit} className="mb-8"><label className="text-sm font-semibold" htmlFor="cc">Have a code?</label>
      <div className="flex gap-2 mt-1"><input id="cc" className="inp uppercase" value={code} onChange={e => { setCode(e.target.value); setError('') }} placeholder="Enter coupon code" /><button className="btn">Apply</button></div>
      {error && <p className="err" role="alert">{error}</p>}</form>
    <h2 className="font-extrabold mb-2">Available ({rows.filter(r => !r.issue).length})</h2>
    <div className="space-y-3 mb-8">{rows.filter(r => !r.issue).map(r => <Item key={r.c.code} {...r} />)}
      {!rows.some(r => !r.issue) && <p className="text-sm text-zinc-500">No coupons available for this bag yet.</p>}</div>
    <h2 className="font-extrabold mb-2">Unavailable ({rows.filter(r => r.issue).length})</h2>
    <div className="space-y-3">{rows.filter(r => r.issue).map(r => <Item key={r.c.code} {...r} />)}</div>
  </div>
}
