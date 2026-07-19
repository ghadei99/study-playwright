import { Pool, QueryResultRow } from 'pg';
import { env } from '../config/env';

/**
 * Postgres client used for database-layer testing.
 *
 * Industry practices demonstrated:
 *  - Connection pooling (one Pool per worker, closed in fixture teardown).
 *  - Parameterised queries ONLY ($1, $2 ...) — string-concatenated SQL in a
 *    test framework is the same injection risk as in production code.
 *  - Tests never call this directly; they go through repositories
 *    (see user.repository.ts) that expose domain-level methods.
 */
export class DbClient {
  private pool: Pool | null = null;

  connect(): void {
    if (this.pool) return;
    this.pool = new Pool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      database: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      max: 5,
      connectionTimeoutMillis: 5_000,
    });
  }

  async query<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    if (!this.pool) throw new Error('DbClient not connected — call connect() first');
    const result = await this.pool.query<T>(sql, params);
    return result.rows;
  }

  async queryOne<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const rows = await this.query<T>(sql, params);
    return rows[0];
  }

  async close(): Promise<void> {
    await this.pool?.end();
    this.pool = null;
  }
}
