import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { HOSTED_API_URL } from "@/lib/api-client";
import { canAutoPublish } from "@/lib/listing-publish";

/**
 * Publishes a verified owner's new listing without admin review.
 * The hosted API still starts every listing as pending, so after checking the
 * caller's identity and verification here, the moderation account approves it.
 */
export const publishVerifiedListing = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ accessToken: z.string().min(10), listingId: z.string().uuid() }).parse(d))
  .handler(async ({ data }): Promise<{ published: boolean; reason?: string }> => {
    const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const modEmail = process.env["LISTING_MODERATOR_EMAIL"];
    const modPassword = process.env["LISTING_MODERATOR_PASSWORD"];
    if (!url || !key || !modEmail || !modPassword) return { published: false, reason: "not_configured" };

    const asCaller = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
    });
    const { data: userData, error: userErr } = await asCaller.auth.getUser(data.accessToken);
    if (userErr || !userData.user) return { published: false, reason: "unauthorized" };
    const callerId = userData.user.id;

    const [{ data: profile }, { data: listing }] = await Promise.all([
      asCaller.from("profiles").select("verification_status, account_status").eq("id", callerId).maybeSingle(),
      asCaller.from("listings").select("owner_id, status").eq("id", data.listingId).maybeSingle(),
    ]);
    const p = profile as { verification_status?: string; account_status?: string } | null;
    const l = listing as { owner_id?: string; status?: string } | null;
    if (!canAutoPublish({
      callerId,
      ownerId: l?.owner_id ?? null,
      listingStatus: l?.status ?? null,
      verificationStatus: p?.verification_status ?? null,
      accountStatus: p?.account_status ?? null,
    })) return { published: false, reason: "needs_review" };

    const mod = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: session, error: signErr } = await mod.auth.signInWithPassword({ email: modEmail, password: modPassword });
    if (signErr || !session.session) {
      console.error("Moderator sign-in failed:", signErr?.message);
      return { published: false, reason: "moderator_unavailable" };
    }
    const res = await fetch(`${HOSTED_API_URL}/api/v1/listings/${data.listingId}/moderate`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.session.access_token}` },
      body: JSON.stringify({ status: "approved" }),
    });
    await mod.auth.signOut().catch(() => {});
    if (!res.ok) {
      console.error("Auto-publish failed:", res.status, (await res.text()).slice(0, 300));
      return { published: false, reason: "moderation_failed" };
    }
    return { published: true };
  });
