"use client";
import { headerData } from "@/constants/data";
import Link from "next/link";
import { usePathname } from "next/navigation";

const HeaderMenu = () => {
    const pathname = usePathname();
    return (
      <nav
        aria-label="Main navigation"
        className="hidden items-center justify-center gap-4 whitespace-nowrap text-sm font-semibold text-light md:flex lg:gap-7"
      >
        {headerData.map((item) => {
          const isCurrentPage =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.title}
              href={item.href}
              aria-current={isCurrentPage ? "page" : undefined}
              className={`group relative py-2 transition-colors hover:text-shop-dark-red ${
                isCurrentPage ? "text-shop-dark-red" : ""
              }`}
            >
              {item.title}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-px h-0.5 origin-left rounded-full bg-shop-dark-red transition-transform duration-200 ${
                  isCurrentPage ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          );
        })}
      </nav>
    );
};

export default HeaderMenu;