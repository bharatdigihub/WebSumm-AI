@echo off
echo 🚀 Starting WebSumm-AI Mobile Server...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed or not in PATH
    echo 💡 Please install Python from https://python.org
    echo 📱 Alternative: Open mobile-app.html directly in your browser
    pause
    exit /b 1
)

echo ✅ Python found
echo 🌐 Starting local server for mobile app...
echo.

REM Start the Python server
python start_mobile_server.py

echo.
echo 🛑 Server stopped
pause
