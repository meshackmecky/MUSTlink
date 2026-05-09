'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';
import GlassCard from '@/components/GlassCard';
import { format } from 'date-fns';
import { 
  CloudArrowUpIcon, 
  ArrowPathIcon, 
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface BackupLogEntry {
  id: string;
  type: string;
  status: string;
  sizeBytes: number;
  location: string;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export default function BackupPage() {
  const { accessToken } = useAuth();
  const [backups, setBackups] = useState<BackupLogEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/admin/backup/history', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setBackups(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (accessToken) fetchHistory();
  }, [accessToken]);

  const handleAction = async (endpoint: string) => {
    setLoading(true);
    try {
      await axios.post(endpoint, {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      fetchHistory();
    } catch (err) {
      alert('Action failed');
    } finally {
      setLoading(false);
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'FAILED': return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'IN_PROGRESS': return <ClockIcon className="w-5 h-5 text-yellow-500 animate-pulse" />;
      default: return <ClockIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Backup & Recovery</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <CloudArrowUpIcon className="w-6 h-6 text-primary" />
            <h3 className="font-semibold">Database Backup</h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleAction('/api/admin/backup/database/full')}
              disabled={loading}
              className="flex-1 bg-primary text-white p-2 rounded-lg hover:bg-primary/90"
            >
              Full Backup
            </button>
            <button
              onClick={() => handleAction('/api/admin/backup/database/incremental')}
              disabled={loading}
              className="flex-1 bg-secondary text-white p-2 rounded-lg hover:bg-secondary/90"
            >
              Incremental
            </button>
          </div>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <ArrowPathIcon className="w-6 h-6 text-primary" />
            <h3 className="font-semibold">Media Backup</h3>
          </div>
          <button
            onClick={() => handleAction('/api/admin/backup/media')}
            disabled={loading}
            className="w-full bg-primary text-white p-2 rounded-lg hover:bg-primary/90"
          >
            Sync Media Files
          </button>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <TrashIcon className="w-6 h-6 text-primary" />
            <h3 className="font-semibold">Cleanup</h3>
          </div>
          <button
            onClick={() => handleAction('/api/admin/backup/cleanup')}
            disabled={loading}
            className="w-full bg-red-500 text-white p-2 rounded-lg hover:bg-red-600"
          >
            Remove Old Backups
          </button>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <h2 className="text-xl font-semibold mb-4">Backup History</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="pb-2">Type</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Size</th>
                <th className="pb-2">Location</th>
                <th className="pb-2">Started</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {backups.map(backup => (
                <tr key={backup.id} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="py-2">{backup.type}</td>
                  <td className="py-2 flex items-center gap-1">{statusIcon(backup.status)} {backup.status}</td>
                  <td className="py-2">{backup.sizeBytes ? `${(backup.sizeBytes / 1024 / 1024).toFixed(2)} MB` : '-'}</td>
                  <td className="py-2 text-xs truncate max-w-[200px]">{backup.location || '-'}</td>
                  <td className="py-2">{format(new Date(backup.startedAt), 'MMM dd, HH:mm')}</td>
                  <td className="py-2">
                    {backup.status === 'COMPLETED' && backup.location && (
                      <button
                        onClick={() => handleAction(`/api/admin/backup/restore/${encodeURIComponent(backup.location.split('/').pop()!)}`)}
                        className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                      >
                        Restore
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}