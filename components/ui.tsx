'use client';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import type {ReactNode} from 'react';
import {X,ShoppingBag,ArrowRight,Heart,Plus,Check,Package,ChevronRight} from 'lucide-react';
import Link from 'next/link';
import {Product,money,type ImageKey} from '@/lib/catalog';
import {useShop} from '@/lib/store';
export function Dialog({open,onOpenChange,title,description,children}:{open:boolean;onOpenChange:(v:boolean)=>void;title:string;description:string;children:ReactNode}){
 return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}><DialogPrimitive.Portal><DialogPrimitive.Overlay className="dialog-overlay"/><DialogPrimitive.Content className="dialog-content"><div className="dialog-head"><div><DialogPrimitive.Title className="dialog-title">{title}</DialogPrimitive.Title><DialogPrimitive.Description className="dialog-description">{description}</DialogPrimitive.Description></div><DialogPrimitive.Close className="icon-button" aria-label="Close dialog"><X size={22}/></DialogPrimitive.Close></div>{children}</DialogPrimitive.Content></DialogPrimitive.Portal></DialogPrimitive.Root>
}
export function ProductImage({imageKey,alt,className=''}:{imageKey:ImageKey;alt:string;className?:string}){
 return <div className={'product-image '+className}><img src={'/images/'+imageKey+'.webp'} alt={alt} draggable={false}/></div>
}
export function ProductCard({product}:{product:Product}){
 const {wishlist,toggleWish,addToCart}=useShop();
 const percent=product.compare_at_cents?Math.round((1-product.price_cents/product.compare_at_cents)*100):null;
 return <article className="product-card"><div className="product-card-art"><Link href={'/products/'+product.id} aria-label={'View '+product.name}><ProductImage imageKey={product.image_key} alt={product.name}/></Link>
 <div className="product-labels">{!product.stock?<span className="sold-label">Sold out</span>:percent?<span className="sale-label">−{percent}%</span>:null}</div>
 <button className={'favorite '+(wishlist.includes(product.id)?'favorited':'')} aria-label={(wishlist.includes(product.id)?'Remove from wishlist: ':'Add to wishlist: ')+product.name} aria-pressed={wishlist.includes(product.id)} onClick={()=>toggleWish(product.id)}><Heart size={19} fill={wishlist.includes(product.id)?'currentColor':'none'}/></button>
 <button className="quick-add" aria-label={'Add '+product.name+' to bag'} disabled={!product.stock} onClick={()=>addToCart(product)}><Plus size={19}/></button>
 </div><div className="product-card-info"><div className="category-label">{product.category}</div><Link className="product-name" href={'/products/'+product.id}>{product.name}</Link><p className="product-tagline">{product.tagline}</p><div className="product-price"><strong>{money(product.price_cents)}</strong>{product.compare_at_cents&&<del>{money(product.compare_at_cents)}</del>}</div></div></article>
}
export function EmptyState({title,description,link='/shop',action='Explore shop',icon:Icon=ShoppingBag}:{title:string;description:string;link?:string;action?:string;icon?:typeof ShoppingBag}){
 return <div className="empty-state"><span className="empty-icon"><Icon size={29}/></span><h2>{title}</h2><p>{description}</p><Link href={link} className="button primary">{action}<ArrowRight size={17}/></Link></div>
}
export function PageHeader({title,description,crumb}:{title:string;description?:string;crumb?:string}){
 return <div className="page-header"><div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={14}/><span>{crumb??title}</span></div><h1>{title}<span>.</span></h1>{description&&<p>{description}</p>}</div>
}
