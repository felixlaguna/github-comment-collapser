// GitHub Comment Collapser - Content Script

let collapsedUsers = [];

// Load settings from storage
function loadSettings() {
  chrome.storage.sync.get(['collapsedUsers'], (result) => {
    collapsedUsers = result.collapsedUsers || [];
    console.log('GHCC: Loaded users:', collapsedUsers);
    processPage();
  });
}

// Process the page to collapse comments
function processPage() {
  if (collapsedUsers.length === 0) return;

  // Find all comment containers
  const commentSelectors = [
    '.js-comment',
    '.timeline-comment',
    '.review-comment'
  ];

  commentSelectors.forEach(selector => {
    const comments = document.querySelectorAll(selector);
    console.log(`GHCC: Found ${comments.length} comments with selector: ${selector}`);

    comments.forEach(comment => {
      // Skip if already processed
      if (comment.hasAttribute('data-ghcc-processed')) return;

      // Skip nested/reply comments - only process top-level comments
      // Check if this comment is nested inside another GHCC-processed comment
      const parentProcessed = comment.closest('[data-ghcc-processed]');
      if (parentProcessed && parentProcessed !== comment) {
        // This is a nested comment inside a collapsed/expanded comment, skip it
        console.log('GHCC: Skipping nested/reply comment (inside processed comment)');
        return;
      }

      // Find the author
      const authorSelectors = [
        '.author',
        '[itemprop="author"]',
        'a[href*="/"][itemprop="url"]'
      ];

      let username = null;
      for (const authorSel of authorSelectors) {
        const authorEl = comment.querySelector(authorSel);
        if (authorEl && authorEl.textContent) {
          username = authorEl.textContent.trim().replace(/^@/, '');
          break;
        }
      }

      if (!username) return;

      if (collapsedUsers.includes(username.toLowerCase())) {
        collapseComment(comment, username);
      }
    });
  });
}

// Collapse a comment
function collapseComment(comment, username) {
  // Mark as processed
  comment.setAttribute('data-ghcc-processed', 'true');
  comment.setAttribute('data-ghcc-username', username);

  // Store original HTML
  if (!comment.hasAttribute('data-ghcc-original')) {
    comment.setAttribute('data-ghcc-original', comment.innerHTML);
  }

  // Add collapsed class
  comment.classList.add('ghcc-collapsed');
  comment.classList.remove('ghcc-expanded');

  // Check if this is a review comment (has different structure)
  const isReview = comment.classList.contains('review-comment');

  // Replace content with collapsed header
  const wrapper = document.createElement('div');
  wrapper.className = 'ghcc-collapsed-wrapper';

  if (isReview) {
    wrapper.innerHTML = `
      <div class="ghcc-collapsed-header ghcc-collapsed-header-review">
        <span class="ghcc-collapsed-text">👁️ Review collapsed from <strong>@${username}</strong></span>
        <button class="ghcc-toggle-btn" title="Show review">▼ Show</button>
      </div>
    `;
  } else {
    wrapper.innerHTML = `
      <div class="ghcc-collapsed-header">
        <span class="ghcc-collapsed-text">👁️ Comment collapsed from <strong>@${username}</strong></span>
        <button class="ghcc-toggle-btn" title="Show comment">▼ Show</button>
      </div>
    `;
  }

  comment.innerHTML = '';
  comment.appendChild(wrapper);

  // Add event listener
  const toggleBtn = wrapper.querySelector('.ghcc-toggle-btn');
  toggleBtn.addEventListener('click', () => toggleComment(comment));
}

