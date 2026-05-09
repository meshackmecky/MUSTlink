import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../../providers/auth_provider.dart';

class BackupScreen extends ConsumerStatefulWidget {
  const BackupScreen({super.key});

  @override
  ConsumerState<BackupScreen> createState() => _BackupScreenState();
}

class _BackupScreenState extends ConsumerState<BackupScreen> {
  List<dynamic> backups = [];
  bool loading = false;

  Future<void> fetchBackups() async {
    final auth = ref.read(authProvider);
    if (auth.accessToken == null) return;
    try {
      final dio = Dio(BaseOptions(
        baseUrl: 'https://api.mustlink.ac.tz',
        headers: {'Authorization': 'Bearer ${auth.accessToken}'},
      ));
      final res = await dio.get('/admin/backup/history');
      setState(() => backups = res.data);
    } catch (e) {
      // handle error
    }
  }

  Future<void> triggerAction(String endpoint) async {
    setState(() => loading = true);
    final auth = ref.read(authProvider);
    final dio = Dio(BaseOptions(
      baseUrl: 'https://api.mustlink.ac.tz',
      headers: {'Authorization': 'Bearer ${auth.accessToken}'},
    ));
    try {
      await dio.post(endpoint);
      await fetchBackups();
    } finally {
      setState(() => loading = false);
    }
  }

  @override
  void initState() {
    super.initState();
    fetchBackups();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Backup Management')),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: loading ? null : () => triggerAction('/admin/backup/database/full'),
                    icon: const Icon(Icons.cloud_upload),
                    label: const Text('Full DB Backup'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: loading ? null : () => triggerAction('/admin/backup/database/incremental'),
                    icon: const Icon(Icons.update),
                    label: const Text('Incremental'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ElevatedButton.icon(
              onPressed: loading ? null : () => triggerAction('/admin/backup/media'),
              icon: const Icon(Icons.folder_copy),
              label: const Text('Sync Media'),
            ),
            const SizedBox(height: 24),
            const Text('Backup History', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
            Expanded(
              child: ListView.builder(
                itemCount: backups.length,
                itemBuilder: (context, index) {
                  final backup = backups[index];
                  return ListTile(
                    title: Text('${backup['type']} - ${backup['status']}'),
                    subtitle: Text('${backup['startedAt']}'),
                    trailing: backup['status'] == 'COMPLETED'
                        ? IconButton(
                            icon: const Icon(Icons.restore),
                            onPressed: () {
                              final key = backup['location'].split('/').last;
                              triggerAction('/admin/backup/restore/$key');
                            },
                          )
                        : null,
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}