import type {Metadata} from 'next';
import type {ReactNode} from 'react';
export const metadata:Metadata={title:'UI Journey Review',robots:{index:false,follow:false},icons:{icon:'data:,'}};
const themeInit="try{document.documentElement.dataset.theme=localStorage.getItem('journey-theme')==='dark'?'dark':'light'}catch(e){}";
export default function RootLayout({children}:{children:ReactNode}){
 return <html lang="en" suppressHydrationWarning><head><script data-theme-init="" dangerouslySetInnerHTML={{__html:themeInit}}/><link rel="preload" href="/mona-sans.woff2?v=62e40f6e14e5" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="stylesheet" href="/journey.css?v=f10d17f7a3aa"/></head><body>{children}</body></html>;
}
