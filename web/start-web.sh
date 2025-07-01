#!/bin/bash

# Don't exit on error
set +e

echo "========================================="
echo "  Starting AI Deals Web Application"
echo "========================================="

# Kill any process running on port 3001 (if exists)
echo "Checking for processes on port 3001..."
if command -v lsof &> /dev/null; then
  PORT_PID=$(lsof -t -i:3001 2>/dev/null || echo "")
  if [ ! -z "$PORT_PID" ]; then
    echo "Killing process on port 3001 (PID: $PORT_PID)"
    kill -9 $PORT_PID
  else
    echo "No process found on port 3001"
  fi
else
  echo "lsof command not found, skipping port check"
fi

# Install required dependencies
echo "Installing dependencies..."
npm install

# Create or update .env file to ensure we're using web mode
echo "Configuring environment..."
echo "REACT_APP_PLATFORM=web" > .env.local

# Add a clear message to explain what's happening
echo ""
echo "=================================================================="
echo "  Starting the REACT WEB version of the app from the web folder."
echo "=================================================================="
echo ""

# Start the web application
echo "Starting web application on port 3001..."
npm run start 