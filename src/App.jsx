import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from './context/CartContext'
import { totals } from './utils/calculations'
import Products from './pages/Products'
import Bag from './pages/Bag'
import Coupons from './pages/Coupons'
import Checkout from './pages/Checkout'
import Success from './pages/Success'
export default function App() {
  const { state } = useCart()
  const { count } = totals(state.items, state.coupon)
  return <>
    <header className="sticky top-0 z-20 bg-chalk/95 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-2xl font-black tracking-tight" style={{ fontStretch: '75%' }}>KICKLAB</Link>
        <NavLink to="/bag" aria-label={`Shopping bag, ${count} items`} className="relative p-2">
          <ShoppingBag />
          {count > 0 && <span className="absolute -top-0.5 -right-0.5 bg-cobalt text-white text-[11px] font-bold min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center">{count}</span>}
        </NavLink>
      </div>
    </header>
    <main className="max-w-6xl mx-auto px-4 py-8">
      <Routes>
        <Route path="/" element={<Products />} /><Route path="/bag" element={<Bag />} />
        <Route path="/coupons" element={<Coupons />} /><Route path="/checkout" element={<Checkout />} />
        <Route path="/success" element={<Success />} /><Route path="*" element={<Products />} />
      </Routes>
    </main>
  </>
}
