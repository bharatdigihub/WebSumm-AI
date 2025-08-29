# WebSumm-AI Chrome Extension

A powerful Chrome extension that uses Google's Gemini AI to summarize webpage content and YouTube video transcripts. Features a professional sidebar interface that appears on the right side of any webpage, similar to modern AI assistants.

## 📱 NEW: Mobile Web App Available!

**Can't use the Chrome extension on mobile?** We've got you covered! 

- **🌐 Mobile Web App**: Use `mobile-app.html` for full mobile browser support
- **📱 Works on iPhone/Android**: Compatible with all mobile browsers
- **✨ Same Features**: Webpage and YouTube summarization on mobile
- **📖 Complete Guide**: See `MOBILE_USAGE_GUIDE.md` for detailed instructions

**Quick Mobile Start**: Open `mobile-app.html` in any mobile browser, add your Gemini API key, and start summarizing!

## Features

- **Professional Sidebar Interface**: Sleek, modern sidebar that slides in from the right side of any webpage
- **Webpage Summarization**: Extract and summarize content from any webpage
- **YouTube Video Summarization**: Extract transcripts and summarize YouTube videos with multiple fallback methods
- **Secure API Key Management**: Store your Gemini API key securely using Chrome's local storage
- **Modern UI Design**: Professional gradient design with smooth animations and hover effects
- **Copy to Clipboard**: Easily copy summaries to your clipboard
- **Real-time Status Indicators**: Visual feedback showing API connection status and loading states
- **Responsive Design**: Works on all screen sizes with mobile-friendly responsive design
- **Auto URL Detection**: Automatically detects YouTube pages and shows relevant options

## Technology Stack

- **Frontend**: Vanilla JavaScript with modern ES6 classes
- **Styling**: Custom CSS with professional gradients and animations
- **API**: Google Gemini API (gemini-2.0-flash-exp)
- **Architecture**: Content script-based sidebar (no popup required)
- **Storage**: Chrome Extension Storage API

## Interface Design

The extension features a professional sidebar interface with:
- **Gradient Header**: Beautiful purple gradient with extension branding
- **Status Indicators**: Color-coded dots showing API and loading status
- **Modern Buttons**: Gradient buttons with hover effects and emoji icons
- **Clean Sections**: Well-organized sections with visual separators
- **Smooth Animations**: CSS transitions for professional user experience

## Installation

### Prerequisites

1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Chrome browser with Developer mode enabled

### ⚠️ Security Notice

**IMPORTANT**: This repository contains placeholder API keys only. You must:
- **Get your own API key** from Google AI Studio
- **Replace** `YOUR_GEMINI_API_KEY_HERE` with your actual key
- **Never commit** real API keys to version control
- **Use** `.env.example` as a template for local development

### Steps

1. **Download the Extension**
   - Clone or download this repository
   - Extract the files to a folder on your computer

2. **Load the Extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

3. **Configure API Key**
   - Navigate to any webpage
   - Click the floating robot button (🤖) on the right side of the page
   - Enter your Gemini API key in the sidebar
   - Click "Save API Key"

## Usage

### Accessing the Sidebar

1. **Via Floating Button**: Click the floating robot icon (🤖) on the right side of any webpage
2. **Via Extension Icon**: Click the WebSumm-AI icon in your Chrome toolbar
3. **Auto-slide**: The sidebar slides in from the right with smooth animations

### Summarizing Web Pages

1. Open the sidebar on any webpage
2. Ensure your API key is configured (green status indicator)
3. Click "📄 Summarize Current Page" button
4. Wait for the AI to process the content (loading indicator will show)
5. View the summary in the results section
6. Use the "📋 Copy Summary" button to copy to clipboard

### Summarizing YouTube Videos

1. Navigate to a YouTube video page
2. Open the sidebar (YouTube button will automatically appear)
3. Click "🎥 Summarize YouTube Video" button
4. The extension will try multiple methods to extract content:
   - Official transcript/captions
   - Video description
   - Video metadata and visible content
5. View the summary and copy if needed

## File Structure

```
WebSumm-AI/
├── manifest.json              # Chrome extension manifest (Manifest V3)
├── sidebar.js                 # Main sidebar functionality
├── sidebar-structured.css     # Professional sidebar styling (450px width)
├── content.js                 # Content extraction scripts
├── background.js              # Background service worker
├── mobile-app.html           # 📱 Mobile web app (NEW!)
├── manifest-mobile.json      # PWA manifest for mobile app
├── start_mobile_server.py    # Python server for hosting mobile app
├── start_mobile_server.bat   # Windows batch file to start server
├── MOBILE_USAGE_GUIDE.md     # Complete mobile usage documentation
├── STEP_BY_STEP_GUIDE.md     # Desktop extension guide
├── API_KEY_SETUP.md          # API key setup instructions
└── README.md                 # This file
```

## Key Components

### sidebar.js (Main Application)

The main sidebar application handles:
- Professional sidebar UI creation and management
- API key management and secure storage
- Content extraction from webpages and YouTube
- Gemini API integration with error handling
- Real-time status updates and user feedback
- Smooth animations and responsive design

### sidebar.css (Professional Styling)

Professional CSS featuring:
- Modern gradient backgrounds and buttons
- Smooth CSS transitions and hover effects
- Status indicators with color-coded feedback
- Responsive design for all screen sizes
- Professional typography and spacing

