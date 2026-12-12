import { canEnableInstantBooking } from '../bookings/instant-booking.js';

/**
 * Starting review state of a new listing. Verified, active owners publish
 * directly; everyone else waits for admin review. Drafts stay drafts.
 */
export function initialListingStatus(input: {
  requestedStatus?: string | null | undefined;
  ownerVerificationStatus?: string | null | undefined;
  ownerAccountStatus?: string | null | undefined;
}): 'draft' | 'approved' | 'pending' {
  if (input.requestedStatus === 'draft') return 'draft';
  return canEnableInstantBooking(input.ownerVerificationStatus, input.ownerAccountStatus) ? 'approved' : 'pending';
}
