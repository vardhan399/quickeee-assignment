import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Tag, Trash2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { inr, totals } from '../utils/calculations'
import Img from '../components/Img'
import Summary from '../components/Summary'
export default function Bag() {
  const { state, dispatch } = useCart(), nav = useNavigate(), t = totals(state.items, state.coupon)
  if (!state.items.length) return <div className="text-center py-24"><h1 className="text-2xl font-extrabold">Your bag is empty</h1>
    <p className="text-zinc-500 mt-1 mb-5">Pick a pair and it will show up here.</p><Link to="/" className="btn">Continue shopping</Link></div>
  return <>
    <h1 className="text-3xl font-black mb-6">Shopping bag ({t.count})</h1>
    <div className="grid lg:grid-cols-[1fr_360px] gap-8">
      <div className="space-y-3">
        {t.toFree > 0 ? <p className="bg-white border border-line p-3 text-sm">Add <b>{inr(t.toFree)}</b> more for free delivery.</p>
          : <p className="bg-white border border-line p-3 text-sm text-emerald-700 font-semibold">You get free delivery on this order.</p>}
        {t.lines.map(l => <div key={l.id + '-' + l.size} className="bg-white border border-line p-3 flex gap-4">
          <Img src={l.product.image} alt={l.product.name} className="w-24 h-24 sm:w-28 sm:h-28 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex justify-between gap-2"><div><p className="text-sm text-zinc-500">{l.product.brand}</p><h3 className="font-bold">{l.product.name}</h3></div>
              <button aria-label={`Remove ${l.product.name}`} onClick={() => dispatch({ type: 'REMOVE', id: l.id, size: l.size })} className="p-1 h-fit hover:text-red-600"><Trash2 size={18} /></button></div>
            <p className="mt-1"><b>{inr(l.product.price * l.qty)}</b> <span className="text-sm text-zinc-400 line-through">{inr(l.product.mrp * l.qty)}</span></p>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <label className="text-sm">Size <select className="border border-line px-2 py-1 ml-1" value={l.size} onChange={e => dispatch({ type: 'SIZE', id: l.id, size: l.size, to: +e.target.value })}>
                {l.product.sizes.map(s => <option key={s}>{s}</option>)}</select></label>
              <div className="flex items-center border border-line">
                <button aria-label="Decrease quantity" disabled={l.qty <= 1} className="p-2 disabled:opacity-30" onClick={() => dispatch({ type: 'QTY', id: l.id, size: l.size, d: -1 })}><Minus size={14} /></button>
                <span className="w-8 text-center text-sm font-bold" aria-live="polite">{l.qty}</span>
                <button aria-label="Increase quantity" disabled={l.qty >= 10} className="p-2 disabled:opacity-30" onClick={() => dispatch({ type: 'QTY', id: l.id, size: l.size, d: 1 })}><Plus size={14} /></button></div>
            </div></div></div>)}
      </div>
      <aside className="space-y-3 h-fit lg:sticky lg:top-24">
        {t.coupon ? <div className="bg-white border border-line p-4 flex justify-between items-center"><div><p className="font-bold flex items-center gap-2"><Tag size={16} />{t.coupon.code}</p>
          <p className="text-sm text-emerald-700">You save {inr(t.couponOff)}</p></div>
          <button aria-label="Remove coupon" className="p-1" onClick={() => dispatch({ type: 'COUPON', code: '' })}><X size={18} /></button></div>
          : <Link to="/coupons" className="bg-white border border-line p-4 flex justify-between font-semibold hover:border-ink"><span className="flex items-center gap-2"><Tag size={16} />Apply coupon</span><span>View all</span></Link>}
        {state.coupon && !t.coupon && <p className="err">Coupon {state.coupon} no longer applies to this bag and was ignored.</p>}
        <Summary t={t} />
        <button className="btn w-full" onClick={() => nav('/checkout')}>Proceed to checkout</button>
      </aside>
    </div></>
}
