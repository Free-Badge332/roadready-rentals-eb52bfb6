import { describe, it, expect } from 'vitest';
import { initialListingStatus } from '../src/listings/listing-review.js';

describe('initialListingStatus', () => {
  it('publishes listings from verified, active owners without admin review', () => {
    expect(initialListingStatus({ ownerVerificationStatus: 'verified', ownerAccountStatus: 'active' })).toBe('approved');
  });
  it('sends unverified or suspended owners to admin review', () => {
    expect(initialListingStatus({ ownerVerificationStatus: 'pending', ownerAccountStatus: 'active' })).toBe('pending');
    expect(initialListingStatus({ ownerVerificationStatus: 'verified', ownerAccountStatus: 'suspended' })).toBe('pending');
  });
  it('keeps drafts as drafts', () => {
    expect(initialListingStatus({ requestedStatus: 'draft', ownerVerificationStatus: 'verified' })).toBe('draft');
  });
});
