"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth/client";

export default function AccountNav() {
  const { data, isPending } = authClient.useSession();
  if (isPending) return null;
  if (!data?.user) return <Link href="/login" className="hover:text-blue">Sign in</Link>;
  return (
    <span data-account className="flex items-center gap-4">
      <Link href="/diagrams" className="hover:text-blue">My diagrams</Link>
      <span className="max-w-[10rem] truncate text-pencil max-md:hidden">{data.user.name || data.user.email}</span>
      {/* phones have no room for it here; My diagrams has it too */}
      <button onClick={() => authClient.signOut()} className="cursor-pointer hover:text-blue max-sm:hidden">Sign out</button>
    </span>
  );
}
