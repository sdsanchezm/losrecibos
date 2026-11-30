import type { DatabaseService } from '../database/database.service.js';
import { COLOMBIA_DEPARTMENTS } from './colombia-departments.js';
import { DepartmentsService } from './departments.service.js';

function databaseMock() {
  return {
    query: vi.fn().mockResolvedValue({ rows: [] }),
  } as unknown as DatabaseService & { query: ReturnType<typeof vi.fn> };
}

describe('DepartmentsService', () => {
  it('lists departments in stored order', async () => {
    const database = databaseMock();
    database.query.mockResolvedValue({
      rows: [{ code: '05', name: 'Antioquia', capital: 'Medellín' }],
    });
    const service = new DepartmentsService(database);

    await expect(service.list()).resolves.toEqual([
      { code: '05', name: 'Antioquia', capital: 'Medellín' },
    ]);
    expect(database.query).toHaveBeenCalledWith(
      expect.stringContaining('FROM departments'),
    );
  });

  it('looks up a department or capital by a normalized name', async () => {
    const database = databaseMock();
    database.query.mockResolvedValue({
      rows: [
        { code: '11', name: 'Bogotá, D.C.', capital: 'Bogotá' },
        { code: '25', name: 'Cundinamarca', capital: 'Bogotá' },
      ],
    });
    const service = new DepartmentsService(database);

    await expect(service.lookup(' Bogotá ')).resolves.toEqual([
      { code: '11', name: 'Bogotá, D.C.', capital: 'Bogotá' },
      { code: '25', name: 'Cundinamarca', capital: 'Bogotá' },
    ]);
    expect(database.query).toHaveBeenCalledWith(
      expect.stringContaining('capital_key'),
      ['bogota'],
    );
  });

  it('returns no rows for a blank lookup without querying', async () => {
    const database = databaseMock();
    const service = new DepartmentsService(database);

    await expect(service.lookup('   ')).resolves.toEqual([]);
    expect(database.query).not.toHaveBeenCalled();
  });

  it('upserts every department and removes codes outside the seed', async () => {
    const database = databaseMock();
    const service = new DepartmentsService(database);

    await expect(service.seed()).resolves.toBe(COLOMBIA_DEPARTMENTS.length);

    const statements = database.query.mock.calls.map((call) => String(call[0]));
    expect(statements[0]).toContain('CREATE TABLE IF NOT EXISTS departments');
    expect(statements.at(-1)).toContain('DELETE FROM departments');

    const upserts = database.query.mock.calls.filter((call) =>
      String(call[0]).includes('INSERT INTO departments'),
    );
    expect(upserts).toHaveLength(COLOMBIA_DEPARTMENTS.length);
    expect(upserts[0]?.[1]).toEqual([
      '05',
      'Antioquia',
      'Medellín',
      'antioquia',
      'medellin',
      [],
    ]);
    expect(database.query.mock.calls.at(-1)?.[1]).toEqual([
      COLOMBIA_DEPARTMENTS.map((department) => department.code),
    ]);
  });
});
