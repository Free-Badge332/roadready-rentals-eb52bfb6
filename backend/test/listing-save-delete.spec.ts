import { describe, expect, it, vi } from 'vitest';
import { ListingsService } from '../src/listings/listings.service.js';
import { listings } from '../src/database/schema/index.js';
import type { ScopedDatabaseService } from '../src/database/scoped-database.service.js';

const ownerId = 'b0000000-0000-4000-8000-000000000002';
const listingId = 'a0000000-0000-4000-8000-000000000001';
const row = { id: listingId, ownerId, status: 'approved', price: '100', createdAt: new Date(), images: ['data:image/jpeg;base64,photo'] };
function setup(results: unknown[][]) {
  const tx: any = {
    select: vi.fn().mockReturnThis(), from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(), limit: vi.fn(), for: vi.fn().mockResolvedValue([row]),
    update: vi.fn().mockReturnThis(), set: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(), values: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(), returning: vi.fn().mockResolvedValue([row]),
  };
  for (const result of results) tx.limit.mockResolvedValueOnce(result);
  const scoped = { withUserContext: vi.fn(async (_id: string, cb: any) => cb(tx)) } as unknown as ScopedDatabaseService;
  return { tx, service: new ListingsService(scoped) };
}
describe('Owner saves and admin removal', () => {
  it('saves verified, active owner edits without review', async () => {
    const { service, tx } = setup([[row], [{ verificationStatus: 'verified', accountStatus: 'active' }]]);
    await service.updateListing(ownerId, listingId, { price: 200, status: 'pending' });
    expect(tx.set).toHaveBeenCalledWith({ price: '200', status: 'approved' });
  });
  it.each(['pending', 'rejected'])('does not let an unverified owner self-approve a %s listing', async (status) => {
    const { service, tx } = setup([[{ ...row, status }], [{ verificationStatus: 'pending', accountStatus: 'active' }]]);
    await service.updateListing(ownerId, listingId, { status: 'approved' });
    expect(tx.set).toHaveBeenCalledWith({ status: 'pending' });
  });
  it('blocks suspended owners from directly editing approved listings', async () => {
    const { service, tx } = setup([[row], [{ verificationStatus: 'verified', accountStatus: 'suspended' }]]);
    await expect(service.updateListing(ownerId, listingId, { price: 200 })).rejects.toMatchObject({ status: 403 });
    expect(tx.update).not.toHaveBeenCalled();
  });
  it('blocks unverified owners from enabling instant booking through ordinary edits', async () => {
    const { service, tx } = setup([[{ ...row, status: 'draft' }], [{ verificationStatus: 'pending', accountStatus: 'active' }]]);
    await expect(service.updateListing(ownerId, listingId, { instant_booking: true })).rejects.toMatchObject({ status: 403 });
    expect(tx.update).not.toHaveBeenCalled();
  });
  it('permanently removes the listing row and embedded images for admin', async () => {
    const { service, tx } = setup([[row], []]);
    await expect(service.deleteListing(ownerId, listingId, true)).resolves.toEqual({ success: true, message: 'Listing permanently deleted' });
    expect(tx.for).toHaveBeenCalledWith('update');
    expect(tx.delete).toHaveBeenCalledWith(listings);
    expect(tx.update).not.toHaveBeenCalled();
  });
  it.each(['active', 'completed', 'cancelled'])('protects %s booking history from cascading deletion', async (status) => {
    const { service, tx } = setup([[row], [{ id: 'booking', status }]]);
    await expect(service.deleteListing(ownerId, listingId, true)).rejects.toMatchObject({ response: { error: 'LISTING_HAS_BOOKING_HISTORY' } });
    expect(tx.delete).not.toHaveBeenCalled();
  });
  it('does not report success when deletion is blocked by permissions', async () => {
    const { service, tx } = setup([[row], []]);
    tx.returning.mockResolvedValue([]);
    await expect(service.deleteListing(ownerId, listingId, true)).rejects.toMatchObject({ status: 403 });
  });
  it('keeps owner removal as archival', async () => {
    const { service, tx } = setup([[row], []]);
    await service.deleteListing(ownerId, listingId);
    expect(tx.set).toHaveBeenCalledWith({ status: 'archived', available: false });
    expect(tx.delete).not.toHaveBeenCalled();
  });
  it('does not let another owner remove a listing', async () => {
    const { service, tx } = setup([[row]]);
    await expect(service.deleteListing('c0000000-0000-4000-8000-000000000003', listingId)).rejects.toMatchObject({ status: 403 });
    expect(tx.delete).not.toHaveBeenCalled();
  });
});
