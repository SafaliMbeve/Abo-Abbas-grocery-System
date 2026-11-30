"use client";

import { useState } from "react";
import { AlignLeft } from "lucide-react";
import { SideMenu } from "./SideMenu";

const MobileMenu = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const [isSidebarOpen, setIsSideBarOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsSideBarOpen((isOpen) => !isOpen)}
        aria-label={isSidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isSidebarOpen}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-light transition-colors hover:bg-shop-light-bg hover:text-shop-dark-red md:hidden"
      >
        <AlignLeft aria-hidden="true" className="size-5" />
      </button>
      <div className="md:hidden">
        <SideMenu
          isOpen={isSidebarOpen}
          onClose={() => setIsSideBarOpen(false)}
          isAdmin={isAdmin}
        />
      </div>
    </>
  );
};

export default MobileMenu;
