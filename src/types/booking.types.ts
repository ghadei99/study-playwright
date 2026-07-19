/** Types for the Restful Booker API (https://restful-booker.herokuapp.com/apidoc). */

// Type aliases (not interfaces) on purpose: aliases satisfy
// Record<string, unknown>, which Playwright's toMatchObject expects.
export type BookingDates = {
  checkin: string; // yyyy-mm-dd
  checkout: string; // yyyy-mm-dd
};

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
};

export type BookingCreatedResponse = {
  bookingid: number;
  booking: Booking;
};
