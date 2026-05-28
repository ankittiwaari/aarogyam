import { Module } from '@nestjs/common';
import { IdentityAndAccessService } from './identity-and-access.service';
import { IdentityAndAccessController } from './identity-and-access.controller';

@Module({
  providers: [IdentityAndAccessService],
  exports: [IdentityAndAccessService],
  controllers: [IdentityAndAccessController],
})
export class IdentityAndAccessModule {}
