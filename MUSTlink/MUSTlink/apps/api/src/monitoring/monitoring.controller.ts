import { Controller, Get, UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('admin/monitoring')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'UNIVERSITY_ADMIN')
export class MonitoringController {
  constructor(private monitoring: MonitoringService) {}

  @Get('metrics')
  async getMetrics() {
    return this.monitoring.getMetrics();
  }
}