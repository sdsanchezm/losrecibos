import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { DepartmentsService } from './departments.service.js';

async function seedDepartments(): Promise<void> {
  const logger = new Logger('SeedDepartments');
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const count = await app.get(DepartmentsService).seed();
    logger.log(`Seeded ${count} Colombian departments`);
  } finally {
    await app.close();
  }
}

await seedDepartments();
