// WebSumm-AI Sidebar Implementation
// Professional sidebar that appears on the right side of any webpage

class WebSummAISidebar {
  constructor() {
    // Hardcoded Gemini API key for immediate use
    // TODO: Replace with your actual Gemini API key from Google AI Studio
    this.GEMINI_API_KEY = 'AIzaSyCzJgOTZrqWFEy6Yv50rqtXIObaeJ0w-b4'; // Your actual API key
    
    this.state = {
      apiKey: this.GEMINI_API_KEY, // Use hardcoded key by default
      summary: '',
      isLoading: false,
      error: '',
      successMessage: '',
      currentUrl: window.location.href,
      isOpen: false,
      lastAnalysis: null, // Store last analysis metadata
      selectedLanguage: 'english' // Default language
    };
    
    this.init();
  }

  async init() {
    await this.loadApiKey();
    await this.loadSidebarState();
    this.createSidebar();
    await this.loadLanguagePreference();
    this.bindEvents();
    this.updateCurrentUrl();
    
    // Apply saved sidebar state with a small delay to ensure DOM is ready
    setTimeout(() => {
      if (this.state.isOpen) {
        this.openSidebar();
      }
    }, 100);
  }

  async loadApiKey() {
    try {
      // Check if chrome APIs are available
      if (typeof chrome === 'undefined' || !chrome.storage) {
        console.warn('Chrome APIs not available, using hardcoded key');
        this.state.apiKey = this.GEMINI_API_KEY;
        return;
      }
      
      const result = await chrome.storage.local.get(['geminiApiKey']);
      if (result.geminiApiKey) {
        this.state.apiKey = result.geminiApiKey;
      } else {
        // If no saved key, use the hardcoded one and save it
        this.state.apiKey = this.GEMINI_API_KEY;
        await chrome.storage.local.set({ geminiApiKey: this.GEMINI_API_KEY });
      }
    } catch (error) {
      console.error('Error loading API key:', error);
      // Fallback to hardcoded key
      this.state.apiKey = this.GEMINI_API_KEY;
    }
  }

  async loadSidebarState() {
    try {
      // Check if chrome APIs are available
      if (typeof chrome === 'undefined' || !chrome.storage) {
        console.warn('Chrome APIs not available, using default state');
        return;
      }
      
      const result = await chrome.storage.local.get(['sidebarOpen']);
      if (result.sidebarOpen !== undefined) {
        this.state.isOpen = result.sidebarOpen;
      }
    } catch (error) {
      console.error('Error loading sidebar state:', error);
    }
  }

  async saveSidebarState() {
    try {
      // Check if chrome APIs are available
      if (typeof chrome === 'undefined' || !chrome.storage) {
        console.warn('Chrome APIs not available, cannot save state');
        return;
      }
      
      await chrome.storage.local.set({ sidebarOpen: this.state.isOpen });
    } catch (error) {
      console.error('Error saving sidebar state:', error);
    }
  }