### content.js (Enhanced Content Extraction)

Advanced content extraction with:
- Multiple YouTube transcript extraction methods
- Intelligent content filtering and cleaning
- Fallback strategies for difficult pages
- Console logging for debugging

## Design Features

### Visual Elements
- **Purple Gradient Theme**: Professional purple-to-blue gradients throughout
- **Status Indicators**: Green (ready), orange (loading), red (error)
- **Smooth Animations**: CSS transitions for all interactions
- **Professional Typography**: System fonts with proper hierarchy
- **Responsive Layout**: Works on desktop and mobile

### User Experience
- **Non-intrusive**: Sidebar slides in/out without disrupting webpage
- **Contextual**: YouTube options only appear on YouTube pages
- **Feedback**: Real-time status updates and error messages
- **Accessibility**: High contrast colors and clear visual hierarchy

## API Integration

The extension uses Google's Gemini API with:
- Model: `gemini-2.0-flash-exp`
- Temperature: 0.7
- Max Output Tokens: 300
- Target summary length: 150-200 words
- Comprehensive error handling and user feedback

## Security Features

- API keys stored securely using Chrome's storage API
- No hardcoded API keys in source code
- Content Security Policy compliant
- Secure message passing between components
- No external script dependencies

## Enhanced Error Handling

The extension includes comprehensive error handling for:
- Invalid or missing API keys
- Network connectivity issues
- YouTube content extraction failures
- API rate limiting and quota issues
- Page loading and content extraction errors

## YouTube Content Extraction

Advanced YouTube support with multiple fallback methods:
1. **Official Transcripts**: Attempts to access YouTube's transcript feature
2. **Video Descriptions**: Extracts detailed video descriptions
3. **Metadata Extraction**: Gets title, channel, views, and visible content
4. **General Content**: Last resort extraction of meaningful page text

## Troubleshooting

### Common Issues

1. **Sidebar not appearing**
   - Check that the extension is properly loaded and enabled
   - Try refreshing the page
   - Click the extension icon in the toolbar

2. **API key errors**
   - Verify your Gemini API key is valid and active
   - Check that you've saved the key properly (green status indicator)
   - Ensure your API key has sufficient quota

3. **YouTube content extraction fails**
   - Ensure the video has captions or auto-generated subtitles
   - Try waiting for the video to fully load
   - Use "Summarize Page" as an alternative
   - Check browser console for detailed error messages

4. **Styling conflicts with websites**
   - The sidebar uses high z-index values to stay on top
   - All styles are scoped to prevent conflicts
   - Try refreshing the page if layout issues occur

## Privacy & Performance

- **Privacy**: Only accesses content when explicitly requested by user
- **Performance**: Lightweight vanilla JavaScript with no external dependencies
- **Storage**: API keys stored locally on user's device only
- **Data**: Content sent only to Gemini API for summarization

## Development

To modify or enhance the extension:

1. Edit `sidebar.js` for functionality changes
2. Modify `sidebar.css` for styling updates
3. Update `content.js` for content extraction improvements
4. Test changes by reloading the extension in Chrome

## Browser Compatibility

- **Chrome Desktop**: Fully supported (Manifest V3)
- **Edge Desktop**: Should work with Chromium-based Edge
- **Firefox Desktop**: Would require manifest adaptation
- **Safari Desktop**: Would require significant changes
- **Mobile Browsers**: Chrome extensions are not supported on mobile devices

## Mobile Usage 📱

**Important**: Chrome extensions cannot run on mobile devices (Android/iOS). However, we provide these alternatives:

### Option 1: Mobile Web App (Coming Soon)
We're developing a Progressive Web App (PWA) version that will work on mobile browsers with similar functionality.

### Option 2: Manual Process for Mobile
Until the mobile app is ready, you can:

1. **Copy URL on Mobile**: Copy the webpage/YouTube URL you want to summarize
2. **Use Desktop Extension**: Open the URL on your desktop/laptop Chrome browser
3. **Use WebSumm-AI**: Summarize the content using the extension
4. **Share Results**: Copy the summary and send it to your mobile device

### Option 3: Bookmark Mobile Web Version
We can create a simple web-based version that works on mobile browsers:

1. **Access via Browser**: Visit a web-based version (to be hosted)
2. **Paste URL**: Paste any webpage or YouTube URL
3. **Get Summary**: Receive AI-powered summaries on mobile
4. **Works Everywhere**: Compatible with all mobile browsers

### Why Extensions Don't Work on Mobile
- Mobile Chrome doesn't support browser extensions
- iOS Safari has limited extension capabilities
- Android browsers prioritize different architectures
- Mobile browsers focus on performance and battery life

### Planned Mobile Solutions
- 📱 **Progressive Web App**: Full-featured mobile web app
- 🌐 **Mobile Website**: Simple web interface for basic summarization
- 📧 **Email Integration**: Send URLs to get summaries via email
- 💬 **WhatsApp Bot**: Integration with messaging platforms

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for:
- Bug fixes and improvements
- New content extraction methods
- UI/UX enhancements
- Additional AI model support

## License

This project is open source and available under the MIT License.

## Support

For support or questions:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Ensure your Gemini API key is valid and has quota
4. Try the various extraction methods available
