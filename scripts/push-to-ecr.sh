#!/bin/bash
set -e

# Configurable variables
AWS_REGION="us-east-1"
ACCOUNT_ID="470091195908"
REPO_NAME="new-arsenal"
ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO_NAME"

# Prompt user for input
read -p "Enter local image name (default: my-app): " LOCAL_IMAGE_NAME
LOCAL_IMAGE_NAME=${LOCAL_IMAGE_NAME:-my-app}

read -p "Enter image tag (default: latest): " LOCAL_TAG
LOCAL_TAG=${LOCAL_TAG:-latest}

echo "🔑 Logging in to ECR..."
aws ecr get-login-password --region $AWS_REGION | \
  docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com

echo "🏷️ Tagging local image '$LOCAL_IMAGE_NAME:$LOCAL_TAG' as '$ECR_URI:$LOCAL_TAG'..."
docker tag $LOCAL_IMAGE_NAME:$LOCAL_TAG $ECR_URI:$LOCAL_TAG

echo "⬆️ Pushing image to ECR..."
docker push $ECR_URI:$LOCAL_TAG

echo "✅ Done! Image pushed to: $ECR_URI:$LOCAL_TAG"

