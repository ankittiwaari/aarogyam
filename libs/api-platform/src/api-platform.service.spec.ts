import { Test, TestingModule } from '@nestjs/testing';
import { ApiPlatformService } from './api-platform.service';

describe('ApiPlatformService', () => {
  let service: ApiPlatformService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ApiPlatformService],
    }).compile();

    service = module.get<ApiPlatformService>(ApiPlatformService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
