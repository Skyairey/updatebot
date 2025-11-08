#!/bin/bash

echo "🚀 Deploying UpdateBot to GitHub..."

# Make sure .env is not tracked
git rm --cached .env 2>/dev/null || true

# Add all files except .env
git add .

# Commit changes
echo "📝 Enter commit message (or press Enter for default):"
read commit_message
if [ -z "$commit_message" ]; then
    commit_message="Update UpdateBot configuration"
fi

git commit -m "$commit_message"

# Push to GitHub
git push origin main

echo "✅ Successfully deployed to GitHub!"
echo "🌐 Repository: https://github.com/Skyairey/updatebot.git"
echo ""
echo "🎯 Next steps:"
echo "1. Go to render.com"
echo "2. Connect your GitHub repo"
echo "3. Add environment variables"
echo "4. Deploy!"