// Toggle between collapsed and expanded
function toggleComment(comment) {
  const isCollapsed = comment.classList.contains('ghcc-collapsed');
  const originalHTML = comment.getAttribute('data-ghcc-original');
  const username = comment.getAttribute('data-ghcc-username');

  if (isCollapsed) {
    // Expand
    console.log('GHCC: Expanding comment for user:', username);
    comment.classList.remove('ghcc-collapsed');
    comment.classList.add('ghcc-expanded');
    comment.innerHTML = originalHTML;

    // Add collapse button after DOM is ready
    requestAnimationFrame(() => {
      setTimeout(() => addCollapseButton(comment, username), 100);
    });
  } else {
    // Collapse
    console.log('GHCC: Collapsing comment for user:', username);

    // Store original HTML if not already stored
    if (!comment.hasAttribute('data-ghcc-original')) {
      comment.setAttribute('data-ghcc-original', originalHTML);
    }

    comment.classList.remove('ghcc-expanded');
    comment.classList.add('ghcc-collapsed');

    // Replace content with collapsed header
    const isReview = comment.classList.contains('review-comment');
    const wrapper = document.createElement('div');
    wrapper.className = 'ghcc-collapsed-wrapper';

    if (isReview) {
      wrapper.innerHTML = `
        <div class="ghcc-collapsed-header ghcc-collapsed-header-review">
          <span class="ghcc-collapsed-text">👁️ Review collapsed from <strong>@${username}</strong></span>
          <button class="ghcc-toggle-btn" title="Show review">▼ Show</button>
        </div>
      `;
    } else {
      wrapper.innerHTML = `
        <div class="ghcc-collapsed-header">
          <span class="ghcc-collapsed-text">👁️ Comment collapsed from <strong>@${username}</strong></span>
          <button class="ghcc-toggle-btn" title="Show comment">▼ Show</button>
        </div>
      `;
    }

    comment.innerHTML = '';
    comment.appendChild(wrapper);

    // Add event listener to the new toggle button
    const toggleBtn = wrapper.querySelector('.ghcc-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => toggleComment(comment));
    }
  }
}

