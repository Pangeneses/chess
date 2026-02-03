#!/bin/bash

# Commit message
COMMIT_MESSAGE=$(date +"%Y-%m-%d %H:%M:%S")

# Add all changes to git
git add .

# Commit changes with the provided commit message
git commit -m "$COMMIT_MESSAGE"

# Push to the server (origin) using your custom command (git p)
git p origin master

# Push to GitHub (github) using your custom command (git p)
git push github master

# Optional: Print success message
echo "Changes pushed to both origin and GitHub."
