import { faker } from '@faker-js/faker';
import { Booking } from '../types/booking.types';

/**
 * Test-data builders. Central place for generating realistic, unique data so
 * tests never collide with each other when run in parallel.
 *
 * Pattern: each builder returns valid defaults and accepts overrides, so a
 * test only states the fields it actually cares about.
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const checkin = faker.date.soon({ days: 30 });
  const checkout = faker.date.soon({ days: 10, refDate: checkin });
  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 50, max: 2000 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: toIsoDate(checkin),
      checkout: toIsoDate(checkout),
    },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

export function uniqueEmail(prefix = 'qa'): string {
  return `${prefix}.${Date.now()}.${faker.string.alphanumeric(6)}@example.com`.toLowerCase();
}

function toIsoDate(d: Date): string {
  const iso = d.toISOString().split('T')[0];
  if (!iso) throw new Error('Invalid date');
  return iso;
}
