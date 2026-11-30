import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getSanityWriteClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

type CustomerProfile = {
  _id: string;
  clerkUserId: string;
};

export async function POST() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in before saving your account." },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const primaryEmail = user.primaryEmailAddress?.emailAddress?.trim().toLowerCase();
  if (!primaryEmail) {
    return NextResponse.json(
      { error: "Add an email address to your account before continuing." },
      { status: 422, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const name =
    user.fullName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    primaryEmail.split("@")[0];
  const now = new Date().toISOString();

  try {
    const client = getSanityWriteClient();
    const existingCustomer = await client.fetch<CustomerProfile | null>(
      `*[_type == "customer" && clerkUserId == $clerkUserId][0]{_id, clerkUserId}`,
      { clerkUserId: user.id },
    );

    if (existingCustomer) {
      await client
        .patch(existingCustomer._id)
        .set({
          name,
          email: primaryEmail,
          emailVerified:
            user.primaryEmailAddress?.verification?.status === "verified",
          lastSignedInAt: now,
        })
        .commit();
    } else {
      await client.create({
        _type: "customer",
        clerkUserId: user.id,
        name,
        email: primaryEmail,
        emailVerified:
          user.primaryEmailAddress?.verification?.status === "verified",
        createdAt: now,
        lastSignedInAt: now,
      });
    }

    return NextResponse.json(
      { saved: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Customer profile could not be saved to Sanity:", error);
    return NextResponse.json(
      {
        error:
          "Your account was created with the sign-in provider, but the store profile could not be saved. Check the Sanity write-token configuration and try again.",
      },
      { status: 503, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
