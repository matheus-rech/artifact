#!/bin/bash

# PDF Intelligence Hub - Quick Deploy Script
# Choose your deployment platform and run!

echo "🚀 PDF Intelligence Hub - Deployment Assistant"
echo "=============================================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Not in the PDF Intelligence Hub directory"
    echo "📍 Please run this script from: /Users/matheusrech/artifact/pdf-intelligence-hub/"
    exit 1
fi

# Check if Node.js and npm are installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Environment check passed!"
echo ""

# Show deployment options
echo "📦 Choose your deployment platform:"
echo ""
echo "1) Vercel (Recommended) - Zero config, auto-deploy from GitHub"
echo "2) Netlify - Simple drag-and-drop or GitHub integration"
echo "3) Build for manual deployment - Creates dist/ folder to upload anywhere"
echo "4) GitHub Pages - Free hosting for public repositories"
echo "5) Firebase Hosting - Google ecosystem integration"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🌟 Deploying to Vercel..."
        echo "========================"
        
        # Check if Vercel CLI is installed
        if ! command -v vercel &> /dev/null; then
            echo "📦 Installing Vercel CLI..."
            npm install -g vercel
        fi
        
        echo "🔨 Building application..."
        npm run build
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo "🚀 Deploying to Vercel..."
            echo ""
            echo "📋 Next steps:"
            echo "1. Run: vercel"
            echo "2. Follow the prompts to link your project"
            echo "3. Set environment variable: VITE_GEMINI_API_KEY"
            echo "4. Your app will be live at: https://your-app.vercel.app"
            echo ""
            echo "🔧 To deploy now, run: vercel"
        else
            echo "❌ Build failed. Please check the errors above."
        fi
        ;;
        
    2)
        echo ""
        echo "🌐 Preparing for Netlify..."
        echo "=========================="
        
        echo "🔨 Building application..."
        npm run build
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo "📁 Your build is ready in the 'dist/' folder"
            echo ""
            echo "📋 Netlify deployment options:"
            echo ""
            echo "Option A - Drag & Drop:"
            echo "1. Go to https://netlify.com"
            echo "2. Drag the 'dist' folder to the deploy area"
            echo "3. Your site will be live instantly!"
            echo ""
            echo "Option B - GitHub Integration:"
            echo "1. Push your code to GitHub"
            echo "2. Connect GitHub to Netlify"
            echo "3. Set build command: npm run build"
            echo "4. Set publish directory: dist"
            echo "5. Add environment variable: VITE_GEMINI_API_KEY"
        else
            echo "❌ Build failed. Please check the errors above."
        fi
        ;;
        
    3)
        echo ""
        echo "🔨 Building for manual deployment..."
        echo "=================================="
        
        npm run build
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo "📁 Your production files are in the 'dist/' folder"
            echo ""
            echo "📋 Manual deployment steps:"
            echo "1. Upload contents of 'dist/' folder to your web server"
            echo "2. Point your domain to the uploaded files"
            echo "3. Ensure your server serves index.html for all routes"
            echo "4. Set up HTTPS (recommended)"
            echo ""
            echo "💡 Popular hosting options:"
            echo "- cPanel/shared hosting: Upload to public_html/"
            echo "- AWS S3: Enable static website hosting"
            echo "- DigitalOcean App Platform: Connect GitHub repo"
            echo "- Cloudflare Pages: Drag & drop dist folder"
        else
            echo "❌ Build failed. Please check the errors above."
        fi
        ;;
        
    4)
        echo ""
        echo "📚 Setting up GitHub Pages deployment..."
        echo "======================================="
        
        # Install gh-pages if not already installed
        if ! npm list gh-pages &> /dev/null; then
            echo "📦 Installing gh-pages..."
            npm install --save-dev gh-pages
        fi
        
        # Add deploy script to package.json if not exists
        if ! grep -q '"deploy"' package.json; then
            echo "📝 Adding deploy script to package.json..."
            # This is a simplified approach - in reality you'd use a JSON parser
            echo "⚠️  Please add this script to your package.json manually:"
            echo '    "deploy": "npm run build && gh-pages -d dist"'
        fi
        
        echo "🔨 Building application..."
        npm run build
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo ""
            echo "📋 GitHub Pages setup:"
            echo "1. Push your code to GitHub (if not already done)"
            echo "2. Run: npm run deploy"
            echo "3. Go to your repository settings on GitHub"
            echo "4. Enable GitHub Pages from the gh-pages branch"
            echo "5. Your site will be live at: https://username.github.io/repository-name"
            echo ""
            echo "🚀 To deploy now, run: npm run deploy"
        else
            echo "❌ Build failed. Please check the errors above."
        fi
        ;;
        
    5)
        echo ""
        echo "🔥 Setting up Firebase Hosting..."
        echo "================================"
        
        # Check if Firebase CLI is installed
        if ! command -v firebase &> /dev/null; then
            echo "📦 Installing Firebase CLI..."
            npm install -g firebase-tools
        fi
        
        echo "🔨 Building application..."
        npm run build
        
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
            echo ""
            echo "📋 Firebase deployment steps:"
            echo "1. Run: firebase login"
            echo "2. Run: firebase init hosting"
            echo "   - Select 'dist' as public directory"
            echo "   - Configure as single-page app: Yes"
            echo "   - Overwrite index.html: No"
            echo "3. Run: firebase deploy"
            echo "4. Your app will be live at: https://your-project.web.app"
            echo ""
            echo "🔧 To continue setup, run: firebase login"
        else
            echo "❌ Build failed. Please check the errors above."
        fi
        ;;
        
    *)
        echo ""
        echo "❌ Invalid choice. Please run the script again and choose 1-5."
        exit 1
        ;;
esac

echo ""
echo "🎉 Deployment preparation complete!"
echo ""
echo "💡 Don't forget to:"
echo "- Set your VITE_GEMINI_API_KEY environment variable"
echo "- Test your deployed app with real PDF files"
echo "- Set up a custom domain (optional)"
echo "- Configure API key restrictions for security"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
echo ""
echo "🚀 Your PDF Intelligence Hub is ready for the world!"