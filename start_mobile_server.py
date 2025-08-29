#!/usr/bin/env python3
"""
Simple HTTP server to host WebSumm-AI Mobile App
Run this script to make the mobile app accessible from any device on your network
"""

import http.server
import socketserver
import os
import webbrowser
from pathlib import Path

# Configuration
PORT = 8080
DIRECTORY = Path(__file__).parent

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP Request Handler with CORS support"""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIRECTORY), **kwargs)
    
    def end_headers(self):
        # Add CORS headers to allow cross-origin requests
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        """Handle OPTIONS requests for CORS preflight"""
        self.send_response(200)
        self.end_headers()

def main():
    """Start the HTTP server"""
    try:
        # Change to the script directory
        os.chdir(DIRECTORY)
        
        # Create the server
        with socketserver.TCPServer(("", PORT), CORSHTTPRequestHandler) as httpd:
            print(f"🚀 WebSumm-AI Mobile Server Starting...")
            print(f"📱 Mobile App URL: http://localhost:{PORT}/mobile-app.html")
            print(f"🌐 Network Access: http://[YOUR_IP]:{PORT}/mobile-app.html")
            print(f"📂 Serving files from: {DIRECTORY}")
            print(f"⏹️  Press Ctrl+C to stop the server")
            print("-" * 60)
            
            # Try to open browser automatically
            try:
                mobile_url = f"http://localhost:{PORT}/mobile-app.html"
                print(f"🔗 Opening browser: {mobile_url}")
                webbrowser.open(mobile_url)
            except Exception as e:
                print(f"⚠️  Could not auto-open browser: {e}")
            
            print("\n📋 Available Files:")
            for file in DIRECTORY.glob("*"):
                if file.is_file() and not file.name.startswith('.'):
                    print(f"   📄 http://localhost:{PORT}/{file.name}")
            
            print(f"\n🎯 Main Mobile App: http://localhost:{PORT}/mobile-app.html")
            print(f"📖 Usage Guide: http://localhost:{PORT}/MOBILE_USAGE_GUIDE.md")
            print(f"📚 Documentation: http://localhost:{PORT}/README.md")
            print()
            
            # Start serving
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        print(f"💡 Make sure port {PORT} is not already in use")

if __name__ == "__main__":
    main()
