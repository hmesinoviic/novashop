export const CATEGORIES=['Audio','Mobile','Computing','Wearables','Accessories'] as const;
export type Category=typeof CATEGORIES[number];
export const ORDER_STATUSES=['Placed','Processing','Shipped','Delivered'] as const;
export type OrderStatus=typeof ORDER_STATUSES[number];
export const IMAGE_KEYS=['headphones','phone','laptop','keyboard','earbuds','watch','mouse','speaker','powerbank'] as const;
export type ImageKey=typeof IMAGE_KEYS[number];
export type Product={id:string;name:string;category:Category;tagline:string;description:string;price_cents:number;compare_at_cents:number|null;stock:number;image_key:ImageKey;features:string[];active:boolean;featured:boolean};
export type CartItem={product_id:string;quantity:number};
export type Shipping={name:string;email:string;address:string;city:string;postal_code:string;country:string};
export type OrderLine={product_id:string;name:string;price_cents:number;quantity:number;image_key:ImageKey};
export type Order={id:string;user_id?:string;items:OrderLine[];shipping:Shipping;subtotal_cents:number;shipping_cents:number;total_cents:number;status:OrderStatus;created_at:string};
export const FREE_SHIPPING=10000, SHIPPING_COST=499, MAX_QTY=10;
export const money=(cents:number)=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(cents/100);
export const blankShipping:Shipping={name:'',email:'',address:'',city:'',postal_code:'',country:''};
export const sampleShipping:Shipping={name:'Alex Demo',email:'alex@example.com',address:'12 Example Street',city:'Berlin',postal_code:'10115',country:'Germany'};
const p=(id:string,name:string,category:Category,tagline:string,description:string,price_cents:number,compare_at_cents:number|null,stock:number,image_key:ImageKey,features:string[],featured=false):Product=>({id,name,category,tagline,description,price_cents,compare_at_cents,stock,image_key,features,featured,active:true});
export const seedProducts:Product[]=[
 p('arc-headphones','Arc Wireless Headphones','Audio','Tune out. Tune in.','Immerse yourself in rich, balanced sound with active noise cancellation and a soft, adjustable fit designed for all-day listening.',12900,15900,18,'headphones',['Active noise cancellation','Up to 40 hours of battery','Bluetooth 5.3','USB-C fast charging'],true),
 p('pulse-phone','Pulse X Smartphone','Mobile','Power in your pocket.','A clean, lightweight smartphone concept with an edge-to-edge OLED display, versatile cameras and an intuitive everyday experience.',54900,59900,12,'phone',['6.5-inch OLED display','128 GB storage','Dual rear camera','5G connectivity'],true),
 p('slate-laptop','Slate 14 Laptop','Computing','Built to go anywhere.','A slim, aluminum laptop for study, creative work and everyday productivity, with a bright display and a responsive keyboard.',89900,null,7,'laptop',['14-inch high-resolution display','16 GB memory','512 GB SSD','USB-C charging'],true),
 p('keyline-keyboard','Keyline Mechanical Keyboard','Computing','Make every keystroke count.','A compact wireless mechanical keyboard with tactile switches, a clean layout and a durable minimalist finish.',7900,9900,24,'keyboard',['75% compact layout','Tactile mechanical switches','Wireless & USB-C','Adjustable backlighting'],true),
 p('echo-earbuds','Echo True Wireless Earbuds','Audio','Small size. Big sound.','Lightweight earbuds with a pocket-sized charging case, clear calls and touch controls for life in motion.',5900,7900,31,'earbuds',['IPX4 splash resistance','Touch controls','24-hour case battery','USB-C charging']),
 p('orbit-watch','Orbit Smart Watch','Wearables','Stay in the moment.','A modern smartwatch concept with customizable faces, activity reminders and convenient notification previews.',11900,null,14,'watch',['AMOLED display','Activity tracking','Custom watch faces','Magnetic charging']),
 p('glide-mouse','Glide Wireless Mouse','Accessories','Precision without limits.','An ergonomic wireless mouse for a comfortable desk setup, with adjustable sensitivity and quiet clicks.',3900,null,25,'mouse',['Adjustable DPI','Quiet buttons','Dual wireless modes','USB-C rechargeable']),
 p('beam-speaker','Beam Portable Speaker','Audio','Sound that travels.','A compact portable speaker that delivers an energetic listening experience at home, in the studio or on the go.',6900,8900,16,'speaker',['360-degree sound','IPX5 splash resistance','12-hour playtime','Bluetooth connectivity']),
 p('volt-powerbank','Volt 10K Power Bank','Accessories','Always charged.','A slim portable charger designed to keep your everyday devices powered while commuting or traveling.',3500,null,0,'powerbank',['10,000 mAh capacity','USB-C Power Delivery','Battery indicator','Compact matte finish'])
];
export const featuredProducts=(products:Product[])=>products.filter(p=>p.active&&p.featured).slice(0,4);
export function sortProducts(products:Product[],q='',category='All',sort='featured',inStock=false){
 const search=q.trim().toLowerCase();
 return products.filter(p=>p.active&&(category==='All'||p.category===category)&&(!inStock||p.stock>0)&&[p.name,p.category,p.tagline,p.description].some(s=>s.toLowerCase().includes(search))).sort((a,b)=>sort==='price-asc'?a.price_cents-b.price_cents:sort==='price-desc'?b.price_cents-a.price_cents:sort==='name'?a.name.localeCompare(b.name):Number(b.featured)-Number(a.featured));
}
export function cartDetails(products:Product[],cart:CartItem[]){
 const lines=cart.flatMap(c=>{const product=products.find(p=>p.id===c.product_id);return product?[{product,quantity:c.quantity}]:[]});
 const subtotal=lines.reduce((n,l)=>n+l.product.price_cents*l.quantity,0);
 const shipping=subtotal===0||subtotal>=FREE_SHIPPING?0:SHIPPING_COST;
 return {lines,subtotal,shipping,total:subtotal+shipping,valid:cart.length>0&&lines.length===cart.length&&new Set(cart.map(c=>c.product_id)).size===cart.length&&lines.every(l=>l.product.active&&Number.isInteger(l.quantity)&&l.quantity>0&&l.quantity<=MAX_QTY&&l.quantity<=l.product.stock)};
}
export function changeCart(cart:CartItem[],product:Product,quantity:number){
 if(!Number.isInteger(quantity))return cart;
 const value=Math.min(Math.max(0,quantity),product.active?product.stock:0,MAX_QTY);
 const remaining=cart.filter(i=>i.product_id!==product.id);
 return value?[...remaining,{product_id:product.id,quantity:value}]:remaining;
}
export function validateShipping(s:Shipping){
 if(Object.values(s).some(v=>!v.trim()||v.length>160))return 'Complete all shipping fields (maximum 160 characters each).';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))return 'Enter a valid email address.';
 return '';
}
export function validateProduct(p:Product){
 if(!/^[a-z0-9][a-z0-9-]{1,79}$/.test(p.id)||!p.name.trim()||p.name.length>100||p.tagline.length>120||p.description.length>1000)return 'Enter valid product details.';
 if(!CATEGORIES.includes(p.category)||!IMAGE_KEYS.includes(p.image_key))return 'Choose a valid category and product image.';
 if(!Number.isInteger(p.price_cents)||p.price_cents<1||p.price_cents>10000000||!Number.isInteger(p.stock)||p.stock<0||p.stock>100000)return 'Enter a positive price and whole stock quantity.';
 if(p.compare_at_cents!==null&&(!Number.isInteger(p.compare_at_cents)||p.compare_at_cents<=p.price_cents||p.compare_at_cents>10000000))return 'Original price must exceed the current price.';
 if(p.features.length>8||p.features.some(x=>x.length>120))return 'Use at most 8 short features.';
 return '';
}
export function makeOrder(products:Product[],cart:CartItem[],shipping:Shipping,id:string):Order{
 const details=cartDetails(products,cart);if(!details.valid)throw new Error('Cart items changed or are out of stock.');
 const err=validateShipping(shipping);if(err)throw new Error(err);
 return {id,items:details.lines.map(({product,quantity})=>({product_id:product.id,name:product.name,price_cents:product.price_cents,quantity,image_key:product.image_key})),shipping,subtotal_cents:details.subtotal,shipping_cents:details.shipping,total_cents:details.total,status:'Placed',created_at:new Date().toISOString()};
}
export function stockAfterOrder(products:Product[],order:Order){return products.map(p=>({...p,stock:p.stock-(order.items.find(i=>i.product_id===p.id)?.quantity??0)}))}
