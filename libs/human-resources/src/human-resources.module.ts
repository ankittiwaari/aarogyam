import { Module } from '@nestjs/common';
import { HumanResourcesService } from './human-resources.service';

@Module({
  providers: [HumanResourcesService],
  exports: [HumanResourcesService],
})
export class HumanResourcesModule {}
