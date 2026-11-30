import "./globals.css";
import {Toaster} from "react-hot-toast";
import StoreHydration from "@/components/StoreHydration";
import AuthNotification from "@/components/AuthNotification";
import { SanityLive } from "@/sanity/lib/live";

const RootLayout=({ children }: {children: React.ReactNode}) =>{
    return ( <html lang="en" data-scroll-behavior="smooth">
        <body className="font-poppins antialiased">{children}
            <StoreHydration/>
            <AuthNotification/>
            <SanityLive action="refresh"/>
            <Toaster
             position="bottom-right" 
             toastOptions={{
                style: {
                    background: "#000000",
                    color: "#fff",
                }
             }}/>
        </body>
    </html>
    );
};
export default RootLayout;