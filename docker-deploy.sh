#!/bin/bash

# PDF Intelligence Hub - Docker Deployment Script
# Complete containerized deployment assistant

echo "🐳 PDF Intelligence Hub - Docker Deployment"
echo "============================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first:"
    echo "   📥 Download from: https://www.docker.com/get-started"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

echo "✅ Docker environment check passed!"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Not in the PDF Intelligence Hub directory"
    echo "📍 Please run this script from: /Users/matheusrech/artifact/pdf-intelligence-hub/"
    exit 1
fi

# Show deployment options
echo "🚀 Choose your Docker deployment option:"
echo ""
echo "1) Production deployment (Nginx + optimized build)"
echo "2) Development deployment (Hot reload + debugging)"
echo "3) Full stack with monitoring (Production + Redis + Prometheus + Grafana)"
echo "4) Build Docker image only"
echo "5) Clean up Docker containers and images"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🏭 Production Deployment"
        echo "======================="
        
        # Check for environment file
        if [ ! -f ".env" ]; then
            echo "⚠️  No .env file found. Creating from template..."
            cp .env.example .env
            echo "📝 Please edit .env file and add your VITE_GEMINI_API_KEY"
            echo "   Then run this script again."
            exit 1
        fi
        
        echo "🔨 Building production Docker image..."
        docker build -t pdf-intelligence-hub:latest .
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo "🚀 Starting production container..."
            
            docker run -d \
                --name pdf-intelligence-hub-prod \
                -p 80:80 \
                --env-file .env \
                --restart unless-stopped \
                pdf-intelligence-hub:latest
            
            if [ $? -eq 0 ]; then
                echo "🎉 Production deployment successful!"
                echo ""
                echo "📱 Your PDF Intelligence Hub is running at:"
                echo "   🔗 http://localhost"
                echo ""
                echo "🔧 Container management:"
                echo "   Stop:    docker stop pdf-intelligence-hub-prod"
                echo "   Restart: docker restart pdf-intelligence-hub-prod"
                echo "   Logs:    docker logs pdf-intelligence-hub-prod"
                echo "   Remove:  docker rm -f pdf-intelligence-hub-prod"
            else
                echo "❌ Failed to start container"
            fi
        else
            echo "❌ Build failed"
        fi
        ;;
        
    2)
        echo ""
        echo "🛠️  Development Deployment"
        echo "========================"
        
        echo "🔨 Starting development environment with Docker Compose..."
        docker compose --profile dev up -d --build
        
        if [ $? -eq 0 ]; then
            echo "✅ Development environment started!"
            echo ""
            echo "📱 Your PDF Intelligence Hub is running at:"
            echo "   🔗 http://localhost:3000"
            echo ""
            echo "🔧 Development features:"
            echo "   ✅ Hot reload enabled"
            echo "   ✅ Source code mounted"
            echo "   ✅ Debug mode enabled"
            echo ""
            echo "🛠️  Management commands:"
            echo "   Stop:    docker compose --profile dev down"
            echo "   Logs:    docker compose --profile dev logs -f"
            echo "   Rebuild: docker compose --profile dev up -d --build"
        else
            echo "❌ Failed to start development environment"
        fi
        ;;
        
    3)
        echo ""
        echo "🏢 Full Stack Deployment"
        echo "======================="
        
        echo "🔨 Starting full stack with monitoring..."
        docker compose --profile full --profile monitoring up -d --build
        
        if [ $? -eq 0 ]; then
            echo "✅ Full stack deployment successful!"
            echo ""
            echo "📱 Services running:"
            echo "   🔗 PDF Intelligence Hub: http://localhost"
            echo "   📊 Prometheus:           http://localhost:9090"
            echo "   📈 Grafana:              http://localhost:3001 (admin/admin)"
            echo "   🗄️  Redis:                localhost:6379"
            echo ""
            echo "🔧 Management:"
            echo "   Stop all: docker compose --profile full --profile monitoring down"
            echo "   Logs:     docker compose --profile full --profile monitoring logs -f"
        else
            echo "❌ Failed to start full stack"
        fi
        ;;
        
    4)
        echo ""
        echo "🔨 Building Docker Image"
        echo "======================"
        
        echo "📦 Building production image..."
        docker build -t pdf-intelligence-hub:latest .
        
        if [ $? -eq 0 ]; then
            echo "✅ Docker image built successfully!"
            echo ""
            echo "🐳 Image details:"
            docker images pdf-intelligence-hub:latest
            echo ""
            echo "🚀 To run the image:"
            echo "   docker run -d -p 80:80 --env-file .env pdf-intelligence-hub:latest"
        else
            echo "❌ Build failed"
        fi
        ;;
        
    5)
        echo ""
        echo "🧹 Cleaning Up Docker Resources"
        echo "=============================="
        
        echo "🛑 Stopping all PDF Intelligence Hub containers..."
        docker stop pdf-intelligence-hub-prod pdf-intelligence-hub-dev 2>/dev/null || true
        
        echo "🗑️  Removing containers..."
        docker rm pdf-intelligence-hub-prod pdf-intelligence-hub-dev 2>/dev/null || true
        
        echo "🧽 Removing Docker Compose services..."
        docker compose down --volumes --remove-orphans
        
        echo "🗂️  Removing images..."
        docker rmi pdf-intelligence-hub:latest 2>/dev/null || true
        
        echo "🧹 Cleaning up unused Docker resources..."
        docker system prune -f
        
        echo "✅ Cleanup complete!"
        ;;
        
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again and choose 1-5."
        exit 1
        ;;
esac

echo ""
echo "📋 Useful Docker commands:"
echo "   List containers: docker ps -a"
echo "   View logs:       docker logs <container-name>"
echo "   Enter container: docker exec -it <container-name> sh"
echo "   Stop all:        docker stop \$(docker ps -q)"
echo ""
echo "📖 For more details, see the Docker section in DEPLOYMENT.md"