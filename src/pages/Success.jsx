import { Navigate, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { inr } from '../utils/calculations'
import Img from '../components/Img'
const fmt = (d, o) => new Date(d).toLocaleString('en-IN', o)
export default function Success() {
  const { state, dispatch } = useCart(), nav = useNavigate(), o = state.order
  if (!o) return <Navigate to="/" replace />
  const done = () => { dispatch({ type: 'RESET' }); nav('/') } // clears cart, coupon and order
  return <div className="max-w-xl mx-auto text-center">
    <div className="pop w-20 h-20 rounded-full bg-emerald-600 text-white grid place-items-center mx-auto mb-4"><Check size={40} strokeWidth={3} /></div>
    <h1 className="text-3xl font-black">Order placed</h1><p className="text-zinc-500 mt-1">Thanks, {o.address.name.split(' ')[0]}. Your sneakers are on the way.</p>
    <dl className="bg-white border border-line p-5 mt-6 text-left text-sm grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      <dt className="text-zinc-500">Order ID</dt><dd className="font-bold text-right">{o.id}</dd>
      <dt className="text-zinc-500">Amount paid</dt><dd className="font-bold text-right">{inr(o.amount)}</dd>
      <dt className="text-zinc-500">Payment method</dt><dd className="text-right">{o.method}</dd>
      <dt className="text-zinc-500">Ordered on</dt><dd className="text-right">{fmt(o.placedAt, { dateStyle: 'medium', timeStyle: 'short' })}</dd>
      <dt className="text-zinc-500">Estimated delivery</dt><dd className="font-bold text-right">{fmt(o.eta, { weekday: 'short', day: 'numeric', month: 'short' })}</dd></dl>
    <div className="bg-white border border-line p-4 mt-3 space-y-2 text-left">{o.lines.map((l, i) => <div key={i} className="flex gap-3 items-center text-sm"><Img src={l.image} alt="" className="w-12 h-12" />
      <div className="flex-1"><p className="font-semibold">{l.name}</p><p className="text-zinc-500">Size {l.size} · Qty {l.qty}</p></div><b>{inr(l.price * l.qty)}</b></div>)}</div>
    <button className="btn mt-6" onClick={done}>Continue shopping</button></div>
}
