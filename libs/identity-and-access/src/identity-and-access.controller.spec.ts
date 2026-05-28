import { Test, TestingModule } from '@nestjs/testing';
import { IdentityAndAccessController } from './identity-and-access.controller';

describe('IdentityAndAccessController', () => {
  let controller: IdentityAndAccessController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IdentityAndAccessController],
    }).compile();

    controller = module.get<IdentityAndAccessController>(IdentityAndAccessController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
