#!/bin/bash
set -e

IMAGE="179631102513.dkr.ecr.us-east-1.amazonaws.com/bq-rds-sync:latest"
NAMESPACE="staging"
CRONJOB="bq-rds-sync"
JOB_NAME="bq-rds-sync-test-$(date +%s)"

echo "=== Building image ==="
docker build -t bq-rds-sync .

echo "=== Pushing to ECR ==="
docker tag bq-rds-sync:latest $IMAGE
docker push $IMAGE

echo "=== Applying CronJob YAML ==="
kubectl apply -f cronjob.yaml

echo "=== Creating test job: $JOB_NAME ==="
kubectl create job --from=cronjob/$CRONJOB $JOB_NAME -n $NAMESPACE

echo "=== Waiting for pod to start ==="
kubectl wait --for=condition=Ready pod -l job-name=$JOB_NAME -n $NAMESPACE --timeout=60s 2>/dev/null

POD=$(kubectl get pods -n $NAMESPACE -l job-name=$JOB_NAME -o jsonpath='{.items[0].metadata.name}')
echo "=== Following logs for pod: $POD ==="
kubectl logs -f -n $NAMESPACE $POD
