import { Controller, Get } from '@nestjs/common';
import { WarningService } from '../services/warning.service';
import { ok } from '../utils/response';

@Controller('warnings')
export class WarningController {
  constructor(private readonly service: WarningService) {}

  @Get()
  async list() {
    return ok(await this.service.findAll());
  }

  @Get('summary')
  async summary() {
    return ok(await this.service.getSummary());
  }
}
