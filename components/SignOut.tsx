"use client";

import { authClient } from "@/lib/auth/client";

/** Signs out and goes home, for pages that need an account. */
export default function SignOut() {
  return (
    <button onClick={() => authClient.signOut().then(() => location.assign("/"))} className="cursor-pointer hover:text-blue">
      Sign out
    </button>
  );
}
