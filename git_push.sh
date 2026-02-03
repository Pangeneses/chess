#!/bin/bash

# Check if a commit message is provided
if [ -z "$1" ]; then
  echo "Usage: $0 <commit_message>"
  exit 1
fi

# Commit message
COMMIT_MESSAGE=$1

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
