import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import {
  COLOMBIA_DEPARTMENTS,
  departmentKeys,
  normalizePlaceName,
} from './colombia-departments.js';

export type Department = {
  code: string;
  name: string;
  capital: string;
};

type DepartmentRow = Department;

const CREATE_DEPARTMENTS_SQL = `
  CREATE TABLE IF NOT EXISTS departments (
    code text PRIMARY KEY CHECK (code ~ '^[0-9]{2}$'),
    name text NOT NULL,
    capital text NOT NULL,
    name_key text NOT NULL UNIQUE,
    capital_key text NOT NULL,
    alias_keys text[] NOT NULL
  )
`;

const UPSERT_DEPARTMENT_SQL = `
  INSERT INTO departments (
    code,
    name,
    capital,
    name_key,
    capital_key,
    alias_keys
  )
  VALUES ($1, $2, $3, $4, $5, $6::text[])
  ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    capital = EXCLUDED.capital,
    name_key = EXCLUDED.name_key,
    capital_key = EXCLUDED.capital_key,
    alias_keys = EXCLUDED.alias_keys
`;

const DELETE_STALE_DEPARTMENTS_SQL = `
  DELETE FROM departments
  WHERE NOT (code = ANY($1::text[]))
`;

const SELECT_DEPARTMENTS_SQL = `
  SELECT code, name, capital
  FROM departments
  ORDER BY name_key, code
`;

const LOOKUP_DEPARTMENTS_SQL = `
  SELECT code, name, capital
  FROM departments
  WHERE name_key = $1
     OR capital_key = $1
     OR $1 = ANY(alias_keys)
  ORDER BY name_key, code
`;

@Injectable()
export class DepartmentsService {
  constructor(private readonly database: DatabaseService) {}

  async list(): Promise<Department[]> {
    const result = await this.database.query<DepartmentRow>(
      SELECT_DEPARTMENTS_SQL,
    );
    return result.rows;
  }

  async lookup(term: string): Promise<Department[]> {
    const key = normalizePlaceName(term);
    if (key.length === 0) {
      return [];
    }

    const result = await this.database.query<DepartmentRow>(
      LOOKUP_DEPARTMENTS_SQL,
      [key],
    );
    return result.rows;
  }

  async seed(): Promise<number> {
    await this.database.query(CREATE_DEPARTMENTS_SQL);

    for (const department of COLOMBIA_DEPARTMENTS) {
      const keys = departmentKeys(department);
      await this.database.query(UPSERT_DEPARTMENT_SQL, [
        department.code,
        department.name,
        department.capital,
        keys.nameKey,
        keys.capitalKey,
        keys.aliasKeys,
      ]);
    }

    await this.database.query(DELETE_STALE_DEPARTMENTS_SQL, [
      COLOMBIA_DEPARTMENTS.map((department) => department.code),
    ]);

    return COLOMBIA_DEPARTMENTS.length;
  }
}
