// WebSumm-AI Chrome Extension - Vanilla JavaScript Implementation
// This file contains all the functionality without external dependencies

class WebSummAI {
  constructor() {
    // Application state
    this.state = {
      apiKey: '',
      summary: '',
      isLoading: false,
      error: '',
      successMessage: '',
      currentUrl: ''
    };
    
    // Initialize the application
    this.init();
  }

  /**
   * Initialize the application
   */
  async init() {
    this.renderApp();
    await this.loadApiKey();
    this.getCurrentTabUrl();
    this.bindEvents();
  }

  /**
   * Load saved API key from Chrome storage
   */
  async loadApiKey() {
    try {
      const result = await chrome.storage.local.get(['geminiApiKey']);
      if (result.geminiApiKey) {
        this.state.apiKey = result.geminiApiKey;
        this.updateApiKeyInput();
      }
    } catch (error) {
      console.error('Error loading API key:', error);
    }
  }

  /**
   * Get current tab URL
   */
  getCurrentTabUrl() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        this.state.currentUrl = tabs[0].url;
        this.updateCurrentUrl();
      }
    });
  }

  /**
   * Save API key to Chrome storage
   */
  async saveApiKey() {
    const apiKeyInput = document.getElementById('apiKey');
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      this.showError('Please enter an API key');
      return;
    }

    try {
      await chrome.storage.local.set({ geminiApiKey: apiKey });
      this.state.apiKey = apiKey;
      this.showSuccess('API key saved successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error) {
      this.showError('Failed to save API key');
      console.error('Error saving API key:', error);
    }
  }

  /**
   * Extract content from current webpage
   */
  async extractPageContent() {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) {
          reject(new Error('No active tab found'));
          return;
        }

        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: 'getPageContent' },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            if (response && response.success) {
              resolve(response.content);
            } else {
              reject(new Error(response?.error || 'Failed to extract page content'));
            }
          }
        );
      });
    });
  }

  /**
   * Extract YouTube transcript
   */
  async extractYouTubeTranscript() {
    return new Promise((resolve, reject) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) {
          reject(new Error('No active tab found'));
          return;
        }

        if (!tabs[0].url.includes('youtube.com')) {
          reject(new Error('This is not a YouTube page'));
          return;
        }

        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: 'getYouTubeTranscript' },
          (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            if (response && response.success) {
              resolve(response.content);
            } else {
              reject(new Error(response?.error || 'Failed to extract YouTube transcript'));
            }
          }
        );
      });
    });
  }

  /**
   * Call Gemini API for summarization
   */
  async callGeminiAPI(content, isYouTube = false) {
    if (!this.state.apiKey.trim()) {
      throw new Error('Please enter and save your Gemini API key first');
    }

    const prompt = isYouTube 
      ? `Summarize the following YouTube video transcript in a concise and easy-to-understand manner. The summary should be approximately 150-200 words long and capture the main points and key takeaways: ${content}`
      : `Summarize the following text in a concise and easy-to-understand manner. The summary should be approximately 150-200 words long and capture the main points: ${content}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.state.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 300,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from Gemini API');
    }

    return data.candidates[0].content.parts[0].text;
  }

  /**
   * Summarize current webpage
   */
  async summarizePage() {
    this.setLoading(true);
    this.clearMessages();
    this.clearSummary();

    try {
      const content = await this.extractPageContent();
      
      if (!content || content.trim().length < 100) {
        throw new Error('Not enough content found on this page to summarize');
      }

      const summary = await this.callGeminiAPI(content);
      this.setSummary(summary);
    } catch (error) {
      this.showError(error.message);
      console.error('Error summarizing page:', error);
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Summarize YouTube video
   */
  async summarizeYouTube() {
    this.setLoading(true);
    this.clearMessages();
    this.clearSummary();

    try {
      // Add user guidance
      this.showSuccess('Extracting YouTube content... This may take a few moments.');
      
      const transcript = await this.extractYouTubeTranscript();
      
      if (!transcript || transcript.trim().length < 50) {
        throw new Error('Could not extract sufficient content from this YouTube video. Please try:\n1. Ensure the video has captions/subtitles\n2. Wait for the video to fully load\n3. Try refreshing the page');
      }

      this.clearMessages();
      const summary = await this.callGeminiAPI(transcript, true);
      this.setSummary(summary);
    } catch (error) {
      let errorMessage = error.message;
      
      // Provide specific guidance for common YouTube issues
      if (errorMessage.includes('transcript')) {
        errorMessage += '\n\nTroubleshooting tips:\n• Check if the video has captions enabled\n• Try clicking the "CC" button on the video player\n• Some videos may not have transcripts available\n• Try using "Summarize Page" instead for video description';
      }
      
      this.showError(errorMessage);
      console.error('Error summarizing YouTube video:', error);
    } finally {
      this.setLoading(false);
    }
  }

  /**
   * Copy summary to clipboard
   */
  async copyToClipboard() {
    try {
      // Use modern Clipboard API if available
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(this.state.summary);
      } else {
        // Fallback to execCommand
        const textArea = document.createElement('textarea');
        textArea.value = this.state.summary;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      
      this.showSuccess('Summary copied to clipboard!');
      setTimeout(() => this.clearMessages(), 2000);
    } catch (error) {
      this.showError('Failed to copy to clipboard');
      console.error('Error copying to clipboard:', error);
    }
  }

  /**
   * Bind event listeners
   */
  bindEvents() {
    document.getElementById('saveApiKey').addEventListener('click', () => this.saveApiKey());
    document.getElementById('summarizePage').addEventListener('click', () => this.summarizePage());
    document.getElementById('summarizeYouTube').addEventListener('click', () => this.summarizeYouTube());
    document.getElementById('copyButton').addEventListener('click', () => this.copyToClipboard());
    
    document.getElementById('apiKey').addEventListener('input', (e) => {
      this.state.apiKey = e.target.value;
    });
  }

  /**
   * UI State Management Methods
   */
  setLoading(loading) {
    this.state.isLoading = loading;
    this.updateButtonStates();
  }

  showError(message) {
    this.state.error = message;
    this.state.successMessage = '';
    this.updateMessages();
  }

  showSuccess(message) {
    this.state.successMessage = message;
    this.state.error = '';
    this.updateMessages();
  }

  clearMessages() {
    this.state.error = '';
    this.state.successMessage = '';
    this.updateMessages();
  }

  setSummary(summary) {
    this.state.summary = summary;
    this.updateSummary();
  }

  clearSummary() {
    this.state.summary = '';
    this.updateSummary();
  }

  /**
   * UI Update Methods
   */
  updateApiKeyInput() {
    document.getElementById('apiKey').value = this.state.apiKey;
  }

  updateCurrentUrl() {
    const urlElement = document.getElementById('currentUrl');
    if (urlElement) {
      urlElement.textContent = `Current: ${this.state.currentUrl}`;
      urlElement.title = this.state.currentUrl;
    }
    
    // Show/hide YouTube button
    const youtubeBtn = document.getElementById('summarizeYouTube');
    if (this.state.currentUrl.includes('youtube.com')) {
      youtubeBtn.style.display = 'flex';
    } else {
      youtubeBtn.style.display = 'none';
    }
  }

  updateButtonStates() {
    const buttons = ['saveApiKey', 'summarizePage', 'summarizeYouTube'];
    const hasApiKey = this.state.apiKey.trim().length > 0;
    
    buttons.forEach(id => {
      const btn = document.getElementById(id);
      if (id === 'saveApiKey') {
        btn.disabled = this.state.isLoading;
      } else {
        btn.disabled = this.state.isLoading || !hasApiKey;
      }
    });

    // Update loading text
    const pageBtn = document.getElementById('summarizePage');
    const youtubeBtn = document.getElementById('summarizeYouTube');
    
    if (this.state.isLoading) {
      pageBtn.innerHTML = '<div class="spinner mr-2"></div>Summarizing...';
      youtubeBtn.innerHTML = '<div class="spinner mr-2"></div>Summarizing...';
    } else {
      pageBtn.innerHTML = 'Summarize Page';
      youtubeBtn.innerHTML = 'Summarize YouTube Video';
    }
  }

  updateMessages() {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    
    if (this.state.error) {
      // Handle multi-line error messages
      const errorSpan = errorDiv.querySelector('span');
      if (errorSpan) {
        errorSpan.innerHTML = this.state.error.replace(/\n/g, '<br>');
      } else {
        errorDiv.innerHTML = '<strong>Error:</strong> ' + this.state.error.replace(/\n/g, '<br>');
      }
      errorDiv.style.display = 'block';
    } else {
      errorDiv.style.display = 'none';
    }
    
    if (this.state.successMessage) {
      successDiv.textContent = this.state.successMessage;
      successDiv.style.display = 'block';
    } else {
      successDiv.style.display = 'none';
    }
  }

  updateSummary() {
    const summaryText = document.getElementById('summaryText');
    const copyButton = document.getElementById('copyButton');
    
    if (this.state.summary) {
      summaryText.textContent = this.state.summary;
      copyButton.style.display = 'flex';
    } else {
      summaryText.textContent = 'Summary will appear here after processing...';
      summaryText.className = 'text-gray-400 italic text-sm';
      copyButton.style.display = 'none';
    }
  }

  /**
   * Render the complete application HTML
   */
  renderApp() {
    const root = document.getElementById('root');
    root.innerHTML = `
      <div class="container">
        <!-- Header -->
        <div class="text-center mb-6">
          <h1 class="text-2xl font-bold text-gray-800 mb-2">WebSumm-AI</h1>
          <p class="text-sm text-gray-600">AI-powered content summarization</p>
        </div>

        <!-- API Key Configuration Section -->
        <div class="card mb-6">
          <h2 class="text-lg font-semibold text-gray-700 mb-3">API Configuration</h2>
          <div class="space-y-3">
            <input
              type="password"
              id="apiKey"
              placeholder="Enter your Gemini API key"
              class="input"
            />
            <button
              id="saveApiKey"
              class="btn btn-blue w-full py-2 px-4 rounded-md text-sm"
            >
              Save API Key
            </button>
          </div>
        </div>

        <!-- Action Buttons Section -->
        <div class="card mb-6">
          <h2 class="text-lg font-semibold text-gray-700 mb-3">Summarize Content</h2>
          <div class="space-y-3">
            <button
              id="summarizePage"
              class="btn btn-green w-full py-2 px-4 rounded-md text-sm"
            >
              Summarize Page
            </button>
            
            <button
              id="summarizeYouTube"
              class="btn btn-red w-full py-2 px-4 rounded-md text-sm"
              style="display: none;"
            >
              Summarize YouTube Video
            </button>
          </div>
        </div>

        <!-- Summary Display Section -->
        <div class="card mb-4">
          <div class="flex justify-between items-center mb-3">
            <h2 class="text-lg font-semibold text-gray-700">Summary</h2>
            <button
              id="copyButton"
              class="btn btn-gray py-1 px-3 rounded-md text-xs"
              style="display: none;"
            >
              Copy
            </button>
          </div>
          
          <div class="summary-container">
            <p id="summaryText" class="text-gray-400 italic text-sm">
              Summary will appear here after processing...
            </p>
          </div>
        </div>

        <!-- Status Messages -->
        <div id="errorMessage" class="alert alert-error" style="display: none;">
          <strong>Error:</strong> <span></span>
        </div>

        <div id="successMessage" class="alert alert-success" style="display: none;">
        </div>

        <!-- Footer -->
        <div class="text-center text-xs text-gray-500 mt-4">
          <p>Powered by Google Gemini API</p>
          <p id="currentUrl" class="truncate mt-1"></p>
        </div>
      </div>
    `;
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new WebSummAI();
});
