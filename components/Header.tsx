import React from "react";
import Container from './Container';
import Logo from './Logo';
import HeaderMenu from './HeaderMenu';
import SearchBar from './SearchBar';
import CartIcon from './CartIcon';
import FavoriteButton from './FavoriteButton';
import SignIn from './SignIn';
import MobileMenu from './MobileMenu';
import { currentUser } from '@clerk/nextjs/server';
import { ClerkLoaded, Show, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { isStoreAdmin } from '@/lib/auth';

const Header = async () => {
  const user = await currentUser();
  const isAdmin = isStoreAdmin(user);

  return (
    <header className="sticky top-0 z-50 border-b border-black/6 bg-white/90 py-3 backdrop-blur-xl backdrop-saturate-150">
      <Container className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-light md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <MobileMenu isAdmin={isAdmin} />
          <Logo className="whitespace-nowrap text-lg sm:text-xl lg:text-2xl" />
        </div>
        <HeaderMenu />
        <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3 md:gap-3">
          <SearchBar />
          <CartIcon />
          <div className="hidden min-[380px]:inline-flex">
            <FavoriteButton />
          </div>
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden min-h-10 items-center rounded-full border border-shop-dark-red/20 px-3 text-sm font-semibold text-shop-dark-red transition-colors hover:bg-shop-dark-red/5 lg:inline-flex"
            >
              Admin
            </Link>
          )}
          <ClerkLoaded>
            <Show when="signed-in">
              <UserButton />
            </Show>
            {!user && <SignIn />}
          </ClerkLoaded>
        </div>
      </Container>
    </header>
  );
};

export default Header;