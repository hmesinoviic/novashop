'use client';
import {createContext,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabase';
import {seedProducts,changeCart,cartDetails,makeOrder,stockAfterOrder,validateProduct,validateShipping,type Product,type CartItem,type Order,type Shipping,type OrderStatus} from './catalog';
type Notice={text:string;bad?:boolean};
const KEYS={products:'novashop-products-v1',cart:'novashop-cart-v1',wishlist:'novashop-wishlist-v1',orders:'novashop-orders-v1'};
function read<T>(key:string,fallback:T):T{try{const value=localStorage.getItem(key);return value?JSON.parse(value) as T:fallback}catch{return fallback}}
function write(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage disabled */}}
function uuid(){return crypto.randomUUID()}
function useShopStore(){
 const [products,setProducts]=useState<Product[]>(supabase?[]:seedProducts);
 const [cart,setCart]=useState<CartItem[]>([]);
 const [wishlist,setWishlist]=useState<string[]>([]);
 const [orders,setOrders]=useState<Order[]>([]);
 const [adminOrders,setAdminOrders]=useState<Order[]>([]);
 const [session,setSession]=useState<Session|null>(null);
 const [isAdmin,setIsAdmin]=useState(!supabase);
 const [ready,setReady]=useState(false);
 const [loading,setLoading]=useState(!!supabase);
 const [accountLoading,setAccountLoading]=useState(!!supabase);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState<Notice|null>(null);
 const [authOpen,setAuthOpen]=useState(false);
 const [placing,setPlacing]=useState(false);
 const sessionRef=useRef<string|null>(null);
 const placingRef=useRef(false);
 const cloud=!!supabase;
 const notify=(text:string,bad=false)=>setNotice({text,bad});
 const userId=session?.user.id??null;
 async function refreshProducts(admin=false){
   if(!supabase)return;
   const q=supabase.from('products').select('*').order('name');
   const {data,error:err}=await (admin?q:q.eq('active',true));
   if(err){setError(err.message);return}
   setProducts((data??[]) as Product[]);setError("");
 }
 useEffect(()=>{
   setCart(read(KEYS.cart,[]));setWishlist(read(KEYS.wishlist,[]));
   if(!supabase){setProducts(read(KEYS.products,seedProducts));setOrders(read(KEYS.orders,[]));setReady(true);return;}
   const client=supabase;
   void client.from('products').select('*').eq('active',true).order('name').then(({data,error:err})=>{if(err)setError(err.message);else setProducts((data??[]) as Product[]);setLoading(false);setReady(true)});
   const {data:{subscription}}=client.auth.onAuthStateChange((_event,s)=>{sessionRef.current=s?.user.id??null;setSession(s);if(!s){setIsAdmin(false);setAccountLoading(false)}});
   return()=>subscription.unsubscribe();
 },[]);
 useEffect(()=>{
   if(!ready)return;
   write(KEYS.cart,cart);write(KEYS.wishlist,wishlist);
   if(!cloud){write(KEYS.products,products);write(KEYS.orders,orders)}
 },[ready,cart,wishlist,products,orders,cloud]);
 useEffect(()=>{
   if(!supabase)return;
   const client=supabase;
   let current=true;setOrders([]);setAdminOrders([]);setIsAdmin(false);
   if(!userId){setAccountLoading(false);void refreshProducts(false);return}
   setAccountLoading(true);
   void(async()=>{
     const [membership,own]=await Promise.all([client.from('admins').select('user_id').eq('user_id',userId).maybeSingle(),client.from('orders').select('*').eq('user_id',userId).order('created_at',{ascending:false})]);
     if(!current||sessionRef.current!==userId)return;
     const admin=!!membership.data&&!membership.error;
     setIsAdmin(admin);if(!own.error)setOrders((own.data??[]) as Order[]);else notify(own.error.message,true);
     const productQuery=client.from('products').select('*').order('name');
     const result=await(admin?productQuery:productQuery.eq('active',true));
     if(!current||sessionRef.current!==userId)return;
     if(!result.error)setProducts((result.data??[]) as Product[]);else setError(result.error.message);
     if(admin){const all=await client.from('orders').select('*').order('created_at',{ascending:false});if(current&&sessionRef.current===userId){if(!all.error)setAdminOrders((all.data??[]) as Order[]);else notify(all.error.message,true)}}
     if(current)setAccountLoading(false)
   })();
   return()=>{current=false};
 },[userId]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(null),3500);return()=>clearTimeout(timer)},[notice]);
 const details=useMemo(()=>cartDetails(products,cart),[products,cart]);
 const cartCount=cart.reduce((n,i)=>n+i.quantity,0);
 function addToCart(product:Product,qty=1){
   const current=cart.find(i=>i.product_id===product.id)?.quantity??0;
   if(!product.active||product.stock===0||current+qty>Math.min(10,product.stock)){notify('This quantity is not available.',true);return;}
   setCart(old=>changeCart(old,product,(old.find(c=>c.product_id===product.id)?.quantity??0)+qty));
   notify(product.name+' added to bag.');
 }
 function setQuantity(product:Product,quantity:number){setCart(old=>changeCart(old,product,quantity))}
 function removeFromCart(id:string){setCart(old=>old.filter(x=>x.product_id!==id))}
 function toggleWish(id:string){setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}
 async function placeOrder(shipping:Shipping){
   if(placingRef.current)throw new Error('Order is already being placed.');
   const err=validateShipping(shipping);if(err)throw new Error(err);if(!details.valid)throw new Error('Check your cart for availability.');
   if(supabase&&!session)throw new Error('Sign in before placing an order.');
   placingRef.current=true;setPlacing(true);
   try{
     let order:Order;
     if(supabase&&session){
       const {data,error}=await supabase.rpc('place_order',{p_items:cart,p_shipping:shipping});
       if(error)throw new Error(error.message);
       order=data as Order;
       if(sessionRef.current!==session.user.id)throw new Error('Account changed. Sign back in to view your order.');
       setOrders(old=>[order,...old.filter(o=>o.id!==order.id)]);
       if(isAdmin)setAdminOrders(old=>[order,...old.filter(o=>o.id!==order.id)]);
       await refreshProducts(isAdmin);
     }else{
       order=makeOrder(products,cart,shipping,uuid());setOrders(old=>[order,...old]);setProducts(old=>stockAfterOrder(old,order))
     }
     setCart([]);notify('Demo order placed!');return order;
   }finally{placingRef.current=false;setPlacing(false)}
 }
 async function saveProduct(p:Product){const err=validateProduct(p);if(err)throw new Error(err);if(!isAdmin)throw new Error('Administrator access required.');
   if(supabase){const {error}=await supabase.from('products').upsert(p);if(error)throw new Error(error.message)}
   setProducts(old=>old.some(x=>x.id===p.id)?old.map(x=>x.id===p.id?p:x):[p,...old]);notify('Product saved.')
 }
 async function changeOrderStatus(id:string,status:OrderStatus){
   if(!isAdmin)throw new Error('Administrator access required.');
   if(supabase){const {error}=await supabase.from('orders').update({status}).eq('id',id);if(error)throw new Error(error.message)}
   setOrders(old=>old.map(o=>o.id===id?{...o,status}:o));setAdminOrders(old=>old.map(o=>o.id===id?{...o,status}:o));notify('Order status updated.')
 }
 function resetDemo(){if(cloud)return;setProducts(seedProducts);setCart([]);setWishlist([]);setOrders([]);notify('Demo data restored.')}
 async function signOut(){if(supabase){const {error}=await supabase.auth.signOut();if(error)throw new Error(error.message);notify('Signed out.')}}
 return {products,cart,wishlist,orders,adminOrders:cloud?adminOrders:orders,session,isAdmin,cloud,ready,loading,accountLoading,error,notice,authOpen,placing,cartCount,details,notify,setNotice,setAuthOpen,addToCart,setQuantity,removeFromCart,toggleWish,placeOrder,saveProduct,changeOrderStatus,resetDemo,signOut,refreshProducts}
}
type ShopStore=ReturnType<typeof useShopStore>;
const Context=createContext<ShopStore|null>(null);
export function ShopProvider({children}:{children:ReactNode}){const store=useShopStore();return <Context.Provider value={store}>{children}</Context.Provider>}
export function useShop(){const store=useContext(Context);if(!store)throw new Error('ShopProvider is missing');return store}
