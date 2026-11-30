import {
  COLOMBIA_DEPARTMENTS,
  departmentKeys,
  normalizePlaceName,
} from './colombia-departments.js';

describe('normalizePlaceName', () => {
  it('ignores case, accents, and punctuation', () => {
    expect(normalizePlaceName(' Medellín ')).toBe('medellin');
    expect(normalizePlaceName('Bogotá, D.C.')).toBe('bogotadc');
    expect(normalizePlaceName('San José del Guaviare')).toBe(
      'sanjosedelguaviare',
    );
  });
});

describe('COLOMBIA_DEPARTMENTS', () => {
  it('lists the 32 departments and Bogotá, D.C.', () => {
    expect(COLOMBIA_DEPARTMENTS).toHaveLength(33);
    expect(COLOMBIA_DEPARTMENTS.map((department) => department.code)).toContain(
      '11',
    );
  });

  it('uses unique DANE codes and department names', () => {
    const codes = COLOMBIA_DEPARTMENTS.map((department) => department.code);
    const nameKeys = COLOMBIA_DEPARTMENTS.map(
      (department) => departmentKeys(department).nameKey,
    );

    expect(new Set(codes).size).toBe(codes.length);
    expect(new Set(nameKeys).size).toBe(nameKeys.length);
    for (const code of codes) {
      expect(code).toMatch(/^[0-9]{2}$/);
    }
  });

  it('keeps aliases from repeating a department name', () => {
    const nameKeys = new Set(
      COLOMBIA_DEPARTMENTS.map(
        (department) => departmentKeys(department).nameKey,
      ),
    );

    for (const department of COLOMBIA_DEPARTMENTS) {
      for (const alias of department.aliases ?? []) {
        expect(nameKeys.has(normalizePlaceName(alias))).toBe(false);
      }
    }
  });

  it('records Antioquia, Cundinamarca, and Bogotá, D.C.', () => {
    expect(COLOMBIA_DEPARTMENTS).toContainEqual(
      expect.objectContaining({
        code: '05',
        name: 'Antioquia',
        capital: 'Medellín',
      }),
    );
    expect(COLOMBIA_DEPARTMENTS).toContainEqual(
      expect.objectContaining({
        code: '25',
        name: 'Cundinamarca',
        capital: 'Bogotá',
      }),
    );
    expect(COLOMBIA_DEPARTMENTS).toContainEqual(
      expect.objectContaining({
        code: '11',
        name: 'Bogotá, D.C.',
        capital: 'Bogotá',
      }),
    );
  });
});
