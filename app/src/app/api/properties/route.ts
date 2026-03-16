import { NextResponse } from "next/server";

// This route is not used — property fetching happens client-side
// using the user's access token from the session
export async function GET() {
  return NextResponse.json({ ok: true });
}
