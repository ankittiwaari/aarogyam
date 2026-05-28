import { Module } from '@nestjs/common';
import { ApiPlatformService } from './api-platform.service';

@Module({
  providers: [ApiPlatformService],
  exports: [ApiPlatformService],
})
export class ApiPlatformModule {}
