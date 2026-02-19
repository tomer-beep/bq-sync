#!/bin/bash

JOB_NAME="bq-rds-sync-test-$(date +%s)"
NAMESPACE="staging"
CRONJOB="bq-rds-sync"

echo "Creating job: $JOB_NAME"
kubectl create job --from=cronjob/$CRONJOB $JOB_NAME -n $NAMESPACE

echo "Waiting for pod to start..."
kubectl wait --for=condition=Ready pod -l job-name=$JOB_NAME -n $NAMESPACE --timeout=60s 2>/dev/null

POD=$(kubectl get pods -n $NAMESPACE -l job-name=$JOB_NAME -o jsonpath='{.items[0].metadata.name}')
echo "Following logs for pod: $POD"
kubectl logs -f -n $NAMESPACE $POD
