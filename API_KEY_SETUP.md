# 🔑 API Key Setup Instructions

## Getting Your Gemini API Key

1. **Visit Google AI Studio**: Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

2. **Sign in**: Use your Google account to sign in

3. **Create API Key**: Click "Create API Key" button

4. **Copy Your Key**: Copy the generated API key (it will look like: `AIzaSyCzJgOTZrqWFEy6Yv50rqtXIObaeJ0w-b4`)

## Installing Your API Key

1. **Open the Extension File**: Navigate to `sidebar.js` in your extension folder

2. **Find Line 5**: Look for this line:
   ```javascript
   this.GEMINI_API_KEY = 'AIzaSyCzJgOTZrqWFEy6Yv50rqtXIObaeJ0w-b4'; // Replace this with your real API key
   ```

3. **Replace the Key**: Replace the placeholder key with your actual API key:
   ```javascript
   this.GEMINI_API_KEY = 'YOUR_ACTUAL_API_KEY_HERE';
   ```

4. **Save the File**: Save the `sidebar.js` file

5. **Reload Extension**: In Chrome's extension manager, click the reload button for WebSumm-AI

## 🎉 You're Ready!

Your extension is now configured with your personal Gemini API key and ready to analyze web content and YouTube videos with advanced AI capabilities!

## 🔒 Security Note

Keep your API key private and never share it publicly. The extension stores this locally and doesn't transmit it anywhere except to Google's official Gemini API.
