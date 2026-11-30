import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {ClerkProvider} from "@clerk/nextjs"
import StoreAssistant from "@/components/StoreAssistant";


export const metadata: Metadata = {
  title: "Abo Abbas",
  description: "Shop groceries, fresh produce, meat, and everyday essentials from Abo Abbas in Makeni, Lusaka.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
  <ClerkProvider dynamic>
      <div className="flex flex-col min-h-screen">
      <Header/>
      <main className="flex-1" >{children}</main>
      <Footer/>
      <StoreAssistant />
      </div>
  </ClerkProvider> 
  );
}
