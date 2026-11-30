import type { DepartmentsService } from './departments.service.js';
import { DepartmentsController } from './departments.controller.js';

describe('DepartmentsController', () => {
  const antioquia = {
    code: '05',
    name: 'Antioquia',
    capital: 'Medellín',
  };

  function controllerWith(departments: {
    list: ReturnType<typeof vi.fn>;
    lookup: ReturnType<typeof vi.fn>;
  }) {
    return new DepartmentsController(
      departments as unknown as DepartmentsService,
    );
  }

  it('lists every department when no query is present', async () => {
    const departments = {
      list: vi.fn().mockResolvedValue([antioquia]),
      lookup: vi.fn(),
    };
    const controller = controllerWith(departments);

    await expect(controller.find({})).resolves.toEqual([antioquia]);
    expect(departments.lookup).not.toHaveBeenCalled();
  });

  it('looks up a department or capital from q', async () => {
    const departments = {
      list: vi.fn(),
      lookup: vi.fn().mockResolvedValue([antioquia]),
    };
    const controller = controllerWith(departments);

    await expect(controller.find({ q: ' medellin ' })).resolves.toEqual([
      antioquia,
    ]);
    expect(departments.lookup).toHaveBeenCalledWith('medellin');
  });
});
