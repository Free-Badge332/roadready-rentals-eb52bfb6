/** A verified, active owner's pending listing may be published without admin review. */
export function canAutoPublish(input: {
  callerId: string;
  ownerId?: string | null;
  listingStatus?: string | null;
  verificationStatus?: string | null;
  accountStatus?: string | null;
}): boolean {
  return (
    !!input.callerId &&
    input.ownerId === input.callerId &&
    input.listingStatus === "pending" &&
    input.verificationStatus === "verified" &&
    (input.accountStatus ?? "active") === "active"
  );
}
