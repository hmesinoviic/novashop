'use client';
import {money,FREE_SHIPPING} from '@/lib/catalog';
import {useShop} from '@/lib/store';
import type {ReactNode} from 'react';
export function OrderSummary({children}:{children?:ReactNode}){const {details}=useShop();return <aside className="summary-panel"><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>{money(details.subtotal)}</strong></div><div className="summary-line"><span>Shipping</span><strong>{details.shipping?money(details.shipping):'Free'}</strong></div><div className="shipping-progress"><div><span style={{width:Math.min(100,details.subtotal/FREE_SHIPPING*100)+'%'}}/></div><p>{details.subtotal>=FREE_SHIPPING?'Free demo shipping unlocked!':money(FREE_SHIPPING-details.subtotal)+' away from free shipping'}</p></div><div className="summary-total"><strong>Total</strong><strong>{money(details.total)}</strong></div>{children}<p className="summary-note">Simulation only — you will not be charged.</p></aside>}
