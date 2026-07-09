import { PharmacyService } from './pharmacy.service';
export declare class PharmacyController {
    private readonly pharmacyService;
    constructor(pharmacyService: PharmacyService);
    getHello(): string;
}
