import { test, expect } from '../../src/fixtures/test-fixtures';
import { env } from '../../src/config/env';
import { uniqueEmail } from '../../src/utils/data-generator';

/**
 * DB tests — validate data at the database layer through the repository
 * pattern. Typical real-world uses:
 *  - Verify a UI/API action actually persisted the right rows.
 *  - Validate migrations, constraints, triggers, computed columns.
 *  - Seed data as test setup far faster than clicking through the UI.
 *
 * The whole file is skipped unless DB_ENABLED=true so the suite stays green
 * on machines without Postgres. See README for a docker one-liner + schema.
 */
test.skip(!env.DB_ENABLED, 'DB tests disabled — set DB_ENABLED=true and start Postgres to run them');

test.describe('users table', () => {
  const email = uniqueEmail('dbtest');

  test.afterEach(async ({ users }) => {
    await users.deleteByEmail(email); // always clean up seeded data
  });

  test('inserted user can be read back with correct defaults', async ({ users }) => {
    const inserted = await users.insertUser(email, 'DB Test User');

    const found = await users.findByEmail(email);
    expect(found).toBeDefined();
    expect(found?.id).toBe(inserted.id);
    expect(found?.status).toBe('active');
    expect(found?.created_at).toBeInstanceOf(Date);
  });

  test('countByStatus reflects newly inserted rows', async ({ users }) => {
    const before = await users.countByStatus('active');
    await users.insertUser(email, 'DB Count User');

    const after = await users.countByStatus('active');
    expect(after).toBe(before + 1);
  });

  test('duplicate email violates the unique constraint', async ({ users }) => {
    await users.insertUser(email, 'First');

    await expect(users.insertUser(email, 'Second')).rejects.toThrow(/unique/i);
  });
});
