import { Module } from '@nestjs/common';
import { EncounterManagementService } from './encounter-management.service';

@Module({
  providers: [EncounterManagementService],
  exports: [EncounterManagementService],
})
export class EncounterManagementModule {}
