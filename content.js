// Content script for extracting page content and YouTube transcripts

// Enhanced function to extract YouTube video transcript with comprehensive content analysis
async function getYouTubeTranscript() {
  if (!window.location.hostname.includes('youtube.com')) {
    throw new Error('Not a YouTube page');
  }

  console.log('Starting comprehensive YouTube content extraction...');

  // Method 1: Advanced transcript extraction with better selectors
  const transcriptSelectors = [
    'button[aria-label*="transcript" i]',
    'yt-button-renderer[aria-label*="transcript" i]',
    '[aria-label*="Show transcript" i]',
    '[aria-label*="transcript" i]',
    '.ytp-menuitem[aria-label*="transcript" i]',
    'button:contains("Show transcript")',
    'button:contains("Transcript")',
    '#description button[aria-label*="transcript" i]',
    'ytd-menu-renderer button[aria-label*="transcript" i]'
  ];

  for (const selector of transcriptSelectors) {
    try {
      const transcriptButton = document.querySelector(selector);
      if (transcriptButton && transcriptButton.offsetParent !== null) {
        console.log('Found transcript button:', selector);
        transcriptButton.click();
        
        // Wait longer for transcript panel to fully load
        await new Promise(resolve => setTimeout(resolve, 4000));
        
        // Enhanced selectors for transcript content
        const transcriptContentSelectors = [
          'ytd-transcript-segment-renderer .segment-text',
          '[data-testid="transcript-entry"] .segment-text',
          '.ytd-transcript-segment-renderer yt-formatted-string',
          '.transcript-entry .cue-text',
          'yt-formatted-string.segment-text',
          '.segment-text',
          '.transcript-entry',
          '.cue-group .cue',
          'ytd-transcript-body-renderer .segment-text'
        ];
        
        for (const contentSelector of transcriptContentSelectors) {
          const transcriptEntries = document.querySelectorAll(contentSelector);
          if (transcriptEntries.length > 0) {
            console.log(`Found ${transcriptEntries.length} transcript entries with selector:`, contentSelector);
            
            let fullTranscript = '';
            let processedEntries = 0;
            
            // Process all transcript entries for complete content
            Array.from(transcriptEntries).forEach((entry, index) => {
              const text = entry.textContent.trim();
              if (text.length > 0 && !text.match(/^\d+:\d+$/) && !text.includes('Subscribe')) {
                fullTranscript += text + ' ';
                processedEntries++;
              }
            });
            
            console.log(`Processed ${processedEntries} transcript entries, total length: ${fullTranscript.length}`);
            
            if (fullTranscript.length > 500) { // Ensure we have substantial content
              return {
                type: 'transcript',
                content: fullTranscript.trim(),
                entriesCount: processedEntries,
                source: 'YouTube Transcript'
              };
            }
          }
        }
        
        // If transcript panel opened but no content found, try scrolling to load more
        const transcriptContainer = document.querySelector('ytd-transcript-body-renderer, .transcript-container');
        if (transcriptContainer) {
          console.log('Scrolling transcript container to load more content...');
          transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Try again after scrolling
          for (const contentSelector of transcriptContentSelectors) {
            const transcriptEntries = document.querySelectorAll(contentSelector);
            if (transcriptEntries.length > 0) {
              let fullTranscript = '';
              Array.from(transcriptEntries).forEach(entry => {
                const text = entry.textContent.trim();
                if (text.length > 0 && !text.match(/^\d+:\d+$/)) {
                  fullTranscript += text + ' ';
                }
              });
              
              if (fullTranscript.length > 500) {
                return {
                  type: 'transcript',
                  content: fullTranscript.trim(),
                  entriesCount: transcriptEntries.length,
                  source: 'YouTube Transcript (Scrolled)'
                };
              }
            }
          }
        }
      }
    } catch (error) {
      console.log('Error with transcript selector:', selector, error);
    }
  }

  // Method 2: Enhanced video description and metadata extraction
  console.log('Extracting comprehensive video metadata and description...');
  
  const videoTitle = document.querySelector('h1.ytd-video-primary-info-renderer, #title h1, .title')?.textContent?.trim();
  const channelName = document.querySelector('#channel-name a, .ytd-channel-name a, #owner-text a')?.textContent?.trim();
  const viewsElement = document.querySelector('#info-strings yt-view-count-renderer, .view-count, #count .style-scope');
  const views = viewsElement?.textContent?.trim();
  const uploadDate = document.querySelector('#info-strings #date, .upload-date')?.textContent?.trim();
  
  // Enhanced description extraction
  const descriptionSelectors = [
    '#description-text',
    '#meta-contents #description',
    '.description-text',
    'yt-formatted-string#description-text',
    '#description .content',
    '.ytd-video-secondary-info-renderer #description',
    'ytd-expandable-video-description-body-renderer',
    '.ytd-expandable-video-description-body-renderer'
  ];

  let fullDescription = '';
  for (const selector of descriptionSelectors) {
    const description = document.querySelector(selector);
    if (description) {
      const descText = description.textContent.trim();
      if (descText.length > fullDescription.length) {
        fullDescription = descText;
      }
    }
  }

  // Try to expand description if there's a "Show more" button
  const showMoreBtn = document.querySelector('#description button, .more-button, [aria-label*="Show more" i]');
  if (showMoreBtn && showMoreBtn.offsetParent !== null) {
    try {
      showMoreBtn.click();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Re-extract description after expansion
      for (const selector of descriptionSelectors) {
        const description = document.querySelector(selector);
        if (description) {
          const descText = description.textContent.trim();
          if (descText.length > fullDescription.length) {
            fullDescription = descText;
          }
        }
      }
    } catch (error) {
      console.log('Error expanding description:', error);
    }
  }

  // Method 3: Extract video metadata and comments for additional context
  console.log('Extracting additional video context...');
  
  let videoContext = '';
  if (videoTitle) {
    videoContext += `Title: ${videoTitle}\n`;
  }
  if (channelName) {
    videoContext += `Channel: ${channelName}\n`;
  }
  if (views) {
    videoContext += `Views: ${views}\n`;
  }
  if (uploadDate) {
    videoContext += `Upload Date: ${uploadDate}\n`;
  }
  
  // Extract video tags/hashtags
  const hashtagElements = document.querySelectorAll('a[href*="/hashtag/"], .super-title a');
  if (hashtagElements.length > 0) {
    const hashtags = Array.from(hashtagElements).map(el => el.textContent.trim()).join(', ');
    videoContext += `Hashtags: ${hashtags}\n`;
  }

  // Extract top comments for additional context
  const commentSelectors = [
    '#content-text.ytd-comment-renderer',
    '.comment-text .yt-formatted-string',
    'yt-formatted-string#content-text'
  ];
  
  let topComments = '';
  for (const selector of commentSelectors) {
    const comments = document.querySelectorAll(selector);
    if (comments.length > 0) {
      const commentTexts = Array.from(comments)
        .slice(0, 5) // Get top 5 comments
        .map(comment => comment.textContent.trim())
        .filter(text => text.length > 20 && text.length < 500)
        .join('\n---\n');
      
      if (commentTexts.length > 100) {
        topComments = commentTexts;
        break;
      }
    }
  }

  // Combine all extracted content
  let combinedContent = videoContext;
  
  if (fullDescription.length > 100) {
    combinedContent += `\nDescription:\n${fullDescription}\n`;
  }
  
  if (topComments.length > 100) {
    combinedContent += `\nTop Comments:\n${topComments}\n`;
  }

  // If we have substantial content, return it
  if (combinedContent.length > 300) {
    return {
      type: 'metadata_enhanced',
      content: combinedContent,
      source: 'YouTube Video Metadata + Description + Comments'
    };
  }

  // Method 4: Comprehensive page content extraction as fallback
  console.log('Performing comprehensive page content extraction...');
  
  const mainContent = document.querySelector('#primary-inner, #content, main, body');
  if (mainContent) {
    const allText = mainContent.innerText || mainContent.textContent || '';
    const meaningfulLines = allText
      .split('\n')
      .map(line => line.trim())
      .filter(line => 
        line.length > 15 && 
        !line.includes('Subscribe') && 
        !line.includes('notification') &&
        !line.includes('Sign in') &&
        !line.includes('Skip navigation') &&
        !line.match(/^\d+$/) && // Remove lines that are just numbers
        !line.match(/^\d+:\d+$/) && // Remove timestamps
        !line.includes('•') && // Remove view counts
        line.length < 300 // Remove overly long lines that might be corrupted
      );
    
    // Get video-specific content
    const videoSpecificContent = meaningfulLines
      .filter(line => 
        line.length > 20 &&
        (line.includes('video') || line.includes('content') || line.includes('description') || 
         line.match(/[A-Z][a-z]+\s+[A-Z][a-z]+/) || // Title case phrases
         line.match(/\b(how|what|why|when|where|tips|guide|tutorial|review)\b/i))
      )
      .slice(0, 50)
      .join('\n');

    if (videoSpecificContent.length > 500) {
      return {
        type: 'page_content_enhanced',
        content: `YouTube Video Analysis:\n\n${videoSpecificContent}`,
        source: 'Enhanced Page Content Extraction'
      };
    }
    
    // Fallback to general content
    const generalContent = meaningfulLines.slice(0, 40).join('\n');
    if (generalContent.length > 300) {
      return {
        type: 'page_content_basic',
        content: `Extracted YouTube page content:\n${generalContent}`,
        source: 'Basic Page Content Extraction'
      };
    }
  }

  throw new Error('Could not extract sufficient content from this YouTube video. The video may not have captions/transcripts available, the page may still be loading, or the content is not accessible.');
}

