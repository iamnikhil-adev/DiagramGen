import { auth } from "@/lib/auth/server";

const off = async () => Response.json({ message: "Accounts aren’t set up on this server." }, { status: 503 });

export const { GET, POST, PUT, PATCH, DELETE } = auth?.handler() ?? { GET: off, POST: off, PUT: off, PATCH: off, DELETE: off };
