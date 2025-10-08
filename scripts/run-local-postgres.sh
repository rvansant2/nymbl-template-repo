#!/bin/bash
set -e

CONTAINER_NAME="postgres-local"
IMAGE_NAME="postgres-local"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to show status
show_status() {
    echo -e "${BLUE}📊 PostgreSQL Container Status:${NC}"
    echo "----------------------------------------"

    if docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        echo -e "${GREEN}✅ Container '${CONTAINER_NAME}' is RUNNING${NC}"
        PORT_INFO=$(docker port ${CONTAINER_NAME} 5432/tcp 2>/dev/null || echo "Port mapping not available")
        echo "🌐 Port: ${PORT_INFO:-5432}"
    elif docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        echo -e "${YELLOW}⏸️  Container '${CONTAINER_NAME}' exists but is STOPPED${NC}"
    else
        echo -e "${RED}❌ Container '${CONTAINER_NAME}' does not exist${NC}"
    fi
    echo ""
}

# Function to start container
start_container() {
    echo -e "${BLUE}🚀 Starting PostgreSQL container...${NC}"

    # Check if container exists
    if docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        echo "Container exists, starting it..."
        docker start ${CONTAINER_NAME}
    else
        echo "Building and running new container..."
        # Build the image first
        docker build -f Dockerfile.postgres -t ${IMAGE_NAME} .

        # Run the container
        docker run -d \
            --name ${CONTAINER_NAME} \
            -p 5432:5432 \
            -v postgres_data:/var/lib/postgresql/data \
            ${IMAGE_NAME}
    fi

    echo -e "${GREEN}✅ PostgreSQL container started!${NC}"
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 3
}

# Function to stop container
stop_container() {
    echo -e "${BLUE}🛑 Stopping PostgreSQL container...${NC}"

    if docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        docker stop ${CONTAINER_NAME}
        echo -e "${GREEN}✅ PostgreSQL container stopped${NC}"
    else
        echo -e "${YELLOW}⚠️  Container '${CONTAINER_NAME}' is not running${NC}"
    fi
}

# Function to remove container
remove_container() {
    echo -e "${BLUE}🗑️  Removing PostgreSQL container...${NC}"

    if docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        docker stop ${CONTAINER_NAME} 2>/dev/null || true
        docker rm ${CONTAINER_NAME}
        echo -e "${GREEN}✅ PostgreSQL container removed${NC}"
    else
        echo -e "${YELLOW}⚠️  Container '${CONTAINER_NAME}' does not exist${NC}"
    fi
}

# Function to show logs
show_logs() {
    echo -e "${BLUE}📋 Showing PostgreSQL container logs:${NC}"
    echo "----------------------------------------"
    docker logs ${CONTAINER_NAME} 2>/dev/null || echo -e "${RED}❌ Container '${CONTAINER_NAME}' does not exist${NC}"
}

# Main menu loop
while true; do
    clear
    echo -e "${BLUE}🐘 PostgreSQL Local Manager${NC}"
    echo "=========================="
    echo ""

    show_status

    echo -e "${BLUE}Available actions:${NC}"
    echo "1) 🔄 Refresh status"
    echo "2) 🚀 Start PostgreSQL"
    echo "3) 🛑 Stop PostgreSQL"
    echo "4) 🗑️  Remove container"
    echo "5) 📋 Show logs"
    echo "6) ❌ Exit"
    echo ""

    read -p "Choose an option (1-6): " choice

    case $choice in
        1)
            # Status already shown, just continue
            ;;
        2)
            start_container
            echo ""
            read -p "Press Enter to continue..."
            ;;
        3)
            stop_container
            echo ""
            read -p "Press Enter to continue..."
            ;;
        4)
            read -p "Are you sure you want to remove the container? (y/N): " confirm
            if [[ $confirm =~ ^[Yy]$ ]]; then
                remove_container
            fi
            echo ""
            read -p "Press Enter to continue..."
            ;;
        5)
            show_logs
            echo ""
            read -p "Press Enter to continue..."
            ;;
        6)
            echo -e "${GREEN}👋 Goodbye!${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}❌ Invalid option. Please choose 1-6.${NC}"
            sleep 2
            ;;
    esac
done
