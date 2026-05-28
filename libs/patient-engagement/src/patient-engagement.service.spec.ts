import { Test, TestingModule } from '@nestjs/testing';
import { PatientEngagementService } from './patient-engagement.service';

describe('PatientEngagementService', () => {
  let service: PatientEngagementService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PatientEngagementService],
    }).compile();

    service = module.get<PatientEngagementService>(PatientEngagementService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
