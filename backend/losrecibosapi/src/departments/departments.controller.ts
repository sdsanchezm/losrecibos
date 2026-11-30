import { Controller, Get, Query } from '@nestjs/common';
import { DepartmentsService, type Department } from './departments.service.js';
import { LookupDepartmentsQuery } from './lookup-departments.query.js';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departments: DepartmentsService) {}

  @Get()
  find(@Query() query: LookupDepartmentsQuery): Promise<Department[]> {
    const term = query.q?.trim() ?? '';
    if (term.length === 0) {
      return this.departments.list();
    }

    return this.departments.lookup(term);
  }
}
