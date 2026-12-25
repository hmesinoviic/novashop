import ShopCatalog from '@/components/shop-catalog';
export const metadata={title:'Shop'};
export default async function Shop({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}){const {q,category}=await searchParams;return <ShopCatalog initialSearch={typeof q==='string'?q:''} initialCategory={typeof category==='string'?category:'All'}/>}
