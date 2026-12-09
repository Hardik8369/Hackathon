import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';

@Public()
@Controller('health')
export class AppController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
