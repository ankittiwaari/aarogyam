import { Test, TestingModule } from '@nestjs/testing';
import { IdentityAndAccessService } from './identity-and-access.service';

describe('IdentityAndAccessService', () => {
  let service: IdentityAndAccessService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IdentityAndAccessService],
    }).compile();

    service = module.get<IdentityAndAccessService>(IdentityAndAccessService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
