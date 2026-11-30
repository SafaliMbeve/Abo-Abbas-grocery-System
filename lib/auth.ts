import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const STORE_ADMIN_EMAIL = "ashleymbeve99@gmail.com";

type UserWithPrimaryEmail = {
  primaryEmailAddress?: {
    emailAddress?: string | null;
    verification?: { status?: string | null } | null;
  } | null;
} | null | undefined;

export function isStoreAdmin(user: UserWithPrimaryEmail): boolean {
  const primaryEmail = user?.primaryEmailAddress;
  return (
    primaryEmail?.verification?.status === "verified" &&
    primaryEmail.emailAddress?.trim().toLowerCase() === STORE_ADMIN_EMAIL
  );
}

export async function requireStoreAdmin(): Promise<Response | null> {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to access store administration." }, { status: 401 });
  }
  if (!isStoreAdmin(user)) {
    return NextResponse.json({ error: "You are not authorized to manage this store." }, { status: 403 });
  }
  return null;
}
