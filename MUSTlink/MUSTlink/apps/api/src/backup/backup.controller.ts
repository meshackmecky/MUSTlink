import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { BackupService } from './backup.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Backup & Recovery')
@Controller('admin/backup')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'UNIVERSITY_ADMIN')
@ApiBearerAuth()
export class BackupController {
  constructor(private backupService: BackupService) {}

  @Post('database/full')
  async createFullBackup() {
    return this.backupService.createDatabaseBackup('full');
  }

  @Post('database/incremental')
  async createIncrementalBackup() {
    return this.backupService.createDatabaseBackup('incremental');
  }

  @Post('media')
  async createMediaBackup() {
    await this.backupService.createMediaBackup();
    return { message: 'Media backup initiated' };
  }

  @Post('restore/:backupKey')
  async restore(@Param('backupKey') backupKey: string) {
    await this.backupService.restoreDatabase(backupKey);
    return { message: 'Restore completed' };
  }

  @Get('history')
  async getHistory() {
    return this.backupService.getBackupHistory();
  }

  @Post('cleanup')
  async cleanup() {
    await this.backupService.cleanupOldBackups();
    return { message: 'Cleanup completed' };
  }
}