import { Module } from '@nestjs/common';
import { SupplyChainService } from './supply-chain.service';

@Module({
  providers: [SupplyChainService],
  exports: [SupplyChainService],
})
export class SupplyChainModule {}
