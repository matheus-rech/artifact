#!/bin/bash

# PDF Intelligence Hub - Runtime Environment Configuration
# This script allows environment variables to be set at container runtime

echo "🔧 Configuring runtime environment variables..."

# Create config.js file with environment variables
cat <<EOF > /usr/share/nginx/html/config/config.js
// Runtime configuration for PDF Intelligence Hub
window.ENV = {
  VITE_GEMINI_API_KEY: "${VITE_GEMINI_API_KEY:-}",
  VITE_APP_TITLE: "${VITE_APP_TITLE:-PDF Intelligence Hub}",
  VITE_APP_VERSION: "${VITE_APP_VERSION:-1.0.0}",
  VITE_APP_DESCRIPTION: "${VITE_APP_DESCRIPTION:-Professional PDF Analysis Platform}",
  VITE_DEBUG_MODE: "${VITE_DEBUG_MODE:-false}",
  VITE_GOOGLE_ANALYTICS_ID: "${VITE_GOOGLE_ANALYTICS_ID:-}",
  VITE_SENTRY_DSN: "${VITE_SENTRY_DSN:-}"
};
EOF

echo "✅ Runtime configuration complete!"
echo "📦 Environment variables loaded:"
echo "   - VITE_GEMINI_API_KEY: ${VITE_GEMINI_API_KEY:+[SET]}${VITE_GEMINI_API_KEY:-[NOT SET]}"
echo "   - VITE_APP_TITLE: ${VITE_APP_TITLE:-PDF Intelligence Hub}"
echo "   - VITE_APP_VERSION: ${VITE_APP_VERSION:-1.0.0}"