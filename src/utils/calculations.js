import { products } from '../data/products'
import { coupons } from '../data/coupons'
export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN')
export const FREE_DELIVERY_ABOVE = 999, DELIVERY_FEE = 49, COD_LIMIT = 5000
export const findCoupon = code => coupons.find(c => c.code === code.trim().toUpperCase())
export const getProduct = id => products.find(p => p.id === id)
// Returns a reason string when the coupon can't be used, else null
export function couponIssue(c, subtotal) {
  if (new Date(c.expiry + 'T23:59:59') < new Date()) return `Expired on ${new Date(c.expiry).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}`
  if (subtotal < c.min) return `Add ${inr(c.min - subtotal)} more to use this coupon`
  return null
}
export function couponDiscount(c, subtotal) {
  if (!c) return 0
  const d = c.type === 'flat' ? c.value : Math.min(subtotal * c.value / 100, c.max)
  return Math.min(Math.round(d), subtotal)
}
export function totals(items, code) {
  const lines = items.map(i => ({ ...i, product: getProduct(i.id) }))
  const mrp = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0)
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0)
  const coupon = code ? findCoupon(code) : null
  const valid = coupon && !couponIssue(coupon, subtotal) ? coupon : null
  const couponOff = couponDiscount(valid, subtotal)
  const delivery = subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE
  return { lines, mrp, subtotal, productDiscount: mrp - subtotal, coupon: valid, couponOff, delivery,
    toFree: subtotal > 0 && subtotal <= FREE_DELIVERY_ABOVE ? FREE_DELIVERY_ABOVE + 1 - subtotal : 0,
    payable: subtotal - couponOff + delivery, count: items.reduce((s, i) => s + i.qty, 0) }
}
