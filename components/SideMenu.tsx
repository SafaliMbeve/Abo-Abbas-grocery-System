import React, {FC} from "react"
import Logo from "./Logo";
import { X } from "lucide-react";
import { headerData } from "@/constants/data";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SocialMedia from "./SocialMedia";
import { useOutsideClick } from "@/hooks";
interface SidebarProps{
    isOpen: boolean;
    onClose: () => void;
    isAdmin?: boolean;
}

export const SideMenu:FC<SidebarProps> = ({isOpen, onClose, isAdmin = false}) => {
    const pathname= usePathname();
    const sidebarRef= useOutsideClick<HTMLDivElement>(onClose)
  return (<div aria-hidden={!isOpen} inert={!isOpen} className={`fixed inset-y-0 h-screen left-0 z-50 w-full bg-black/40 text-white/80 shadow-xl ${isOpen ? "translate-x-0 pointer-events-auto" : "-translate-x-full pointer-events-none"} hoverEffect`}>

    <div ref={sidebarRef}  className="min-w-72 max-w-96 bg-black h-screen p-10 border-r border-r-shop-light-red flex flex-col gap-6">
        <div className="flex items-center justify-between gap-5">
            <Logo className="text-white" spanDesign="group-hover:text-white"/>
            <button onClick={onClose} className ="hover:text-shop-light-red hoverEffect">
                <X/>
            </button>
        </div>

        <nav aria-label="Mobile navigation" className="flex flex-col space-y-3.5 font-semibold tracking-wide">
            {headerData?.map((item)=>(
                <Link href={item?.href} 
                key={item?.title}
                onClick={onClose}
                aria-current={pathname === item?.href ? "page" : undefined}
                className={`hover:text-shop-light-red hoverEffect ${pathname === item?.href && "text-shop-light-red"}`}>
                
                {item?.title}
                </Link>
            ))}
            <Link
                href="/wishlist"
                onClick={onClose}
                className={`hover:text-shop-light-red hoverEffect ${pathname === "/wishlist" && "text-shop-light-red"}`}
            >
                Wishlist
            </Link>
            {isAdmin && (
                <Link
                    href="/admin"
                    onClick={onClose}
                    className={`hover:text-shop-light-red hoverEffect ${pathname === "/admin" && "text-shop-light-red"}`}
                >
                    Admin
                </Link>
            )}
        </nav>
        <SocialMedia/>
    </div>
 </div>
  );
}

export default SideMenu;