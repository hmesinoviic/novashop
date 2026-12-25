'use client';
import {Heart} from 'lucide-react';
import {useShop} from '@/lib/store';
import {PageHeader,ProductCard,EmptyState} from '@/components/ui';
export default function Wishlist(){const {products,wishlist,ready}=useShop();const list=products.filter(p=>p.active&&wishlist.includes(p.id));return <div className="container interior"><PageHeader title="Your wishlist" description="Keep all your favorite products in one place."/>{!ready?<p>Loading wishlist…</p>:list.length?<div className="product-grid">{list.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<EmptyState icon={Heart} title="Nothing saved yet" description="Tap the heart on products you like and we’ll keep them here."/>}</div>}
