import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// Called by dareserver right after a blog is created, edited, published,
// unpublished or deleted. Every blog-reading page fetches through
// src/lib/api.ts tagged "blogs", so one revalidateTag call clears the home
// page, /writings, /projects, every post page, and the sitemap at once —
// replacing the old hourly `revalidate = 3600` wait with an instant refresh.
export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");

  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  // Next 16 requires a cache-life profile as the second argument. `expire: 0`
  // reproduces the old single-argument behaviour — an immediate, full
  // revalidation — rather than a stale-while-revalidate window.
  revalidateTag("blogs", { expire: 0 });

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
