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
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled react-router-dom@6.20.0 react-dom path-browserify @fontsource/roboto --save
npm install @babel/preset-typescript css-loader style-loader path-browserify html-webpack-plugin --save-dev

# Create public directory and web-app directories if needed
echo "Checking directories..."
mkdir -p public
mkdir -p src/web-app/components src/web-app/screens

# Create empty placeholder favicon and logo files if they don't exist
if [ ! -f "public/favicon.ico" ]; then
  echo "Creating placeholder favicon.ico"
  touch public/favicon.ico
fi

if [ ! -f "public/logo192.png" ]; then
  echo "Creating placeholder logo192.png"
  touch public/logo192.png
fi

if [ ! -f "public/logo512.png" ]; then
  echo "Creating placeholder logo512.png"
  touch public/logo512.png
fi

# Create or update .env file to ensure we're using web mode
echo "Configuring environment..."
echo "REACT_APP_PLATFORM=web" > .env.local

# Add a clear message to explain what's happening
echo ""
echo "=================================================================="
echo "  IMPORTANT: This script runs the REACT WEB version of the app."
echo "  The original React Native code is still in the project but is"
echo "  not being used for the web version."
echo "=================================================================="
echo ""

# Start the web application
echo "Starting web application on port 3001..."
REACT_APP_PLATFORM=web npm run web 