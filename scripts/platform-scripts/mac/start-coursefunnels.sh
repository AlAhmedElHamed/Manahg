#!/bin/bash
# CourseFunnels Project Runner (Mac Version)
# This shell script starts both the backend and frontend servers for the CourseFunnels project

# Create logs directory if it doesn't exist
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
mkdir -p "$PROJECT_ROOT/logs/backend" "$PROJECT_ROOT/logs/frontend"

# Set log file paths with timestamps
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKEND_LOG="$PROJECT_ROOT/logs/backend/backend_$TIMESTAMP.log"
FRONTEND_LOG="$PROJECT_ROOT/logs/frontend/frontend_$TIMESTAMP.log"

echo
echo "========================================================="
echo "           COURSEFUNNELS PROJECT LAUNCHER              "
echo "========================================================="
echo
echo "Log files will be created at:"
echo "Backend: $BACKEND_LOG"
echo "Frontend: $FRONTEND_LOG"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo
    echo "ERROR: Node.js is not installed or not in PATH."
    echo "Please install Node.js from https://nodejs.org/"
    echo
    read -p "Press Enter to exit..."
    exit 1
fi

# Display Node.js version
echo
echo "Node.js Version:"
node -v

# Define project paths
PROJECT_ROOT="$(dirname "$(dirname "$(dirname "$SCRIPT_DIR")")")" 
BACKEND_PATH="$PROJECT_ROOT/backend"
FRONTEND_PATH="$PROJECT_ROOT/frontend"

# Check if directories exist
if [ ! -d "$BACKEND_PATH" ]; then
    echo
    echo "ERROR: Backend directory not found at $BACKEND_PATH"
    echo
    read -p "Press Enter to exit..."
    exit 1
fi

if [ ! -d "$FRONTEND_PATH" ]; then
    echo
    echo "ERROR: Frontend directory not found at $FRONTEND_PATH"
    echo
    read -p "Press Enter to exit..."
    exit 1
fi

# Check for backend dependencies
echo
echo "Checking backend dependencies..."
if [ ! -d "$BACKEND_PATH/node_modules" ] || [ ! -f "$BACKEND_PATH/node_modules/.package-lock.json" ]; then
    echo "Installing backend dependencies..."
    (cd "$BACKEND_PATH" && npm install)
    
    # Install additional backend dependencies
    echo "Installing additional backend dependencies..."
    (cd "$BACKEND_PATH" && npm install archiver axios bcryptjs cors csv-parser csv-writer dotenv ethers exceljs express express-rate-limit express-session express-validator extract-zip fluent-ffmpeg google-auth-library handlebars helmet jsonwebtoken jwk-to-pem moment-timezone mongoose morgan multer node-cache nodemailer passport passport-facebook passport-google-oauth20 pdfkit pg qrcode rate-limit-redis saml2-js sharp slugify speakeasy uuid winston --save)
    
    echo "Backend dependencies installed successfully."
else
    echo "Backend dependencies already installed."
fi

# Check for frontend dependencies
echo
echo "Checking frontend dependencies..."
if [ ! -d "$FRONTEND_PATH/node_modules" ] || [ ! -f "$FRONTEND_PATH/node_modules/.package-lock.json" ]; then
    echo "Installing frontend dependencies..."
    (cd "$FRONTEND_PATH" && npm install --legacy-peer-deps)
    echo "Frontend dependencies installed successfully."
else
    echo "Frontend dependencies already installed."
fi

# No need to create a simplified server.js as we now use the consolidated server
echo
echo "Using consolidated server for development..."

# Start the backend server
echo
echo "========================================================="
echo "Starting Backend Server (Consolidated Mode)..."
echo "========================================================="

# Log the start time
echo "Backend server started at $(date)" > "$BACKEND_LOG"
echo "=========================================================" >> "$BACKEND_LOG"

# Check if port 5000 is in use and terminate the process if needed
echo
echo "Checking if port 5000 is already in use..."
PORT_5000_PID=$(lsof -ti:5000)
if [ ! -z "$PORT_5000_PID" ]; then
    echo "Port 5000 is in use by process with PID: $PORT_5000_PID"
    echo "Terminating process..."
    kill -9 $PORT_5000_PID
    echo "Process terminated."
fi

# Set environment variables for development mode
export NODE_ENV=development
export PORT=5000

# Start backend in background
(cd "$BACKEND_PATH" && node server.js >> "$BACKEND_LOG" 2>&1) &
BACKEND_PID=$!

# Give the backend a moment to start
sleep 3

# Check if port 3000 is in use and terminate the process if needed
echo
echo "Checking if port 3000 is already in use..."
PORT_3000_PID=$(lsof -ti:3000)
if [ ! -z "$PORT_3000_PID" ]; then
    echo "Port 3000 is in use by process with PID: $PORT_3000_PID"
    echo "Terminating process..."
    kill -9 $PORT_3000_PID
    echo "Process terminated."
fi

# Start the frontend server
echo
echo "========================================================="
echo "Starting Frontend Server..."
echo "========================================================="

# Log the start time
echo "Frontend server started at $(date)" > "$FRONTEND_LOG"
echo "=========================================================" >> "$FRONTEND_LOG"

# Start frontend in background with PORT=3000 to avoid conflict with backend
(cd "$FRONTEND_PATH" && PORT=3000 npm start >> "$FRONTEND_LOG" 2>&1) &
FRONTEND_PID=$!

# Display success message and instructions
echo
echo "========================================================="
echo "CourseFunnels servers are starting!"
echo "========================================================="
echo
echo "Backend server (Consolidated) should be running at: http://localhost:5000"
echo "Frontend server should be running at: http://localhost:3000"
echo
echo "Note: Your browser should automatically open to the frontend URL."
echo "If not, you can manually navigate to http://localhost:3000"
echo
echo "The consolidated server includes:"
echo "- Enhanced logging (check logs/combined.log and logs/error.log)"
echo "- Improved error handling"
echo "- Performance monitoring"
echo "- Health endpoint at /api/health"
echo
echo "To stop the servers, press Ctrl+C"
echo
echo "Log files are being written to:"
echo "Backend: $BACKEND_LOG"
echo "Frontend: $FRONTEND_LOG"
echo

# Function to kill processes on exit
cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Register the cleanup function for when script receives SIGINT
trap cleanup SIGINT

# Wait for user to press Ctrl+C
echo "Press Ctrl+C to stop the servers"
wait
