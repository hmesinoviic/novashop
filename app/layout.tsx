import type {Metadata} from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './globals.css';
import {ShopProvider} from '@/lib/store';
import {Shell} from '@/components/shell';
export const metadata:Metadata={title:{default:'NovaShop — Tech for everyday',template:'%s | NovaShop'},description:'Discover thoughtfully designed electronics in an original full-stack e-commerce portfolio project.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><ShopProvider><Shell>{children}</Shell></ShopProvider></body></html>}
