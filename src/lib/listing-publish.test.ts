import { describe, it, expect } from "vitest";
import { canAutoPublish } from "./listing-publish";

const base = { callerId: "u1", ownerId: "u1", listingStatus: "pending", verificationStatus: "verified", accountStatus: "active" };
describe("canAutoPublish", () => {
  it("publishes a verified, active owner's own pending listing", () => expect(canAutoPublish(base)).toBe(true));
  it("keeps unverified owners in admin review", () => expect(canAutoPublish({ ...base, verificationStatus: "pending" })).toBe(false));
  it("keeps suspended owners in admin review", () => expect(canAutoPublish({ ...base, accountStatus: "suspended" })).toBe(false));
  it("refuses listings owned by someone else", () => expect(canAutoPublish({ ...base, ownerId: "u2" })).toBe(false));
  it("ignores drafts and rejected listings", () => {
    expect(canAutoPublish({ ...base, listingStatus: "draft" })).toBe(false);
    expect(canAutoPublish({ ...base, listingStatus: "rejected" })).toBe(false);
  });
});
