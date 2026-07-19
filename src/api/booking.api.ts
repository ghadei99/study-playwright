import { APIRequestContext, APIResponse } from '@playwright/test';
import { ApiClient } from './api-client';
import { env } from '../config/env';
import { Booking, BookingCreatedResponse } from '../types/booking.types';

/**
 * Service client for the Restful Booker API.
 *
 * Pattern: one client class per service/resource. Tests call business-level
 * methods (createBooking) and never build URLs or headers themselves.
 */
export class BookingApi extends ApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  /** Restful Booker uses a token in a Cookie header for write operations. */
  async createToken(): Promise<string> {
    const response = await this.post('/auth', {
      username: env.API_USERNAME,
      password: env.API_PASSWORD,
    });
    const body = await this.expectJson<{ token: string }>(response);
    return body.token;
  }

  async getBookingIds(): Promise<Array<{ bookingid: number }>> {
    const response = await this.get('/booking');
    return this.expectJson(response);
  }

  async getBooking(id: number): Promise<Booking> {
    const response = await this.get(`/booking/${id}`);
    return this.expectJson(response);
  }

  async createBooking(booking: Booking): Promise<BookingCreatedResponse> {
    const response = await this.post('/booking', booking);
    return this.expectJson(response);
  }

  async updateBooking(id: number, booking: Booking, token: string): Promise<Booking> {
    const response = await this.put(`/booking/${id}`, booking, {
      Cookie: `token=${token}`,
    });
    return this.expectJson(response);
  }

  async deleteBooking(id: number, token: string): Promise<APIResponse> {
    return this.delete(`/booking/${id}`, { Cookie: `token=${token}` });
  }
}
