import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_BASE_URL;
const secret = process.env.NEON_AUTH_COOKIE_SECRET;

// null when accounts aren't set up, so the rest of the app still builds and runs without them.
export const auth = baseUrl && secret ? createNeonAuth({ baseUrl, cookies: { secret } }) : null;
