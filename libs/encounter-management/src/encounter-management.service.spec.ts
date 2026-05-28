import { Test, TestingModule } from '@nestjs/testing';
import { EncounterManagementService } from './encounter-management.service';

describe('EncounterManagementService', () => {
  let service: EncounterManagementService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EncounterManagementService],
    }).compile();

    service = module.get<EncounterManagementService>(EncounterManagementService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
