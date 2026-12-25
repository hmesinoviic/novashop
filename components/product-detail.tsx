'use client';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowRight,ChevronRight,Heart,Check,Minus,Plus,ShoppingBag,PackageCheck} from 'lucide-react';
import {useShop} from '@/lib/store';
import {money,MAX_QTY} from '@/lib/catalog';
import {EmptyState,ProductCard,ProductImage} from './ui';
export default function ProductDetail({id}:{id:string}){
 const {products,loading,wishlist,toggleWish,cart,addToCart}=useShop();const [qty,setQty]=useState(1);
 const p=products.find(p=>p.id===id&&p.active);
 if(loading)return <div className="container interior"><p>Loading product…</p></div>;
 if(!p)return <div className="container interior"><EmptyState title="Product unavailable" description="This product is no longer in the collection."/></div>;
 const max=Math.max(0,Math.min(p.stock,MAX_QTY)-(cart.find(c=>c.product_id===p.id)?.quantity??0));const quantity=Math.min(qty,Math.max(1,max));
 const related=products.filter(x=>x.active&&x.id!==p.id).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,4);
 return <div className="container interior"><div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={14}/><Link href="/shop">Shop</Link><ChevronRight size={14}/><span>{p.name}</span></div>
 <section className="detail-layout"><div className="detail-art"><ProductImage imageKey={p.image_key} alt={p.name}/>{p.compare_at_cents&&<span className="detail-sale sale-label">Save {money(p.compare_at_cents-p.price_cents)}</span>}</div><div className="detail-info"><span className="category-label">{p.category}</span><h1>{p.name}<span>.</span></h1><p className="detail-tagline">{p.tagline}</p><div className="detail-price"><strong>{money(p.price_cents)}</strong>{p.compare_at_cents&&<del>{money(p.compare_at_cents)}</del>}</div><p className={p.stock?'stock-status':'stock-status out'}><span/>{p.stock?p.stock+' available in stock':'Currently sold out'}</p><p className="detail-description">{p.description}</p><ul className="feature-list">{p.features.map(f=><li key={f}><Check size={17}/>{f}</li>)}</ul><div className="purchase-row"><div className="quantity-control"><button aria-label="Decrease quantity" disabled={quantity<=1} onClick={()=>setQty(quantity-1)}><Minus size={16}/></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={quantity>=max} onClick={()=>setQty(quantity+1)}><Plus size={16}/></button></div><button className="button primary" disabled={!max} onClick={()=>addToCart(p,quantity)}><ShoppingBag size={19}/>{!p.stock?'Sold out':!max?'Maximum in bag':'Add to bag'}</button><button className={'detail-wish '+(wishlist.includes(p.id)?'favorited':'')} aria-pressed={wishlist.includes(p.id)} aria-label="Toggle wishlist" onClick={()=>toggleWish(p.id)}><Heart fill={wishlist.includes(p.id)?'currentColor':'none'}/></button></div><div className="detail-note"><PackageCheck size={20}/><span>Free shipping on demo orders of €100 or more.</span></div><Link className="text-link" href="/cart">View shopping bag <ArrowRight size={17}/></Link></div></section>
 <section className="section"><div className="section-head"><h2>You might also like<span>.</span></h2><Link className="text-link" href="/shop">Shop all <ArrowRight size={16}/></Link></div><div className="product-grid">{related.map(p=><ProductCard key={p.id} product={p}/>)}</div></section></div>
}
