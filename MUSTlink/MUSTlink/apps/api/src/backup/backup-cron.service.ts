import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BackupService } from './backup.service';

@Injectable()
export class BackupCronService {
  private readonly logger = new Logger(BackupCronService.name);

  constructor(private backupService: BackupService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyBackup() {
    this.logger.log('Starting daily database backup...');
    try {
      await this.backupService.createDatabaseBackup('full');
    } catch (err) {
      this.logger.error('Daily backup failed', err);
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleHourlyIncremental() {
    // For simplicity, do a full backup every hour too; incremental can be implemented with WAL archiving.
    // This can be replaced with real incremental logic if needed.
    try {
      await this.backupService.createDatabaseBackup('incremental');
    } catch (err) {
      this.logger.error('Hourly backup failed', err);
    }
  }

  @Cron(CronExpression.EVERY_WEEK)
  async handleWeeklyMediaBackup() {
    this.logger.log('Starting weekly media backup...');
    try {
      await this.backupService.createMediaBackup();
    } catch (err) {
      this.logger.error('Media backup failed', err);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async handleCleanup() {
    this.logger.log('Running backup cleanup...');
    try {
      await this.backupService.cleanupOldBackups(30);
    } catch (err) {
      this.logger.error('Cleanup failed', err);
    }
  }
}