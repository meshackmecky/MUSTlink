import { Module } from '@nestjs/common';
import { BackupService } from './backup.service';
import { BackupController } from './backup.controller';
import { BackupCronService } from './backup-cron.service';

@Module({
  providers: [BackupService, BackupCronService],
  controllers: [BackupController],
  exports: [BackupService],
})
export class BackupModule {}