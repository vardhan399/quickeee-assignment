import { useState } from 'react'
import { Footprints } from 'lucide-react'
export default function Img({ src, alt, className = '' }) {
  const [bad, setBad] = useState(false)
  return bad ? <div role="img" aria-label={alt} className={`bg-zinc-100 flex items-center justify-center text-zinc-400 ${className}`}><Footprints /></div>
    : <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={`object-cover ${className}`} />
}