  async saveLanguagePreference() {
    try {
      await chrome.storage.local.set({ selectedLanguage: this.state.selectedLanguage });
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  }

  async loadLanguagePreference() {
    try {
      const result = await chrome.storage.local.get(['selectedLanguage']);
      if (result.selectedLanguage) {
        this.state.selectedLanguage = result.selectedLanguage;
        // Update the dropdown
        const languageSelect = document.getElementById('websumm-language');
        if (languageSelect) {
          languageSelect.value = this.state.selectedLanguage;
        }
      }
    } catch (error) {
      console.error('Error loading language preference:', error);
    }
  }

  createSidebar() {
    // Create toggle button with enhanced styling
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'websumm-toggle';
    toggleBtn.innerHTML = '✨';
    toggleBtn.title = 'Toggle WebSumm-AI Assistant';
    document.body.appendChild(toggleBtn);

    // Create sidebar container with advanced structure
    const sidebar = document.createElement('div');
    sidebar.id = 'websumm-sidebar';
    sidebar.innerHTML = `
      <!-- Light Blue Professional Header -->
      <div class="sidebar-header-professional">
        <div class="header-content">
          <div class="header-title">
            <h1>WebSumm AI</h1>
            <p>Professional Content Analysis</p>
          </div>
          <button class="close-btn-modern" id="websumm-close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="sidebar-content-structured">
        <!-- Main Action Section -->
        <div class="analysis-section">
          <div class="section-header">
            <h2>Content Analysis</h2>
            <div class="divider"></div>
          </div>
          
          <!-- Language Selection right above button -->
          <div class="language-section-compact">
            <select id="websumm-language" class="language-selector-professional">
              <option value="english" selected>🌐 English</option>
              <option value="hindi">🇮🇳 हिंदी (Hindi)</option>
              <option value="oriya">🇮🇳 ଓଡ଼ିଆ (Odia)</option>
            </select>
          </div>
          
          <button class="analyze-btn-structured" id="start-analysis">
            <div class="btn-icon-area">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M21 12c.552 0 1-.448 1-1V8a2 2 0 0 0-2-2h-5L12 3 9 6H4a2 2 0 0 0-2 2v3c0 .552.448 1 1 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="btn-text-area">
              <span class="btn-main-text">Analyze Content</span>
              <span class="btn-sub-text">Extract insights and summaries</span>
            </div>
          </button>
        </div>

        <!-- Progress Section -->
        <div class="progress-section-structured" id="progress-section" style="display: none;">
          <div class="section-header">
            <h3>Processing</h3>
            <div class="divider"></div>
          </div>
          <div class="progress-content">
            <div class="progress-description">Analyzing content and generating insights...</div>
            <div class="progress-steps-structured">
              <div class="step-structured completed" id="step-1">
                <div class="step-indicator-structured"></div>
                <span>Content extraction</span>
              </div>
              <div class="step-structured completed" id="step-2">
                <div class="step-indicator-structured"></div>
                <span>Processing data</span>
              </div>
              <div class="step-structured current" id="step-3">
                <div class="step-indicator-structured"></div>
                <span>AI analysis</span>
              </div>
              <div class="step-structured" id="step-4">
                <div class="step-indicator-structured"></div>
                <span>Generating summary</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Results Section -->
        <div class="results-section" id="results-section">
          <div id="websumm-summary-text" class="summary-content">
            <div class="welcome-message">
              <div class="welcome-icon">✨</div>
              <h3>Ready for Analysis</h3>
              <p>Click "Analyze Content" to generate professional insights from the current page or video content.</p>
            </div>
          </div>
          
          <div class="action-buttons" id="action-buttons" style="display: none;">
            <button id="websumm-copy" class="action-btn copy-btn">
              📋 Copy Summary
            </button>
            <button class="action-btn share-btn">
              � Share
            </button>
          </div>
        </div>

        <!-- Status Messages -->
        <div id="websumm-error" class="alert alert-error" style="display: none;">
          <span class="alert-icon">⚠️</span>
          <span class="alert-text"></span>
        </div>

        <div id="websumm-success" class="alert alert-success" style="display: none;">
          <span class="alert-icon">✅</span>
          <span class="alert-text"></span>
        </div>

        <!-- Creative Footer -->
        <div class="sidebar-footer-creative">
          <div class="footer-content">
            <div class="footer-brand">
              <div class="footer-logo">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 11H5a2 2 0 0 0-2 2v3c0 3.866 0 5.8 1.1 6.9C5.2 24 7.133 24 11 24h2c3.866 0 5.8 0 6.9-1.1C21 21.8 21 19.866 21 16v-3a2 2 0 0 0-2-2h-4m-6 0V9a4 4 0 1 1 8 0v2m-8 0h8"/>
                </svg>
                <span>WebSumm AI</span>
              </div>
              <p class="footer-tagline">Powered by Advanced AI Technology</p>
            </div>
            
            <div class="footer-actions">
              <button id="websumm-copy" class="footer-btn copy-btn" style="display: none;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                Copy
              </button>
              <button id="websumm-share" class="footer-btn share-btn" style="display: none;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                  <polyline points="16,6 12,2 8,6"></polyline>
                  <line x1="12" y1="2" x2="12" y2="15"></line>
                </svg>
                Share
              </button>
            </div>
            
            <div class="footer-stats" id="footer-stats" style="display: none;">
              <div class="stat-item">
                <span class="stat-number" id="analysis-count">1</span>
                <span class="stat-label">Analysis</span>
              </div>
              <div class="stat-item">
                <span class="stat-number" id="content-length">0</span>
                <span class="stat-label">Characters</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(sidebar);
    
    // Add entrance animation
    setTimeout(() => {
      sidebar.style.transform = 'translateX(0)';
    }, 100);
  }

  bindEvents() {
    // Toggle sidebar
    document.getElementById('websumm-toggle').addEventListener('click', () => {
      this.toggleSidebar();
    });

    // Close sidebar
    document.getElementById('websumm-close').addEventListener('click', () => {
      this.closeSidebar();
    });

    // Tab switching - Updated for new button
    document.getElementById('start-analysis')?.addEventListener('click', (e) => {
      this.startSummarization();
    });

    // Language selection
    document.getElementById('websumm-language').addEventListener('change', (e) => {
      this.state.selectedLanguage = e.target.value;
      this.saveLanguagePreference();
      
      // Show language change confirmation
      const languageNames = {
        english: 'English',
        hindi: 'हिंदी (Hindi)',
        oriya: 'ଓଡ଼ିଆ (Odia)'
      };
      this.showSuccess(`Language changed to ${languageNames[e.target.value]}`);
      setTimeout(() => this.clearMessages(), 2000);
    });

    // Copy button
    document.getElementById('websumm-copy')?.addEventListener('click', () => {
      this.copyToClipboard();
    });

    // Share button
    document.getElementById('websumm-share')?.addEventListener('click', () => {
      this.shareAnalysis();
    });

    // Listen for URL changes
    let lastUrl = location.href;
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        this.state.currentUrl = url;
        this.updateCurrentUrl();
      }
    }).observe(document, { subtree: true, childList: true });

    // Listen for storage changes to sync sidebar state across tabs
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'local' && changes.sidebarOpen) {
          const newState = changes.sidebarOpen.newValue;
          if (newState !== this.state.isOpen) {
            this.state.isOpen = newState;
            if (newState) {
              this.openSidebar();
            } else {
              this.closeSidebar();
            }
          }
        }
      });
    }
  }

  startSummarization() {
    // Determine content type and start appropriate summarization
    if (this.state.currentUrl.includes('youtube.com')) {
      this.summarizeYouTube();
    } else {
      this.summarizePage();
    }
  }

  toggleSidebar() {
    const sidebar = document.getElementById('websumm-sidebar');
    const toggle = document.getElementById('websumm-toggle');
    
    this.state.isOpen = !this.state.isOpen;
    
    if (this.state.isOpen) {
      this.openSidebar();
    } else {
      this.closeSidebar();
    }
    
    // Save the state so it persists across tabs
    this.saveSidebarState();
  }

  openSidebar() {
    const sidebar = document.getElementById('websumm-sidebar');
    const toggle = document.getElementById('websumm-toggle');
    
    if (sidebar && toggle) {
      sidebar.style.right = '0px';
      toggle.style.right = '470px';
      this.state.isOpen = true;
      this.saveSidebarState();
    }
  }

  closeSidebar() {
    const sidebar = document.getElementById('websumm-sidebar');
    const toggle = document.getElementById('websumm-toggle');
    
    this.state.isOpen = false;
    if (sidebar && toggle) {
      sidebar.style.right = '-450px';
      toggle.style.right = '20px';
    }
    
    // Save the state so it persists across tabs
    this.saveSidebarState();
  }

  async summarizePage() {
    this.showProgressSteps();
    this.setLoading(true);
    this.clearMessages();

    try {
      this.updateProgress(1, "Content extraction");
      const content = await this.extractPageContent();
      
      if (!content || content.trim().length < 100) {
        throw new Error('Not enough content found on this page to summarize');
      }

      this.updateProgress(3, "AI analysis");
      const summary = await this.callGeminiAPI(content);
      
      this.updateProgress(4, "Generating summary");
      setTimeout(() => {
        this.showResults(summary);
      }, 1000);
      
    } catch (error) {
      this.hideProgressSteps();
      this.showError(error.message);
      console.error('Error summarizing page:', error);
    } finally {
      this.setLoading(false);
    }
  }

  async summarizeYouTube() {
    this.showProgressSteps();
    this.setLoading(true);
    this.clearMessages();

    try {
      this.updateProgress(1, "Content extraction");
      
      // Direct content extraction without using chrome.tabs.query
      let response;
      try {
        // Try to get transcript directly from the page
        const transcriptData = await this.extractYouTubeTranscript();
        response = {
          success: true,
          content: transcriptData.content,
          metadata: transcriptData.metadata
        };
      } catch (error) {
        // If direct extraction fails, try message passing
        try {
          response = await new Promise((resolve, reject) => {
            if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
              chrome.runtime.sendMessage({action: 'getYouTubeTranscript'}, (response) => {
                if (chrome.runtime.lastError) {
                  reject(new Error(chrome.runtime.lastError.message));
                } else if (!response) {
                  reject(new Error('No response from background script'));
                } else {
                  resolve(response);
                }
              });
            } else {
              reject(new Error('Chrome extension context not available'));
            }
          });
        } catch (msgError) {
          throw new Error(`Could not extract YouTube transcript: ${error.message}. Please ensure the video has captions enabled.`);
        }
      }

      if (!response.success) {
        throw new Error(response.error);
      }

      const content = response.content;
      const metadata = response.metadata;
      
      if (!content || content.trim().length < 100) {
        throw new Error('Could not extract sufficient content from this YouTube video. Please try:\n1. Ensure the video has captions/subtitles\n2. Wait for the video to fully load\n3. Try refreshing the page');
      }

      this.updateProgress(2, "Processing data");
      await this.delay(800);
      
      this.updateProgress(3, "AI analysis");
      await this.delay(800);
      
      // Enhanced prompt for comprehensive analysis with language-specific instructions
      let enhancedPrompt;
      if (this.state.selectedLanguage === 'oriya') {
        enhancedPrompt = `ଏହି YouTube ଭିଡିଓର ବିଷୟବସ୍ତୁକୁ ବିଶ୍ଳେଷଣ କରନ୍ତୁ ଏବଂ ମୁଖ୍ୟ ଶିକ୍ଷା ସହିତ ଏକ ବ୍ୟାପକ ସାରାଂଶ ପ୍ରଦାନ କରନ୍ତୁ:

ବିଶ୍ଳେଷଣ କରିବାକୁ ଥିବା ବିଷୟବସ୍ତୁ:
${content}

ଦୟାକରି ପ୍ରଦାନ କରନ୍ତୁ:
1. ମୁଖ୍ୟ ବିଷୟ: ଏହି ଭିଡିଓଟି କ'ଣ ବିଷୟରେ?
2. ମୁଖ୍ୟ ବିନ୍ଦୁଗୁଡ଼ିକ: ୩-୫ଟି ମୁଖ୍ୟ ବିନ୍ଦୁ ବା ଯୁକ୍ତି
3. ଶିକ୍ଷା: ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଜ୍ଞାନ ବା ପାଠ
4. ଲକ୍ଷ୍ୟ ଦର୍ଶକ: କିଏ ଏହି ବିଷୟବସ୍ତୁରୁ ଉପକୃତ ହେବେ?

ସାରାଂଶକୁ ଆକର୍ଷଣୀୟ ଏବଂ ସୂଚନାପ୍ରଦ ରଖନ୍ତୁ (୨୦୦-୩୦୦ ଶବ୍ଦ)।`;
      } else if (this.state.selectedLanguage === 'hindi') {
        enhancedPrompt = `इस YouTube वीडियो की सामग्री का विश्लेषण करें और मुख्य शिक्षाओं के साथ एक व्यापक सारांश प्रदान करें:

विश्लेषण करने हेतु सामग्री:
${content}

कृपया प्रदान करें:
1. मुख्य विषय: यह वीडियो किस बारे में है?
2. मुख्य बिंदु: 3-5 मुख्य बिंदु या तर्क
3. शिक्षा: महत्वपूर्ण अंतर्दृष्टि या पाठ
4. लक्षित दर्शक: कौन इस सामग्री से लाभान्वित होगा?

सारांश को आकर्षक और जानकारीपूर्ण रखें (200-300 शब्द)।`;
      } else {
        enhancedPrompt = `Analyze this YouTube video content and provide a comprehensive summary with key takeaways:

CONTENT TO ANALYZE:
${content}

Please provide:
1. MAIN TOPIC: What is this video about?
2. KEY POINTS: 3-5 main points or arguments
3. TAKEAWAYS: Important insights or lessons
4. TARGET AUDIENCE: Who would benefit from this content?

Keep the summary engaging and informative (200-300 words).`;
      }

      const summary = await this.callGeminiAPI(content, true, enhancedPrompt);
      
      this.updateProgress(4, "Generating summary");
      
      // Store analysis metadata
      this.state.lastAnalysis = {
        type: 'youtube',
        source: metadata?.source || 'YouTube Content',
        contentLength: content.length,
        timestamp: new Date().toLocaleString()
      };
      
      setTimeout(() => {
        this.showResults(summary);
      }, 1500);
      
    } catch (error) {
      this.hideProgressSteps();
      let errorMessage = error.message;
      
      if (errorMessage.includes('transcript') || errorMessage.includes('content')) {
        errorMessage += '\n\n🛠️ Troubleshooting tips:\n• Check if the video has captions enabled\n• Try clicking the "CC" button on the video player\n• Some videos may not have transcripts available\n• Try using page analysis for video description';
      }
      
      this.showError(errorMessage);
      console.error('Error summarizing YouTube video:', error);
    } finally {
      this.setLoading(false);
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  showProgressSteps() {
    document.getElementById('progress-section').style.display = 'block';
    document.getElementById('results-section').style.display = 'none';
    
    // Reset all steps
    document.querySelectorAll('.step-structured').forEach(step => {
      step.classList.remove('completed', 'current');
    });
  }

  updateProgress(stepNumber, message) {
    // Mark previous steps as completed
    for (let i = 1; i < stepNumber; i++) {
      const step = document.getElementById(`step-${i}`);
      if (step) {
        step.classList.add('completed');
        step.classList.remove('current');
        const dot = step.querySelector('.step-indicator-structured');
        if (dot) {
          dot.classList.add('completed');
          dot.classList.remove('current');
        }
      }
    }
    
    // Mark current step
    const currentStep = document.getElementById(`step-${stepNumber}`);
    if (currentStep) {
      currentStep.classList.add('current');
      currentStep.classList.remove('completed');
      const dot = currentStep.querySelector('.step-indicator-structured');
      if (dot) {
        dot.classList.add('current');
        dot.classList.remove('completed');
      }
    }
  }

  hideProgressSteps() {
    document.getElementById('progress-section').style.display = 'none';
    document.getElementById('results-section').style.display = 'block';
  }

  showResults(summary) {
    this.hideProgressSteps();
    this.state.summary = summary;
    
    const summaryElement = document.getElementById('websumm-summary-text');
    summaryElement.innerHTML = `
      <div class="analysis-complete-structured">
        <div class="completion-header-structured">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2"/>
            <polyline points="22,4 12,14.01 9,11.01" stroke="currentColor" stroke-width="2"/>
          </svg>
          <strong>Analysis Complete</strong>
        </div>
        <div class="summary-content-final">
          ${this.formatSummaryParagraphs(summary)}
        </div>
      </div>
    `;
    
    // Show footer buttons and stats
    document.getElementById('websumm-copy').style.display = 'flex';
    document.getElementById('websumm-share').style.display = 'flex';
    document.getElementById('footer-stats').style.display = 'flex';
    
    // Update footer stats
    document.getElementById('content-length').textContent = summary.length.toLocaleString();
  }

  async extractPageContent() {
    // Remove unwanted elements
    const elementsToRemove = document.querySelectorAll('script, style, nav, header, footer, .ads, .advertisement, #websumm-sidebar, #websumm-toggle');
    const contentClone = document.body.cloneNode(true);
    
    // Remove unwanted elements from clone
    contentClone.querySelectorAll('script, style, nav, header, footer, .ads, .advertisement, #websumm-sidebar, #websumm-toggle').forEach(el => el.remove());
    
    // Get main content areas
    const mainContent = contentClone.querySelector('main, article, .content, #content, .post, .entry') || contentClone;
    
    return (mainContent.innerText || mainContent.textContent || '').substring(0, 50000);
  }

  async extractYouTubeTranscript() {
    if (!window.location.hostname.includes('youtube.com')) {
      throw new Error('Not a YouTube page');
    }

    console.log('Starting YouTube transcript extraction...');

    // Try multiple methods to get transcript
    const methods = [
      () => this.getTranscriptFromPanel(),
      () => this.getTranscriptFromDescription(),
      () => this.getTranscriptFromCaptions()
    ];

    for (const method of methods) {
      try {
        const result = await method();
        if (result && result.content && result.content.length > 100) {
          return result;
        }
      } catch (error) {
        console.log('Method failed, trying next:', error.message);
      }
    }

    throw new Error('Could not extract transcript. Please ensure captions are available.');
  }

  async getTranscriptFromPanel() {
    // Try to find and click transcript button
    const transcriptSelectors = [
      'button[aria-label*="transcript" i]',
      'yt-button-renderer[aria-label*="transcript" i]',
      '[aria-label*="Show transcript" i]',
      '[aria-label*="transcript" i]',
      'button[title*="transcript" i]',
      '.ytp-menuitem[aria-label*="transcript" i]'
    ];

    let transcriptButton = null;
    for (const selector of transcriptSelectors) {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        if (element.offsetParent !== null && !element.disabled) {
          transcriptButton = element;
          break;
        }
      }
      if (transcriptButton) break;
    }

    if (transcriptButton) {
      console.log('Found transcript button, clicking...');
      
      // Scroll into view and click
      transcriptButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Try multiple click methods
      try {
        transcriptButton.click();
      } catch (e) {
        // Alternative click method
        const event = new MouseEvent('click', {
          view: window,
          bubbles: true,
          cancelable: true
        });
        transcriptButton.dispatchEvent(event);
      }
      
      // Wait for transcript panel to load
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Extract transcript content with multiple attempts
      for (let attempt = 0; attempt < 3; attempt++) {
        const transcriptContentSelectors = [
          'ytd-transcript-segment-renderer .segment-text',
          '[data-testid="transcript-entry"] .segment-text',
          '.ytd-transcript-segment-renderer yt-formatted-string',
          '.transcript-entry .cue-text',
          'yt-formatted-string.segment-text',
          '.segment-text',
          '.transcript-entry',
          'ytd-transcript-body-renderer .segment-text'
        ];
        
        for (const contentSelector of transcriptContentSelectors) {
          const transcriptEntries = document.querySelectorAll(contentSelector);
          if (transcriptEntries.length > 0) {
            const transcriptText = Array.from(transcriptEntries)
              .map(entry => entry.textContent.trim())
              .filter(text => text.length > 0)
              .join(' ');
            
            if (transcriptText.length > 100) {
              console.log(`Successfully extracted ${transcriptText.length} characters of transcript`);
              return {
                content: transcriptText,
                metadata: {
                  type: 'transcript',
                  source: 'YouTube Transcript Panel',
                  entriesCount: transcriptEntries.length
                }
              };
            }
          }
        }
        
        // Wait a bit more if no content found
        if (attempt < 2) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }

    throw new Error('Transcript panel not found or empty');
  }

  async getTranscriptFromDescription() {
    // Try to expand description if it's collapsed
    const expandButtons = document.querySelectorAll(
      'tp-yt-paper-button[aria-label*="more" i], ' +
      'button[aria-label*="Show more" i], ' +
      '.more-button, ' +
      'ytd-text-inline-expander #more, ' +
      '#expand, ' +
      '.expand-button'
    );
    
    for (const button of expandButtons) {
      if (button.offsetParent !== null && !button.hasAttribute('hidden')) {
        try {
          button.click();
          await new Promise(resolve => setTimeout(resolve, 1000));
          break;
        } catch (e) {
          console.warn('Could not click expand button:', e);
        }
      }
    }

    // Try to extract content from video description
    const descriptionSelectors = [
      '#description yt-formatted-string',
      '.description yt-formatted-string',
      '#meta-contents #description',
      'ytd-video-secondary-info-renderer #description',
      'ytd-expandable-video-description-body-renderer',
      '#description .content',
      '.description-content',
      '#watch-description-text',
      'ytd-text-inline-expander .content'
    ];

    for (const selector of descriptionSelectors) {
      const descElement = document.querySelector(selector);
      if (descElement) {
        const description = (descElement.textContent || descElement.innerText || '').trim();
        if (description.length > 100) {
          console.log(`Found description content: ${description.length} characters`);
          return {
            content: description,
            metadata: {
              type: 'description',
              source: 'YouTube Video Description',
              entriesCount: 1
            }
          };
        }
      }
    }

    throw new Error('No description content found');
  }

  async getTranscriptFromCaptions() {
    // Try to extract from video title and other metadata
    const videoTitle = document.querySelector('h1.ytd-video-primary-info-renderer, h1 yt-formatted-string')?.textContent?.trim();
    const channelName = document.querySelector('#channel-name a, .ytd-channel-name a')?.textContent?.trim();
    
    if (videoTitle) {
      const metadata = [
        `Video Title: ${videoTitle}`,
        channelName ? `Channel: ${channelName}` : '',
        `URL: ${window.location.href}`
      ].filter(Boolean).join('\n');

      return {
        content: metadata + '\n\nNote: Full transcript not available. This is basic video information for analysis.',
        metadata: {
          type: 'metadata',
          source: 'YouTube Video Metadata',
          entriesCount: 1
        }
      };
    }

    throw new Error('No video metadata found');
  }

  async callGeminiAPI(content, isYouTube = false, customPrompt = null) {
    if (!this.state.apiKey.trim()) {
      throw new Error('API key not available. Please check the configuration.');
    }

    // Language mapping with enhanced instructions for better AI understanding
    const languageInstructions = {
      english: 'Provide the response in English language only.',
      hindi: 'कृपया अपना सम्पूर्ण उत्तर केवल हिंदी भाषा में ही प्रदान करें। सभी विश्लेषण, मुख्य बिंदु और निष्कर्ष हिंदी में लिखें। (Please provide your complete response only in Hindi language. Write all analysis, key points and conclusions in Hindi.)',
      oriya: 'ଦୟାକରି ଆପଣଙ୍କର ସମ୍ପୂର୍ଣ୍ଣ ଉତ୍ତରକୁ କେବଳ ଓଡ଼ିଆ ଭାଷାରେ ପ୍ରଦାନ କରନ୍ତୁ। ସମସ୍ତ ବିଶ୍ଳେଷଣ, ମୁଖ୍ୟ ବିନ୍ଦୁ ଏବଂ ସିଦ୍ଧାନ୍ତ ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ। (Please provide your complete response only in Oriya language. Write all analysis, key points and conclusions in Oriya.)'
    };

    const languageInstruction = languageInstructions[this.state.selectedLanguage] || languageInstructions.english;

    let prompt;
    if (customPrompt) {
      prompt = `${customPrompt}\n\n🌐 LANGUAGE INSTRUCTION: ${languageInstruction}`;
    } else if (isYouTube) {
      if (this.state.selectedLanguage === 'oriya') {
        prompt = `ଏହି YouTube ଭିଡିଓର ବିଷୟବସ୍ତୁକୁ ବିସ୍ତୃତ ଭାବରେ ବିଶ୍ଳେଷଣ କରନ୍ତୁ। ଏକ ବିସ୍ତୃତ ସାରାଂଶ ପ୍ରଦାନ କରନ୍ତୁ ଯେଉଁଥିରେ ଅନ୍ତର୍ଭୁକ୍ତ ଥିବ:

1. ମୁଖ୍ୟ ବିଷୟ ଏବଂ ସମୀକ୍ଷା: ଏହି ଭିଡିଓଟି କ'ଣ ବିଷୟରେ?
2. ମୁଖ୍ୟ ବିନ୍ଦୁଗୁଡ଼ିକ: ସବୁଠାରୁ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ବିନ୍ଦୁ ବା ଯୁକ୍ତିଗୁଡ଼ିକର ତାଲିକା (୩-୫ଟି ମୁଖ୍ୟ ବିନ୍ଦୁ)
3. ମୁଖ୍ୟ ଶିକ୍ଷା: ଦର୍ଶକମାନେ କ'ଣ ମନେ ରଖିବା କିମ୍ବା ଶିଖିବା ଉଚିତ?
4. ବ୍ୟବହାରିକ ଜ୍ଞାନ: କୌଣସି କାର୍ଯ୍ୟକ୍ଷମ ପରାମର୍ଶ ବା ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ସୂଚନା

ବିଶ୍ଳେଷଣ କରିବାକୁ ଥିବା ବିଷୟବସ୍ତୁ:
${content}

ଦୟାକରି ଏକ ସୁ-ସଂଗଠିତ, ଆକର୍ଷଣୀୟ ସାରାଂଶ ପ୍ରଦାନ କରନ୍ତୁ ଯାହା ୨୫୦-୩୦ୠଶବ୍ଦର ଏବଂ ଏହି ଭିଡିଓର ମୂଳ ତତ୍ତ୍ୱ ଏବଂ ମୂଲ୍ୟକୁ ଧରିଥାଏ।

🌐 ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ: ${languageInstruction}`;
      } else if (this.state.selectedLanguage === 'hindi') {
        prompt = `इस YouTube वीडियो की सामग्री का व्यापक विश्लेषण करें। एक विस्तृत सारांश प्रदान करें जिसमें शामिल हो:

1. मुख्य विषय और अवलोकन: यह वीडियो किस बारे में है?
2. मुख्य बिंदु: सबसे महत्वपूर्ण बिंदुओं या तर्कों की सूची (3-5 मुख्य बिंदु)
3. मुख्य शिक्षा: दर्शकों को क्या याद रखना या सीखना चाहिए?
4. व्यावहारिक अंतर्दृष्टि: कोई क्रियान्वित सलाह या महत्वपूर्ण जानकारी

विश्लेषण करने हेतु सामग्री:
${content}

कृपया एक सुव्यवस्थित, आकर्षक सारांश प्रदान करें जो 250-300 शब्दों का हो और इस वीडियो के सार और मूल्य को दर्शाता हो।

🌐 महत्वपूर्ण: ${languageInstruction}`;
      } else {
        prompt = `Analyze this YouTube video content comprehensively. Provide a detailed summary that includes:

1. Main Topic & Overview: What is this video about?
2. Key Points: List the most important points or arguments (3-5 main points)
3. Key Takeaways: What should viewers remember or learn?
4. Practical Insights: Any actionable advice or important information

Content to analyze:
${content}

Please provide a well-structured, engaging summary of 250-300 words that captures the essence and value of this video.

🌐 IMPORTANT: ${languageInstruction}`;
      }
    } else {
      if (this.state.selectedLanguage === 'oriya') {
        prompt = `ନିମ୍ନଲିଖିତ ୱେବପେଜ୍ ବିଷୟବସ୍ତୁକୁ ବିଶ୍ଳେଷଣ ଏବଂ ସାରାଂଶ କରନ୍ତୁ। ମୁଖ୍ୟ ବିନ୍ଦୁ, ମୁଖ୍ୟ ସୂଚନା ଏବଂ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ବିବରଣୀ ଉପରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ। ଏକ ସ୍ପଷ୍ଟ, ସଂକ୍ଷିପ୍ତ ସାରାଂଶ ପ୍ରଦାନ କରନ୍ତୁ ଯାହା ୨୦୦-୨୫୦ ଶବ୍ଦର:

${content}

🌐 ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ: ${languageInstruction}`;
      } else if (this.state.selectedLanguage === 'hindi') {
        prompt = `निम्नलिखित वेबपेज सामग्री का विश्लेषण और सारांश करें। मुख्य बिंदुओं, मुख्य जानकारी और महत्वपूर्ण विवरणों पर ध्यान दें। एक स्पष्ट, संक्षिप्त सारांश प्रदान करें जो 200-250 शब्दों का हो:

${content}

🌐 महत्वपूर्ण: ${languageInstruction}`;
      } else {
        prompt = `Analyze and summarize the following webpage content. Focus on the main points, key information, and important details. Provide a clear, concise summary of 200-250 words:

${content}

🌐 IMPORTANT: ${languageInstruction}`;
      }
    }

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
          maxOutputTokens: 600, // Increased for multilingual responses
          topP: 0.8,
          topK: 40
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

  showAnalysisInfo() {
    const infoElement = document.getElementById('websumm-analysis-info');
    if (infoElement && this.state.lastAnalysis) {
      const { type, source, contentLength, timestamp } = this.state.lastAnalysis;
      infoElement.innerHTML = `
        <span class="info-badge">📊 ${type.toUpperCase()} Analysis</span>
        <div class="analysis-details">
          <small>Source: ${source}</small><br>
          <small>Processed: ${contentLength?.toLocaleString()} characters</small><br>
          <small>Time: ${timestamp}</small>
        </div>
      `;
      infoElement.style.display = 'block';
    }
  }

  clearAnalysisInfo() {
    const infoElement = document.getElementById('websumm-analysis-info');
    if (infoElement) {
      infoElement.style.display = 'none';
    }
  }

  formatSummaryParagraphs(summary) {
    // Split summary into paragraphs and format properly
    let formattedSummary = summary
      // Split by numbered points and format them properly
      .replace(/(\d+\.\s*)/g, '\n\n<div class="summary-point"><strong>$1</strong>')
      // Close the point divs
      .replace(/(\n\n<div class="summary-point"><strong>\d+\.\s*<\/strong>[^]*?)(?=\n\n<div class="summary-point">|$)/g, '$1</div>')
      // Split by double line breaks to create paragraphs
      .split('\n\n')
      .map(paragraph => {
        paragraph = paragraph.trim();
        if (paragraph) {
          // If it's already a summary point div, return as is
          if (paragraph.includes('<div class="summary-point">')) {
            return paragraph;
          }
          // Otherwise wrap in paragraph tags
          return `<p class="summary-paragraph">${paragraph}</p>`;
        }
        return '';
      })
      .filter(p => p.length > 0)
      .join('\n\n');

    return formattedSummary;
  }

  async shareAnalysis() {
    try {
      if (navigator.share && this.state.summary) {
        await navigator.share({
          title: 'WebSumm AI Analysis',
          text: this.state.summary,
          url: window.location.href
        });
        this.showSuccess('✅ Analysis shared successfully!');
      } else if (navigator.clipboard) {
        // Fallback to copying URL with summary
        const shareText = `WebSumm AI Analysis:\n\n${this.state.summary}\n\nGenerated from: ${window.location.href}`;
        await navigator.clipboard.writeText(shareText);
        this.showSuccess('✅ Analysis details copied for sharing!');
      } else {
        this.showError('Sharing not supported on this device');
      }
      setTimeout(() => this.clearMessages(), 3000);
    } catch (error) {
      this.showError('Failed to share analysis');
      console.error('Share error:', error);
    }
  }

  async copyToClipboard() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(this.state.summary);
        this.showSuccess('✅ Analysis copied to clipboard!');
      } else {
        // Fallback for older browsers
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
        this.showSuccess('✅ Analysis copied to clipboard!');
      }
      setTimeout(() => this.clearMessages(), 2000);
    } catch (error) {
      this.showError('Failed to copy to clipboard');
      console.error('Copy error:', error);
    }
  }

  // UI State Management
  setLoading(loading) {
    this.state.isLoading = loading;
    this.updateButtonStates();
    this.updateLoadingStatus();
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
    this.updateButtonStates();
    // Show copy button when summary is available
    const copyBtn = document.getElementById('websumm-copy');
    if (copyBtn) {
      copyBtn.style.display = 'inline-block';
    }
  }

  clearSummary() {
    this.state.summary = '';
    this.state.lastAnalysis = null;
    this.clearAnalysisInfo();
    this.updateSummary();
    this.updateButtonStates();
  }

  // UI Update Methods
  updateButtonStates() {
    const buttons = ['websumm-save-key', 'websumm-summarize-page', 'websumm-summarize-youtube'];
    const hasApiKey = this.state.apiKey.trim().length > 0;
    
    buttons.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        if (id === 'websumm-save-key') {
          btn.disabled = this.state.isLoading;
        } else {
          btn.disabled = this.state.isLoading || !hasApiKey;
        }
      }
    });

    // Update footer button visibility
    const copyBtn = document.getElementById('websumm-copy');
    const shareBtn = document.getElementById('websumm-share');
    const footerStats = document.getElementById('footer-stats');
    
    if (this.state.summary.trim().length > 0) {
      if (copyBtn) copyBtn.style.display = 'flex';
      if (shareBtn) shareBtn.style.display = 'flex';
      if (footerStats) footerStats.style.display = 'flex';
    } else {
      if (copyBtn) copyBtn.style.display = 'none';
      if (shareBtn) shareBtn.style.display = 'none';
      if (footerStats) footerStats.style.display = 'none';
    }

    // Update loading text with enhanced styling
    const pageBtn = document.getElementById('websumm-summarize-page');
    const youtubeBtn = document.getElementById('websumm-summarize-youtube');
    
    if (this.state.isLoading) {
      if (pageBtn) pageBtn.innerHTML = '<div class="spinner"></div>🧠 Analyzing...<span class="btn-subtitle">Processing content with AI</span>';
      if (youtubeBtn) youtubeBtn.innerHTML = '<div class="spinner"></div>🎬 Processing...<span class="btn-subtitle">Extracting video insights</span>';
    } else {
      if (pageBtn) pageBtn.innerHTML = '📄 Analyze Current Page<span class="btn-subtitle">Extract key insights from this webpage</span>';
      if (youtubeBtn) youtubeBtn.innerHTML = '🎥 Deep Video Analysis<span class="btn-subtitle">Comprehensive transcript & content analysis</span>';
    }
  }

  updateLoadingStatus() {
    const statusIndicators = document.querySelectorAll('.status-indicator');
    statusIndicators.forEach((indicator, index) => {
      if (index === 1) { // Analysis status
        indicator.className = `status-indicator ${this.state.isLoading ? 'status-loading' : 'status-ready'}`;
      }
    });
  }

  updateApiStatus() {
    const apiStatus = document.querySelector('.section .status-indicator');
    if (apiStatus) {
      apiStatus.className = `status-indicator ${this.state.apiKey ? 'status-ready' : 'status-error'}`;
    }
  }

  updateMessages() {
    const errorDiv = document.getElementById('websumm-error');
    const successDiv = document.getElementById('websumm-success');
    
    if (errorDiv) {
      if (this.state.error) {
        const errorSpan = errorDiv.querySelector('span');
        if (errorSpan) {
          errorSpan.innerHTML = this.state.error.replace(/\n/g, '<br>');
        }
        errorDiv.style.display = 'block';
        // Add shake animation
        errorDiv.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => { errorDiv.style.animation = ''; }, 500);
      } else {
        errorDiv.style.display = 'none';
      }
    }
    
    if (successDiv) {
      if (this.state.successMessage) {
        const successSpan = successDiv.querySelector('span');
        if (successSpan) {
          successSpan.textContent = this.state.successMessage;
        } else {
          successDiv.innerHTML = `✅ ${this.state.successMessage}`;
        }
        successDiv.style.display = 'block';
        // Add fade in animation
        successDiv.style.animation = 'fadeIn 0.3s ease-in-out';
        setTimeout(() => { successDiv.style.animation = ''; }, 300);
      } else {
        successDiv.style.display = 'none';
      }
    }
  }

  updateSummary() {
    const summaryText = document.getElementById('websumm-summary-text');
    const copyButton = document.getElementById('websumm-copy');
    
    if (summaryText) {
      if (this.state.summary) {
        summaryText.innerHTML = `<div style="margin-bottom: 12px;"><strong>📊 AI Analysis Complete</strong></div>${this.state.summary}`;
        summaryText.className = 'summary-text';
        if (copyButton) {
          copyButton.style.display = 'block';
          copyButton.innerHTML = '📋 Copy Analysis';
        }
        // Add success animation
        summaryText.style.animation = 'slideInUp 0.4s ease-out';
        setTimeout(() => { summaryText.style.animation = ''; }, 400);
      } else {
        summaryText.innerHTML = '<strong>Ready for Analysis</strong><br>Select an analysis option above to generate intelligent insights about the current page content using advanced AI technology.';
        summaryText.className = 'summary-placeholder';
        if (copyButton) copyButton.style.display = 'none';
      }
    }
  }

  updateCurrentUrl() {
    const urlElement = document.getElementById('websumm-current-url');
    if (urlElement) {
      urlElement.textContent = this.state.currentUrl;
    }
    
    // Show/hide YouTube button
    const youtubeBtn = document.getElementById('websumm-summarize-youtube');
    if (youtubeBtn) {
      if (this.state.currentUrl.includes('youtube.com')) {
        youtubeBtn.style.display = 'block';
      } else {
        youtubeBtn.style.display = 'none';
      }
    }
  }
}

// Initialize the sidebar when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Prevent multiple instances
    if (!document.getElementById('websumm-sidebar')) {
      try {
        new WebSummAISidebar();
      } catch (error) {
        console.error('Error initializing WebSumm AI Sidebar:', error);
      }
    }
  });
} else {
  // Prevent multiple instances
  if (!document.getElementById('websumm-sidebar')) {
    try {
      new WebSummAISidebar();
    } catch (error) {
      console.error('Error initializing WebSumm AI Sidebar:', error);
    }
  }
}

// Also listen for page navigation events to reinitialize if needed
window.addEventListener('popstate', () => {
  setTimeout(() => {
    if (!document.getElementById('websumm-sidebar')) {
      try {
        new WebSummAISidebar();
      } catch (error) {
        console.error('Error reinitializing WebSumm AI Sidebar:', error);
      }
    }
  }, 100);
});
