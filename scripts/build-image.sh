#!/bin/bash
set -e

IMAGE_NAME="new-arsenal"
PLATFORM="linux/amd64"

echo "🚀 Starting Docker build for $IMAGE_NAME on $PLATFORM..."

# Create and use a buildx builder (if not already created)
docker buildx create --name mybuilder --use || true
docker buildx inspect mybuilder --bootstrap

# Build the Docker image
docker buildx build \
  --platform $PLATFORM \
  -t $IMAGE_NAME:latest \
  --load .

echo "✅ Docker image '$IMAGE_NAME:latest' built successfully for $PLATFORM"

# Optional: clean up dangling/untagged images
echo "🧹 Cleaning up dangling Docker images..."
DANGLING_IMAGES=$(docker images -f "dangling=true" -q)
if [ -n "$DANGLING_IMAGES" ]; then
    docker rmi $DANGLING_IMAGES
    echo "🗑 Removed dangling images."
else
    echo "No dangling images to remove."
fi

echo "🎉 Done!"

