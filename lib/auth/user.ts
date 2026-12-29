import { auth } from "./server";

/** The signed-in person's id, or null. */
export async function currentUserId(): Promise<string | null> {
  if (!auth) return null;
  const { data } = await auth.getSession();
  return data?.user?.id ?? null;
}
