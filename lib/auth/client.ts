"use client";

import { createAuthClient } from "@neon/auth/next";

export const authClient = createAuthClient(); // talks to /api/auth on this site
