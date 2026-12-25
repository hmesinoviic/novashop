'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {useState,type ReactNode} from 'react';
import {ArrowUpRight,Search,ShoppingBag,Heart,UserRound,Menu,X,CheckCircle2,AlertCircle,Settings,ArrowRight} from 'lucide-react';
import {useShop} from '@/lib/store';
import {CATEGORIES} from '@/lib/catalog';
import {Dialog} from './ui';
import {supabase} from '@/lib/supabase';
function AuthDialog(){
 const {authOpen,setAuthOpen,notify}=useShop();
 const [mode,setMode]=useState<'login'|'signup'>('login');
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [message,setMessage]=useState('');
 return <Dialog open={authOpen} onOpenChange={v=>{if(!busy)setAuthOpen(v)}} title={mode==='login'?'Welcome back':'Create an account'} description="Sign in to place and review your demo orders.">
 <form className="form-stack" onSubmit={async e=>{e.preventDefault();if(!supabase||busy)return;setBusy(true);setError('');setMessage('');try{const r=mode==='login'?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+'/account'}});if(r.error)throw r.error;if(r.data.session){setAuthOpen(false);notify('Signed in.')}else setMessage('Check your inbox to confirm your email, then sign in.')}catch(e){setError(e instanceof Error?e.message:'Unable to sign in.')}finally{setBusy(false)}}}>
 <label className="field"><span>Email</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email"/></label>
 <label className="field"><span>Password</span><input type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required placeholder="At least 8 characters" autoComplete={mode==='login'?'current-password':'new-password'}/></label>
 {error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="form-info" role="status">{message}</p>}
 <button type="submit" className="button primary full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button>
 <p className="auth-switch">{mode==='login'?"Don't have an account?":"Already registered?"} <button type="button" onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setMessage('')}}>{mode==='login'?'Sign up':'Sign in'}</button></p>
 </form></Dialog>
}
export function Shell({children}:{children:ReactNode}){
 const {cartCount,wishlist,notice,setNotice,cloud,session,isAdmin,error,refreshProducts}=useShop();
 const [search,setSearch]=useState('');const [menu,setMenu]=useState(false);
 const path=usePathname();const router=useRouter();
 function submitSearch(e:React.FormEvent){e.preventDefault();setMenu(false);router.push('/shop?q='+encodeURIComponent(search.trim()))}
 return <>
 <div className="announcement">Portfolio storefront <span>·</span> Demo orders only — no real payments</div>
 <header className="site-header"><div className="header-inner container">
 <Link className="brand" href="/" onClick={()=>setMenu(false)} aria-label="NovaShop home"><span className="logo-mark">N<span>.</span></span><span>nova<span className="brand-accent">shop.</span></span></Link>
 <nav className={'main-nav '+(menu?'menu-open':'')} aria-label="Main navigation"><Link onClick={()=>setMenu(false)} className={path==='/'?'active':''} href="/">Home</Link><Link onClick={()=>setMenu(false)} className={path==='/shop'?'active':''} href="/shop">Shop all</Link><Link onClick={()=>setMenu(false)} href="/shop?category=Audio">Audio</Link><Link onClick={()=>setMenu(false)} href="/shop?category=Computing">Computing</Link></nav>
 <div className="header-actions"><form className="header-search" onSubmit={submitSearch}><Search size={18}/><input aria-label="Search products" placeholder="Search products…" value={search} onChange={e=>setSearch(e.target.value)}/><button type="submit" className="sr-only">Search</button></form>
 <Link href="/wishlist" className="nav-icon" aria-label={'Wishlist'+(wishlist.length?' ('+wishlist.length+')':'')}><Heart size={22}/>{wishlist.length>0&&<span className="icon-count">{wishlist.length}</span>}</Link>
 <Link href="/account" className="nav-icon" aria-label="My account"><UserRound size={22}/></Link>
 <Link href="/cart" className="nav-icon bag-icon" aria-label={'Shopping bag, '+cartCount+' items'}><ShoppingBag size={22}/><span className="icon-count">{cartCount}</span></Link>
 <button className="nav-icon mobile-nav" aria-expanded={menu} onClick={()=>setMenu(!menu)} aria-label={menu?'Close menu':'Open menu'}>{menu?<X size={23}/>:<Menu size={23}/>}</button></div>
 </div><form className="mobile-search container" onSubmit={submitSearch}><Search size={18}/><input aria-label="Search products mobile" placeholder="Search the store…" value={search} onChange={e=>setSearch(e.target.value)}/><button type="submit"><ArrowRight size={18}/></button></form></header>
 {error&&<div className="store-error container" role="alert"><AlertCircle size={19}/><span>Couldn't load catalog: {error}</span><button onClick={()=>void refreshProducts(isAdmin)}>Retry</button></div>}
 <main>{children}</main>
 <footer className="site-footer"><div className="container footer-grid"><div><Link href="/" className="brand"><span className="logo-mark">N<span>.</span></span><span>nova<span className="brand-accent">shop.</span></span></Link><p>Thoughtfully selected tech for work, play, and everything in between.</p></div><div><h3>Shop</h3><Link href="/shop">All products</Link>{CATEGORIES.map(c=><Link key={c} href={'/shop?category='+c}>{c}</Link>)}</div><div><h3>Account</h3><Link href="/account">My orders</Link><Link href="/wishlist">Wishlist</Link><Link href="/cart">Shopping bag</Link>{(!cloud||isAdmin)&&<Link href="/admin">{cloud?'Admin workspace':'Demo admin'} <ArrowUpRight size={13}/></Link>}</div><div className="footer-about"><h3>About this project</h3><p>NovaShop is a portfolio e-commerce demo by Hasan Mesinovic. Product listings, prices and orders are simulated.</p><a href="https://github.com/hmesinoviic" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14}/></a></div></div><div className="footer-bottom container"><span>© {new Date().getFullYear()} NovaShop</span><span>{cloud?'Supabase connected':'Local demo mode'}</span></div></footer>
 <AuthDialog/>
 {notice&&<div className={'toast '+(notice.bad?'error':'')} role="status">{notice.bad?<AlertCircle size={20}/>:<CheckCircle2 size={20}/>}<span>{notice.text}</span><button className="icon-button" onClick={()=>setNotice(null)} aria-label="Dismiss message"><X size={17}/></button></div>}
 </>
}
