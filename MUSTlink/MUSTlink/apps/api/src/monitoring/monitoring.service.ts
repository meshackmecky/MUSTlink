import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import * as client from 'prom-client';

@Injectable()
export class MonitoringService {
  private register: client.Registry;
  public httpRequestDuration: client.Histogram;

  constructor(private prisma: PrismaService) {
    this.register = new client.Registry();
    client.collectDefaultMetrics({ register: this.register });
    this.httpRequestDuration = new client.Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status'],
      buckets: [0.1, 0.5, 1, 2, 5],
    });
    this.register.registerMetric(this.httpRequestDuration);
  }

  async getMetrics(): Promise<string> {
    return this.register.metrics();
  }

  async recordSystemMetric(metric: string, value: number) {
    await this.prisma.systemMetrics.create({
      data: { metric, value },
    });
  }
}