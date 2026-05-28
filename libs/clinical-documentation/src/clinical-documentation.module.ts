import { Module } from '@nestjs/common';
import { ClinicalDocumentationService } from './clinical-documentation.service';

@Module({
  providers: [ClinicalDocumentationService],
  exports: [ClinicalDocumentationService],
})
export class ClinicalDocumentationModule {}
