"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function AccountNav() {
  const { data, isPending } = authClient.useSession();
  if (isPending) return null;
  if (!data?.user) return <Link href="/login" className="hover:text-blue">Sign in</Link>;
  return (
    <span className="flex items-center gap-3">
      <span className="max-w-[10rem] truncate text-pencil max-sm:hidden">{data.user.name || data.user.email}</span>
      <button onClick={() => authClient.signOut()} className="cursor-pointer hover:text-blue">Sign out</button>
    </span>
  );
}
