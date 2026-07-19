import { DbClient } from './db-client';

export interface UserRow {
  id: number;
  email: string;
  full_name: string;
  status: string;
  created_at: Date;
}

/**
 * Repository pattern: domain-level query methods over the raw DbClient.
 * Tests read like requirements ("find the user by email") instead of SQL.
 */
export class UserRepository {
  constructor(private readonly db: DbClient) {}

  async findByEmail(email: string): Promise<UserRow | undefined> {
    return this.db.queryOne<UserRow>('SELECT * FROM users WHERE email = $1', [email]);
  }

  async countByStatus(status: string): Promise<number> {
    const row = await this.db.queryOne<{ count: string }>(
      'SELECT COUNT(*) AS count FROM users WHERE status = $1',
      [status],
    );
    return Number(row?.count ?? 0);
  }

  /** Test-data seeding helper — used in beforeEach, cleaned up in afterEach. */
  async insertUser(email: string, fullName: string, status = 'active'): Promise<UserRow> {
    const row = await this.db.queryOne<UserRow>(
      `INSERT INTO users (email, full_name, status)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [email, fullName, status],
    );
    if (!row) throw new Error('INSERT ... RETURNING produced no row');
    return row;
  }

  async deleteByEmail(email: string): Promise<void> {
    await this.db.query('DELETE FROM users WHERE email = $1', [email]);
  }
}
