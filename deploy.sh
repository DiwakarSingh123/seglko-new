#!/usr/bin/env bash
# Automated Deployment Script for GCP VM
# Usage: ./deploy.sh <GCP_VM_IP> <USERNAME> [PROJECT_PATH]

GCP_IP=$1
USER=$2
PROJECT_PATH=${3:-"~/seglko-new"}

if [ -z "$GCP_IP" ] || [ -z "$USER" ]; then
  echo "Usage: ./deploy.sh <GCP_VM_IP> <USERNAME> [PROJECT_PATH]"
  echo "Example: ./deploy.sh 34.xxx.xxx.xxx ubuntu"
  exit 1
fi

echo "🚀 Connecting to GCP VM ($USER@$GCP_IP) and deploying..."

ssh "$USER@$GCP_IP" << EOF
  cd $PROJECT_PATH
  git pull origin main
  docker compose down || true
  docker compose up -d --build
  docker image prune -f
  docker ps
EOF

echo "✅ Deployment completed successfully!"
