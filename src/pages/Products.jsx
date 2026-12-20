import { useEffect, useMemo, useState } from 'react'
import { Search, PackageX } from 'lucide-react'
import { CATEGORIES, discountPct, products } from '../data/products'
import { useCart } from '../context/CartContext'
import { inr } from '../utils/calculations'
import Img from '../components/Img'
function Card({ p }) {
  const { dispatch } = useCart()
  const [size, setSize] = useState(null), [added, setAdded] = useState(false)
  const add = () => { dispatch({ type: 'ADD', id: p.id, size }); setAdded(true); setTimeout(() => setAdded(false), 1200) }
  return <article className="bg-white border border-line flex flex-col">
    <div className="relative"><Img src={p.image} alt={`${p.brand} ${p.name}`} className="w-full aspect-square" />
      <span className="absolute top-2 left-2 bg-ink text-white text-xs font-bold px-2 py-1">{discountPct(p)}% off</span></div>
    <div className="p-4 flex flex-col gap-2 flex-1">
      <div><p className="text-sm text-zinc-500">{p.brand}</p><h3 className="font-bold leading-tight">{p.name}</h3></div>
      <p className="flex items-baseline gap-2"><span className="font-extrabold text-lg">{inr(p.price)}</span><span className="text-sm text-zinc-400 line-through">{inr(p.mrp)}</span></p>
      <div role="group" aria-label="Select size (UK)" className="flex flex-wrap gap-1.5">
        {p.sizes.map(s => <button key={s} onClick={() => setSize(s)} aria-pressed={size === s}
          className={`w-9 h-9 text-sm border ${size === s ? 'bg-ink text-white border-ink' : 'border-line hover:border-ink'}`}>{s}</button>)}
      </div>
      <button className="btn mt-auto" disabled={!size} onClick={add}>{added ? 'Added to bag' : size ? 'Add to bag' : 'Select a size'}</button>
    </div></article>
}
export default function Products() {
  const [cat, setCat] = useState('All'), [sort, setSort] = useState('featured'), [q, setQ] = useState(''), [loading, setLoading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t) }, [])
  const list = useMemo(() => {
    let l = products.filter(p => (cat === 'All' || p.category === cat) && `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase()))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'disc') l = [...l].sort((a, b) => discountPct(b) - discountPct(a))
    return l
  }, [cat, sort, q])
  return <>
    <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-6" style={{ fontStretch: '70%' }}>Built for the first step and the last mile.</h1>
    <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-6">
      <div className="flex gap-2 overflow-x-auto pb-1">{CATEGORIES.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
        className={`px-4 py-2 text-sm font-semibold border whitespace-nowrap ${cat === c ? 'bg-ink text-white border-ink' : 'border-line bg-white'}`}>{c}</button>)}</div>
      <div className="flex gap-2">
        <label className="relative flex-1 md:w-64"><span className="sr-only">Search sneakers</span><Search size={16} className="absolute left-3 top-3 text-zinc-400" />
          <input className="inp pl-9" placeholder="Search sneakers" value={q} onChange={e => setQ(e.target.value)} /></label>
        <label><span className="sr-only">Sort</span><select className="inp" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="disc">Highest discount</option></select></label>
      </div></div>
    {loading ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] bg-zinc-100 animate-pulse" />)}</div>
      : list.length === 0 ? <div className="text-center py-20"><PackageX className="mx-auto mb-3 text-zinc-400" /><p className="font-bold">No sneakers match your search</p>
        <button className="btn-o mt-4" onClick={() => { setQ(''); setCat('All') }}>Clear filters</button></div>
      : <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{list.map(p => <Card key={p.id} p={p} />)}</div>}
  </>
}
