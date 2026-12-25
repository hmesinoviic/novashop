'use client';
import Link from 'next/link';
import {ArrowUpRight,ArrowRight,Headphones,Smartphone,Laptop,Watch,Mouse,PackageCheck,Heart,ShieldCheck} from 'lucide-react';
import {useShop} from '@/lib/store';
import {featuredProducts,money,CATEGORIES} from '@/lib/catalog';
import {ProductCard,ProductImage} from '@/components/ui';
const icons=[Headphones,Smartphone,Laptop,Watch,Mouse];
export default function Home(){
 const {products,loading}=useShop();
 const featured=featuredProducts(products);
 const hero=products.find(p=>p.id==='arc-headphones'&&p.active);
 return <div className="container home">
 <section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="small-dot"/> Technology, thoughtfully selected.</span><h1>Upgrade your<br/>everyday<span>.</span></h1><p>Discover the essentials that make life sound better, work smarter, and move faster.</p><div className="hero-actions"><Link className="button lime" href="/shop">Explore the shop <ArrowUpRight size={20}/></Link><Link className="hero-secondary" href="/shop?category=Audio">Explore audio <ArrowRight size={17}/></Link></div></div><div className="hero-art"><ProductImage imageKey="headphones" alt="Arc over-ear wireless headphones"/><div className="hero-product"><div><span>Featured / Audio</span><strong>Arc Wireless</strong>{hero&&<p>From {money(hero.price_cents)}</p>}</div>{hero&&<Link className="hero-product-link" href={'/products/'+hero.id} aria-label="View Arc Wireless Headphones"><ArrowUpRight size={23}/></Link>}</div></div></section>
 <section className="section categories-section"><div className="section-head"><div><h2>Shop by category<span>.</span></h2><p>Find the right tech for your routine.</p></div><Link href="/shop" className="text-link">All categories <ArrowRight size={17}/></Link></div><div className="category-grid">{CATEGORIES.map((c,i)=>{const Icon=icons[i];return <Link className="category-card" href={'/shop?category='+c} key={c}><Icon strokeWidth={1.5} size={30}/><span>{c}</span><ArrowUpRight className="category-arrow" size={16}/></Link>})}</div></section>
 <section className="section featured-section"><div className="section-head"><div><h2>Featured picks<span>.</span></h2><p>Standout essentials from our collection.</p></div><Link className="text-link" href="/shop">Shop all products <ArrowRight size={17}/></Link></div>{loading?<p className="muted">Loading the collection…</p>:featured.length?<div className="product-grid">{featured.map(product=><ProductCard key={product.id} product={product}/>)}</div>:<p className="muted">New products coming soon.</p>}</section>
 <section className="benefits"><div><PackageCheck/><div><strong>Free demo shipping</strong><p>On orders of €100 or more</p></div></div><div><Heart/><div><strong>Save your favorites</strong><p>Your personal wishlist</p></div></div><div><ShieldCheck/><div><strong>Risk-free demo</strong><p>No real payments or deliveries</p></div></div></section>
 </div>
}