// Add collapse button to expanded comment
function addCollapseButton(comment, username) {
  // Check if button already exists
  if (comment.querySelector('.ghcc-collapse-btn')) {
    console.log('GHCC: Button already exists, skipping');
    return;
  }

  // Skip nested/reply comments - only add buttons to top-level comments
  const parentComment = comment.closest('.js-comment, .timeline-comment, .review-comment');
  if (parentComment && parentComment !== comment) {
    // This is a nested comment, don't add button
    console.log('GHCC: Skipping button for nested/reply comment');
    return;
  }

  console.log('GHCC: Adding collapse button to comment');
  console.log('GHCC: Comment classes:', comment.className);

  // Check if this is a review comment (check multiple possible class indicators)
  const isReview = comment.classList.contains('review-comment') ||
                    comment.classList.contains('timeline-comment-group') ||
                    comment.querySelector('.TimelineItem') !== null;

  console.log('GHCC: Is review:', isReview);

  let buttonParent = null;

  if (isReview) {
    // For review comments, find the header TimelineItem
    // Try multiple selector strategies
    let headerTimelineItem = comment.querySelector(':scope > .TimelineItem');

    if (!headerTimelineItem) {
      // Fallback: find any direct child TimelineItem
      headerTimelineItem = Array.from(comment.children).find(child =>
        child.classList && child.classList.contains('TimelineItem')
      );
    }

    console.log('GHCC: Review comment, headerTimelineItem found:', !!headerTimelineItem);

    if (headerTimelineItem) {
      console.log('GHCC: TimelineItem classes:', headerTimelineItem.className);

      // Priority 1: The right-side actions div in TimelineItem-body (ml-md-2 mt-md-0 mt-2 flex-shrink-0)
      const timelineActions = headerTimelineItem.querySelector('.TimelineItem-body .ml-md-2.mt-md-0.mt-2.flex-shrink-0, .TimelineItem-body [class*="ml-md-2"]');
      if (timelineActions) {
        buttonParent = timelineActions;
        console.log('GHCC: Found timelineActions');
      }

      // Priority 2: Any div with flex-shrink-0 in TimelineItem-body
      if (!buttonParent) {
        const shrinkContainer = headerTimelineItem.querySelector('.TimelineItem-body .flex-shrink-0');
        if (shrinkContainer) {
          buttonParent = shrinkContainer;
          console.log('GHCC: Found shrinkContainer');
        }
      }

      // Priority 3: The entire TimelineItem-body
      if (!buttonParent) {
        const timelineBody = headerTimelineItem.querySelector('.TimelineItem-body');
        if (timelineBody) {
          buttonParent = timelineBody;
          console.log('GHCC: Found timelineBody');
        }
      }
    } else {
      console.warn('GHCC: No header TimelineItem found in review comment');
      console.log('GHCC: Comment classes:', comment.className);
      console.log('GHCC: Comment children:', Array.from(comment.children).map(c => c.className));
    }
  } else {
    // For regular comments, find the actions area
    const actionSelectors = [
      '.timeline-comment-actions',
      '.comment-actions'
    ];

    for (const selector of actionSelectors) {
      buttonParent = comment.querySelector(selector);
      if (buttonParent) break;
    }

    // If no actions container, look for the header
    if (!buttonParent) {
      const header = comment.querySelector('.timeline-comment-header, .comment-header');
      if (header) {
        buttonParent = header;
      }
    }
  }

  // Create the collapse button - styled for GitHub's light theme
  const collapseBtnWrapper = document.createElement('div');
  collapseBtnWrapper.className = 'ghcc-collapse-btn-wrapper';

  const collapseBtn = document.createElement('button');
  collapseBtn.className = 'ghcc-collapse-btn';
  collapseBtn.textContent = '▲ Hide';
  collapseBtn.title = 'Collapse this comment';
  collapseBtn.setAttribute('data-ghcc-btn', 'true');

  // Style the button as transparent overlay
  collapseBtn.style.cssText = `
    background: transparent;
    border: none;
    color: white;
    padding: 4px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 32px;
    flex-shrink: 0;
  `;

  collapseBtnWrapper.appendChild(collapseBtn);

  collapseBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('GHCC: Collapse button clicked');
    toggleComment(comment);
  });

  // Insert the button wrapper
  if (buttonParent) {
    console.log('GHCC: Inserting button into parent:', buttonParent.className);
    buttonParent.appendChild(collapseBtnWrapper);
  } else {
    console.warn('GHCC: No button parent found, trying alternative placement');

    // Fallback: Try to find and insert into a visible container
    const visibleContainers = [
      '.d-flex.flex-row-reverse',
      '.timeline-comment-actions',
      '.comment-body',
      'h3',
      '.markdown-body'
    ];

    let inserted = false;
    for (const selector of visibleContainers) {
      const container = comment.querySelector(selector);
      if (container) {
        console.log('GHCC: Found container for button:', selector);
        container.appendChild(collapseBtnWrapper);
        inserted = true;
        break;
      }
    }

    if (!inserted) {
      console.warn('GHCC: Still no suitable container, appending to comment');
      comment.appendChild(collapseBtnWrapper);
    }
  }

  console.log('GHCC: Button added successfully');
}

// Watch for dynamically loaded content
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.addedNodes.length > 0) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === 1) {
          const hasComments = node.matches && (
            node.matches('.js-comment') ||
            node.matches('.timeline-comment') ||
            node.matches('.review-comment') ||
            node.querySelector('.js-comment') ||
            node.querySelector('.timeline-comment') ||
            node.querySelector('.review-comment')
          );

          if (hasComments) {
            clearTimeout(window.ghccTimeout);
            window.ghccTimeout = setTimeout(processPage, 300);
            break;
          }
        }
      }
    }
  }
});

// Periodically re-add collapse buttons to expanded comments (for dynamic content)
setInterval(() => {
  const expandedComments = document.querySelectorAll('.ghcc-expanded[data-ghcc-processed]');
  expandedComments.forEach(comment => {
    const username = comment.getAttribute('data-ghcc-username');
    const hasButton = comment.querySelector('.ghcc-collapse-btn');
    if (!hasButton && username) {
      addCollapseButton(comment, username);
    }
  });
}, 2000);

// Start observing when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });
} else {
  loadSettings();
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.collapsedUsers) {
    console.log('GHCC: Users changed, reloading...');
    location.reload();
  }
});
