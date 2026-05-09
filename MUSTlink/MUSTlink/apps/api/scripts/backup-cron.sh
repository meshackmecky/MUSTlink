#!/bin/sh
# This script runs backup using pg_dump and uploads to S3 every hour
while true; do
  echo "Running database backup..."
  TIMESTAMP=$(date +%Y%m%d%H%M%S)
  FILENAME="mustlink-db-hourly-${TIMESTAMP}.sql.gz"
  PGPASSWORD=$DATABASE_PASSWORD pg_dump -h $DATABASE_HOST -U $DATABASE_USER -d $DATABASE_NAME --clean | gzip > /tmp/$FILENAME
  if [ $? -eq 0 ]; then
    aws s3 cp /tmp/$FILENAME s3://$S3_BACKUP_BUCKET/database-backups/$FILENAME
    rm /tmp/$FILENAME
    echo "Backup uploaded successfully."
  else
    echo "Backup failed."
  fi
  sleep 3600
done