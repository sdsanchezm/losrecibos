export type ColombiaDepartment = {
  code: string;
  name: string;
  capital: string;
  aliases?: readonly string[];
};

/**
 * DANE department codes for the 32 departments and Bogotá, D.C.
 * Cundinamarca's capital is Bogotá, which is also the Capital District.
 */
export const COLOMBIA_DEPARTMENTS: readonly ColombiaDepartment[] = [
  { code: '05', name: 'Antioquia', capital: 'Medellín' },
  { code: '08', name: 'Atlántico', capital: 'Barranquilla' },
  {
    code: '11',
    name: 'Bogotá, D.C.',
    capital: 'Bogotá',
    aliases: ['Distrito Capital'],
  },
  {
    code: '13',
    name: 'Bolívar',
    capital: 'Cartagena de Indias',
    aliases: ['Cartagena'],
  },
  { code: '15', name: 'Boyacá', capital: 'Tunja' },
  { code: '17', name: 'Caldas', capital: 'Manizales' },
  { code: '18', name: 'Caquetá', capital: 'Florencia' },
  { code: '19', name: 'Cauca', capital: 'Popayán' },
  { code: '20', name: 'Cesar', capital: 'Valledupar' },
  { code: '23', name: 'Córdoba', capital: 'Montería' },
  { code: '25', name: 'Cundinamarca', capital: 'Bogotá' },
  { code: '27', name: 'Chocó', capital: 'Quibdó' },
  { code: '41', name: 'Huila', capital: 'Neiva' },
  { code: '44', name: 'La Guajira', capital: 'Riohacha' },
  { code: '47', name: 'Magdalena', capital: 'Santa Marta' },
  { code: '50', name: 'Meta', capital: 'Villavicencio' },
  { code: '52', name: 'Nariño', capital: 'Pasto' },
  {
    code: '54',
    name: 'Norte de Santander',
    capital: 'Cúcuta',
    aliases: ['San José de Cúcuta'],
  },
  { code: '63', name: 'Quindío', capital: 'Armenia' },
  { code: '66', name: 'Risaralda', capital: 'Pereira' },
  { code: '68', name: 'Santander', capital: 'Bucaramanga' },
  { code: '70', name: 'Sucre', capital: 'Sincelejo' },
  { code: '73', name: 'Tolima', capital: 'Ibagué' },
  {
    code: '76',
    name: 'Valle del Cauca',
    capital: 'Cali',
    aliases: ['Santiago de Cali'],
  },
  { code: '81', name: 'Arauca', capital: 'Arauca' },
  { code: '85', name: 'Casanare', capital: 'Yopal' },
  { code: '86', name: 'Putumayo', capital: 'Mocoa' },
  {
    code: '88',
    name: 'Archipiélago de San Andrés, Providencia y Santa Catalina',
    capital: 'San Andrés',
    aliases: ['San Andrés y Providencia'],
  },
  { code: '91', name: 'Amazonas', capital: 'Leticia' },
  { code: '94', name: 'Guainía', capital: 'Inírida' },
  { code: '95', name: 'Guaviare', capital: 'San José del Guaviare' },
  { code: '97', name: 'Vaupés', capital: 'Mitú' },
  { code: '99', name: 'Vichada', capital: 'Puerto Carreño' },
];

export function normalizePlaceName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export function departmentKeys(department: ColombiaDepartment): {
  nameKey: string;
  capitalKey: string;
  aliasKeys: string[];
} {
  const nameKey = normalizePlaceName(department.name);
  const capitalKey = normalizePlaceName(department.capital);
  const seen = new Set([nameKey, capitalKey]);
  const aliasKeys: string[] = [];

  for (const alias of department.aliases ?? []) {
    const key = normalizePlaceName(alias);
    if (key.length > 0 && !seen.has(key)) {
      seen.add(key);
      aliasKeys.push(key);
    }
  }

  return { nameKey, capitalKey, aliasKeys };
}
