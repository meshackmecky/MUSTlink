#!/bin/sh
# restore.sh - Restore database from S3 backup
if [ -z "$1" ]; then
  echo "Usage: restore.sh <backup-key>"
  exit 1
fi

BACKUP_KEY=$1
aws s3 cp s3://$S3_BACKUP_BUCKET/$BACKUP_KEY /tmp/restore.sql.gz
gunzip -c /tmp/restore.sql.gz | psql -h $DATABASE_HOST -U $DATABASE_USER -d $DATABASE_NAME
rm /tmp/restore.sql.gz
echo "Restore completed."