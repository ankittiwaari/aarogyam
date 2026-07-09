"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const pharmacy_module_1 = require("./pharmacy.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(pharmacy_module_1.PharmacyModule);
    await app.listen(process.env.port ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map