import { Controller, Get } from '@nestjs/common';

@Controller('identity-and-access')
export class IdentityAndAccessController {
  @Get('/')
  getUser() {
    return 'probably user data';
  }
}
