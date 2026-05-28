import { Test, TestingModule } from '@nestjs/testing';
import { ClinicalDocumentationService } from './clinical-documentation.service';

describe('ClinicalDocumentationService', () => {
  let service: ClinicalDocumentationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClinicalDocumentationService],
    }).compile();

    service = module.get<ClinicalDocumentationService>(ClinicalDocumentationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
