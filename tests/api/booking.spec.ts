import { test, expect } from '../../src/fixtures/test-fixtures';
import { buildBooking } from '../../src/utils/data-generator';

/**
 * API tests — full CRUD against the public Restful Booker API.
 *
 * Patterns shown:
 *  - Service client (bookingApi fixture) hides all HTTP details.
 *  - Data builder (buildBooking) generates unique data per run.
 *  - Each test creates the state it needs and cleans up after itself.
 */
test.describe('Booking API', () => {
  test('GET /booking returns a non-empty list of ids @smoke', async ({ bookingApi }) => {
    const ids = await bookingApi.getBookingIds();

    expect(ids.length).toBeGreaterThan(0);
    expect(ids[0]).toHaveProperty('bookingid');
  });

  test('POST /booking creates a booking that can be read back', async ({ bookingApi }) => {
    const booking = buildBooking();

    const created = await bookingApi.createBooking(booking);
    expect(created.bookingid).toBeGreaterThan(0);
    expect(created.booking).toMatchObject(booking);

    const fetched = await bookingApi.getBooking(created.bookingid);
    expect(fetched.firstname).toBe(booking.firstname);
    expect(fetched.bookingdates).toEqual(booking.bookingdates);
  });

  test('PUT /booking/:id updates an existing booking', async ({ bookingApi }) => {
    const created = await bookingApi.createBooking(buildBooking());
    const token = await bookingApi.createToken();

    const updated = await bookingApi.updateBooking(
      created.bookingid,
      buildBooking({ firstname: 'Updated', totalprice: 999 }),
      token,
    );

    expect(updated.firstname).toBe('Updated');
    expect(updated.totalprice).toBe(999);
  });

  test('DELETE /booking/:id removes the booking', async ({ bookingApi, request }) => {
    const created = await bookingApi.createBooking(buildBooking());
    const token = await bookingApi.createToken();

    const response = await bookingApi.deleteBooking(created.bookingid, token);
    expect(response.status()).toBe(201); // Restful Booker returns 201 for delete

    const getAfterDelete = await request.get(`/booking/${created.bookingid}`);
    expect(getAfterDelete.status()).toBe(404);
  });
});
