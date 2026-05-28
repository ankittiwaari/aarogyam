import { Module } from '@nestjs/common';
import { PatientEngagementService } from './patient-engagement.service';

@Module({
  providers: [PatientEngagementService],
  exports: [PatientEngagementService],
})
export class PatientEngagementModule {}
