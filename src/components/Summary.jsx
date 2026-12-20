import { inr } from '../utils/calculations'
const Row = ({ k, v, cls = '' }) => <div className={`flex justify-between text-sm py-1 ${cls}`}><span>{k}</span><span>{v}</span></div>
export default function Summary({ t }) {
  return <div className="border border-line bg-white p-5">
    <h2 className="font-extrabold text-lg mb-2">Price details</h2>
    <Row k="Total MRP" v={inr(t.mrp)} />
    <Row k="Product discount" v={`− ${inr(t.productDiscount)}`} cls="text-emerald-700" />
    <Row k="Coupon discount" v={t.couponOff ? `− ${inr(t.couponOff)}` : '—'} cls={t.couponOff ? 'text-emerald-700' : ''} />
    <Row k="Delivery fee" v={t.delivery ? inr(t.delivery) : 'Free'} />
    <div className="flex justify-between font-extrabold text-lg border-t border-line mt-2 pt-3"><span>Payable</span><span>{inr(t.payable)}</span></div>
  </div>
}
