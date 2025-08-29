// Background script for the Chrome extension
// Handles extension installation and toolbar button clicks

chrome.runtime.onInstalled.addListener(() => {
  console.log('WebSumm-AI extension installed');
});

// Handle toolbar button clicks to toggle sidebar
chrome.action.onClicked.addListener(async (tab) => {
  try {
    // Get current sidebar state
    const result = await chrome.storage.local.get(['sidebarOpen']);
    const currentState = result.sidebarOpen || false;
    const newState = !currentState;
    
    // Save the new state
    await chrome.storage.local.set({ sidebarOpen: newState });
    
    // Inject the sidebar toggle functionality
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: toggleSidebarFromToolbar,
      args: [newState]
    });
  } catch (error) {
    console.error('Error toggling sidebar:', error);
  }
});

// Function to toggle sidebar from toolbar (injected into the page)
function toggleSidebarFromToolbar(newState) {
  const sidebar = document.getElementById('websumm-sidebar');
  const toggle = document.getElementById('websumm-toggle');
  
  if (sidebar && toggle) {
    if (newState) {
      sidebar.style.right = '0px';
      toggle.style.right = '470px';
    } else {
      sidebar.style.right = '-450px';
      toggle.style.right = '20px';
    }
  }
}

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPageContent') {
    // This will be handled by content script injection
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (chrome.runtime.lastError) {
        sendResponse({error: chrome.runtime.lastError.message});
        return;
      }
      
      if (!tabs || tabs.length === 0) {
        sendResponse({error: 'No active tab found'});
        return;
      }
      
      chrome.scripting.executeScript({
        target: {tabId: tabs[0].id},
        function: extractPageContent
      }, (results) => {
        if (chrome.runtime.lastError) {
          sendResponse({error: chrome.runtime.lastError.message});
        } else if (results && results[0]) {
          sendResponse({content: results[0].result});
        } else {
          sendResponse({error: 'Failed to extract page content'});
        }
      });
    });
    return true; // Will respond asynchronously
  }
  
  if (request.action === 'getYouTubeTranscript') {
    // Handle YouTube transcript extraction
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (chrome.runtime.lastError) {
        sendResponse({success: false, error: chrome.runtime.lastError.message});
        return;
      }
      
      if (!tabs || tabs.length === 0) {
        sendResponse({success: false, error: 'No active tab found'});
        return;
      }
      
      chrome.scripting.executeScript({
        target: {tabId: tabs[0].id},
        function: extractYouTubeTranscriptFromPage
      }, (results) => {
        if (chrome.runtime.lastError) {
          sendResponse({success: false, error: chrome.runtime.lastError.message});
        } else if (results && results[0] && results[0].result) {
          sendResponse(results[0].result);
        } else {
          sendResponse({success: false, error: 'Failed to extract YouTube transcript'});
        }
      });
    });
    return true; // Will respond asynchronously
  }
});

// Function to extract page content (injected into the page)
function extractPageContent() {
  // Remove script and style elements
  const scripts = document.querySelectorAll('script, style, nav, header, footer, #websumm-sidebar, #websumm-toggle');
  const clone = document.body.cloneNode(true);
  
  // Remove unwanted elements from clone
  clone.querySelectorAll('script, style, nav, header, footer, #websumm-sidebar, #websumm-toggle').forEach(el => el.remove());
  
  // Get main content
  const content = clone.innerText || clone.textContent || '';
  return content.trim().substring(0, 50000); // Limit content size
}

// Function to extract YouTube transcript (injected into YouTube pages)
function extractYouTubeTranscriptFromPage() {
  if (!window.location.hostname.includes('youtube.com')) {
    return {success: false, error: 'Not a YouTube page'};
  }

  try {
    // Try to find transcript panel first
    const transcriptSelectors = [
      'ytd-transcript-segment-renderer .segment-text',
      '[data-testid="transcript-entry"] .segment-text',
      '.ytd-transcript-segment-renderer yt-formatted-string',
      '.transcript-entry .cue-text',
      'yt-formatted-string.segment-text',
      '.segment-text'
    ];
    
    for (const selector of transcriptSelectors) {
      const transcriptEntries = document.querySelectorAll(selector);
      if (transcriptEntries.length > 0) {
        const transcriptText = Array.from(transcriptEntries)
          .map(entry => entry.textContent.trim())
          .filter(text => text.length > 0)
          .join(' ');
        
        if (transcriptText.length > 100) {
          return {
            success: true,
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

    // Fallback to video description
    const descriptionSelectors = [
      '#description yt-formatted-string',
      '.description yt-formatted-string',
      '#meta-contents #description',
      'ytd-video-secondary-info-renderer #description'
    ];

    for (const selector of descriptionSelectors) {
      const descElement = document.querySelector(selector);
      if (descElement) {
        const description = descElement.textContent.trim();
        if (description.length > 200) {
          return {
            success: true,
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

    // Last resort: video metadata
    const videoTitle = document.querySelector('h1.ytd-video-primary-info-renderer, h1 yt-formatted-string')?.textContent?.trim();
    const channelName = document.querySelector('#channel-name a, .ytd-channel-name a')?.textContent?.trim();
    
    if (videoTitle) {
      const metadata = [
        `Video Title: ${videoTitle}`,
        channelName ? `Channel: ${channelName}` : '',
        `URL: ${window.location.href}`
      ].filter(Boolean).join('\n');

      return {
        success: true,
        content: metadata + '\n\nNote: Full transcript not available. This is basic video information for analysis.',
        metadata: {
          type: 'metadata',
          source: 'YouTube Video Metadata',
          entriesCount: 1
        }
      };
    }

    return {success: false, error: 'No transcript or video content found'};
  } catch (error) {
    return {success: false, error: error.message};
  }
}