// Function to extract general page content
function getPageContent() {
  // Clone the document to avoid modifying the original
  const clone = document.cloneNode(true);
  
  // Remove unwanted elements
  const unwantedElements = clone.querySelectorAll('script, style, nav, header, footer, .ads, .advertisement');
  unwantedElements.forEach(el => el.remove());
  
  // Get main content areas
  const mainContent = clone.querySelector('main, article, .content, #content, .post, .entry') || clone.body;
  
  return mainContent.innerText || mainContent.textContent || '';
}

// Listen for messages from the sidebar
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPageContent') {
    try {
      const content = getPageContent();
      sendResponse({ success: true, content: content.substring(0, 50000) });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  } else if (request.action === 'getYouTubeTranscript') {
    getYouTubeTranscript()
      .then(result => {
        // Handle both old string format and new object format
        if (typeof result === 'string') {
          sendResponse({ success: true, content: result });
        } else {
          sendResponse({ 
            success: true, 
            content: result.content,
            metadata: {
              type: result.type,
              source: result.source,
              entriesCount: result.entriesCount || 0
            }
          });
        }
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Will respond asynchronously
  }
});

// Inject professional CSS styles
function injectStyles() {
  if (document.getElementById('websumm-ai-styles')) return;
  
  const link = document.createElement('link');
  link.id = 'websumm-ai-styles';
  link.rel = 'stylesheet';
  link.href = chrome.runtime.getURL('sidebar-structured.css');
  document.head.appendChild(link);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectStyles);
} else {
  injectStyles();
}
