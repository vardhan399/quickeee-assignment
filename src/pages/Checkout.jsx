import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { COD_LIMIT, inr, totals } from '../utils/calculations'
import Img from '../components/Img'
import Summary from '../components/Summary'
const DEFAULT_ADDR = { name: 'Aarav Sharma', phone: '9876543210', line: '12, MG Road, Indiranagar', city: 'Bengaluru', pin: '560038' }
const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank']
const cardType = n => /^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^(60|65|81|82|508)/.test(n) ? 'RuPay' : ''
function addrErrors(a) {
  const e = {}
  if (a.name.trim().length < 2) e.name = 'Enter the full name'
  if (!/^[6-9]\d{9}$/.test(a.phone)) e.phone = 'Enter a valid 10-digit mobile number'
  if (a.line.trim().length < 5) e.line = 'Enter the street address'
  if (a.city.trim().length < 2) e.city = 'Enter the city'
  if (!/^\d{6}$/.test(a.pin)) e.pin = 'Enter a 6-digit PIN code'
  return e
}
function cardErrors(c) {
  const e = {}, num = c.num.replace(/\s/g, '')
  if (!/^\d{16}$/.test(num) || !cardType(num)) e.num = 'Enter a valid Visa, Mastercard or RuPay number'
  const m = c.exp.match(/^(\d{2})\/(\d{2})$/), now = new Date()
  if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 0, 23, 59) < now) e.exp = 'Enter a valid future expiry (MM/YY)'
  if (!/^\d{3}$/.test(c.cvv)) e.cvv = 'CVV is 3 digits'
  if (c.name.trim().length < 2) e.name = 'Enter the name on card'
  return e
}
const Field = ({ label, error, children }) => <label className="block text-sm font-semibold">{label}{children}{error && <span className="err block font-normal">{error}</span>}</label>
export default function Checkout() {
  const { state, dispatch } = useCart(), nav = useNavigate(), t = totals(state.items, state.coupon)
  const [addr, setAddr] = useState(() => { try { return JSON.parse(localStorage.getItem('kicklab-addr')) || DEFAULT_ADDR } catch { return DEFAULT_ADDR } })
  const [draft, setDraft] = useState(null), [touched, setTouched] = useState(false)
  const [method, setMethod] = useState('upi'), [upiApp, setUpiApp] = useState(''), [upiId, setUpiId] = useState('')
  const [card, setCard] = useState({ num: '', exp: '', cvv: '', name: '' }), [bank, setBank] = useState('')
  const [paying, setPaying] = useState(false), lock = useRef(false)
  const codOk = t.payable < COD_LIMIT
  useEffect(() => { if (method === 'cod' && !codOk) setMethod('upi') }, [codOk, method])
  if (!state.items.length) return <Navigate to="/bag" replace />
  const cErr = cardErrors(card)
  const valid = { upi: !!upiApp || /^[\w.-]{2,}@[a-z]{2,}$/i.test(upiId), card: !Object.keys(cErr).length, net: !!bank, cod: codOk }[method] && !draft
  const saveAddr = () => { setTouched(true); if (Object.keys(addrErrors(draft)).length) return; setAddr(draft); localStorage.setItem('kicklab-addr', JSON.stringify(draft)); setDraft(null); setTouched(false) }
  const pay = () => {
    if (lock.current || !valid) return
    lock.current = true; setPaying(true) // ref blocks double submits instantly
    setTimeout(() => {
      const label = { upi: upiApp ? `UPI (${upiApp})` : 'UPI', card: `${cardType(card.num.replace(/\s/g, ''))} card ending ${card.num.slice(-4)}`, net: `Net Banking (${bank})`, cod: 'Cash on Delivery' }[method]
      const d = new Date(); d.setDate(d.getDate() + 5)
      dispatch({ type: 'PLACE_ORDER', order: { id: 'KL' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(), amount: t.payable, method: label,
        placedAt: new Date().toISOString(), eta: d.toISOString(), address: addr,
        lines: t.lines.map(l => ({ name: `${l.product.brand} ${l.product.name}`, image: l.product.image, size: l.size, qty: l.qty, price: l.product.price })) } })
      nav('/success', { replace: true })
    }, 1800)
  }
  const ae = draft ? addrErrors(draft) : {}, set = k => e => setDraft({ ...draft, [k]: e.target.value })
  const tabs = [['upi', 'UPI'], ['card', 'Card'], ['net', 'Net Banking'], ['cod', 'Cash on Delivery']]
  return <div className="grid lg:grid-cols-[1fr_380px] gap-8 pb-24 lg:pb-0">
    <div className="space-y-6">
      <section className="bg-white border border-line p-5"><div className="flex justify-between items-start"><h2 className="font-extrabold text-lg">Delivery address</h2>
        {!draft && <div className="flex gap-2"><button className="btn-o" onClick={() => setDraft({ ...addr })}>Edit</button><button className="btn-o" onClick={() => setDraft({ name: '', phone: '', line: '', city: '', pin: '' })}>Add new</button></div>}</div>
        {!draft ? <p className="mt-2 text-sm leading-6"><b>{addr.name}</b> · {addr.phone}<br />{addr.line}, {addr.city} {addr.pin}</p>
          : <div className="grid sm:grid-cols-2 gap-3 mt-3">
            <Field label="Full name" error={touched && ae.name}><input className="inp" value={draft.name} onChange={set('name')} /></Field>
            <Field label="Mobile number" error={touched && ae.phone}><input className="inp" inputMode="numeric" maxLength={10} value={draft.phone} onChange={set('phone')} /></Field>
            <div className="sm:col-span-2"><Field label="Address" error={touched && ae.line}><input className="inp" value={draft.line} onChange={set('line')} /></Field></div>
            <Field label="City" error={touched && ae.city}><input className="inp" value={draft.city} onChange={set('city')} /></Field>
            <Field label="PIN code" error={touched && ae.pin}><input className="inp" inputMode="numeric" maxLength={6} value={draft.pin} onChange={set('pin')} /></Field>
            <div className="flex gap-2 sm:col-span-2"><button className="btn" onClick={saveAddr}>Save address</button><button className="btn-o" onClick={() => { setDraft(null); setTouched(false) }}>Cancel</button></div></div>}
      </section>
      <section className="bg-white border border-line p-5"><h2 className="font-extrabold text-lg mb-3">Payment method</h2>
        <div role="tablist" className="flex flex-wrap gap-2 mb-4">{tabs.map(([k, l]) => { const off = k === 'cod' && !codOk
          return <button key={k} role="tab" aria-selected={method === k} disabled={off} onClick={() => setMethod(k)} title={off ? `COD is available below ${inr(COD_LIMIT)}` : ''}
            className={`px-4 py-2 text-sm font-semibold border ${method === k ? 'bg-ink text-white border-ink' : 'border-line'} disabled:opacity-40 disabled:cursor-not-allowed`}>{l}</button> })}</div>
        {!codOk && <p className="text-xs text-zinc-500 mb-3">Cash on Delivery is only available for orders below {inr(COD_LIMIT)}.</p>}
        {method === 'upi' && <div className="space-y-3"><div className="flex gap-2 flex-wrap">{['Google Pay', 'PhonePe', 'Paytm'].map(a => <button key={a} aria-pressed={upiApp === a} onClick={() => { setUpiApp(upiApp === a ? '' : a); setUpiId('') }}
          className={`px-4 py-2 border text-sm font-semibold ${upiApp === a ? 'border-cobalt bg-blue-50' : 'border-line'}`}>{a}</button>)}</div>
          <Field label="Or enter UPI ID" error={upiId && !valid && 'Enter a valid UPI ID, e.g. name@okbank'}><input className="inp" placeholder="name@okbank" value={upiId} onChange={e => { setUpiId(e.target.value); setUpiApp('') }} /></Field></div>}
        {method === 'card' && <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2"><Field label={`Card number ${cardType(card.num.replace(/\s/g, '')) ? '· ' + cardType(card.num.replace(/\s/g, '')) : ''}`} error={card.num && cErr.num}>
            <input className="inp" inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={card.num} onChange={e => setCard({ ...card, num: e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim() })} /></Field></div>
          <Field label="Expiry" error={card.exp && cErr.exp}><input className="inp" autoComplete="off" placeholder="MM/YY" value={card.exp} onChange={e => { let v = e.target.value.replace(/[^\d]/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); setCard({ ...card, exp: v }) }} /></Field>
          <Field label="CVV" error={card.cvv && cErr.cvv}><input className="inp" type="password" autoComplete="off" inputMode="numeric" value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></Field>
          <div className="sm:col-span-2"><Field label="Cardholder name" error={card.name && cErr.name}><input className="inp" autoComplete="off" value={card.name} onChange={e => setCard({ ...card, name: e.target.value })} /></Field></div>
          <p className="text-xs text-zinc-500 sm:col-span-2">Demo only: card details stay in this form and are never stored or sent.</p></div>}
        {method === 'net' && <div className="space-y-3"><div className="flex flex-wrap gap-2">{BANKS.slice(0, 4).map(b => <button key={b} aria-pressed={bank === b} onClick={() => setBank(b)} className={`px-3 py-2 border text-sm ${bank === b ? 'border-cobalt bg-blue-50 font-semibold' : 'border-line'}`}>{b}</button>)}</div>
          <Field label="All banks"><select className="inp" value={bank} onChange={e => setBank(e.target.value)}><option value="">Select your bank</option>{BANKS.map(b => <option key={b}>{b}</option>)}</select></Field></div>}
        {method === 'cod' && <p className="text-sm">Pay {inr(t.payable)} in cash when your order arrives.</p>}
      </section>
    </div>
    <aside className="space-y-3 lg:sticky lg:top-24 h-fit">
      <div className="bg-white border border-line p-4 space-y-2">{t.lines.map(l => <div key={l.id + l.size} className="flex gap-3 items-center text-sm"><Img src={l.product.image} alt="" className="w-12 h-12" />
        <div className="flex-1"><p className="font-semibold leading-tight">{l.product.name}</p><p className="text-zinc-500">Size {l.size} · Qty {l.qty}</p></div><b>{inr(l.product.price * l.qty)}</b></div>)}</div>
      <Summary t={t} />
      <div className="fixed bottom-0 inset-x-0 p-3 bg-chalk border-t border-line lg:static lg:p-0 lg:border-0 lg:bg-transparent">
        <button className="btn w-full" disabled={!valid || paying} onClick={pay}>{paying ? <><Loader2 className="animate-spin" size={16} />Processing payment…</> : method === 'cod' ? `Place order · ${inr(t.payable)}` : `Pay ${inr(t.payable)}`}</button></div>
    </aside></div>
}
