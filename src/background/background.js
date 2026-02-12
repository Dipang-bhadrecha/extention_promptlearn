/**
 * Background Service Worker - Handles extension lifecycle and messaging
 * Manifest V3 requires this instead of background page
 */

// Tracks where the box was explicitly opened: tabId -> URL.
const openBoxByTab = new Map();

// Initialize extension on install
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[Floating Box] Extension installed');
    
    // Set default preferences on first install
    chrome.storage.local.set({
      extensionEnabled: true,
      floatingBoxPreferences: {
        autoHide: false,
        theme: 'light'
      }
    });
  } else if (details.reason === 'update') {
    console.log('[Floating Box] Extension updated');
  }
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Background] Received message:', request);

  if (request.action === 'ping') {
    sendResponse({ pong: true });
  } else if (request.action === 'getState') {
    // Get current state from storage
    chrome.storage.local.get(['floatingBoxState'], (result) => {
      sendResponse({ state: result.floatingBoxState });
    });
    return true; // Will respond asynchronously
  } else if (request.action === 'setState') {
    // Save state
    chrome.storage.local.set({ floatingBoxState: request.state }, () => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.action === 'clearState') {
    // Clear state
    chrome.storage.local.remove(['floatingBoxState'], () => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.action === 'boxClosed') {
    if (sender.tab && typeof sender.tab.id === 'number') {
      openBoxByTab.delete(sender.tab.id);
    }
    sendResponse({ success: true });
    return false;
  }
});

// Inject/toggle floating box only on the active tab when the action icon is clicked.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || typeof tab.id !== 'number' || !tab.url) {
    return;
  }

  const tabId = tab.id;
  const currentUrl = tab.url;
  const openedUrl = openBoxByTab.get(tabId);

  // If box was opened for this exact page context, close it.
  if (openedUrl && openedUrl === currentUrl) {
    try {
      await chrome.tabs.sendMessage(tabId, { action: 'toggleBox' });
    } catch (error) {
      // Ignore content-script-not-ready errors on close path.
    }
    openBoxByTab.delete(tabId);
    return;
  }

  // New page context in same tab: clear previous marker first.
  openBoxByTab.delete(tabId);

  try {
    // If content script is already injected on this tab, open directly.
    const response = await chrome.tabs.sendMessage(tabId, { action: 'openBox' });
    if (response && response.success) {
      openBoxByTab.set(tabId, currentUrl);
      return;
    }
  } catch (error) {
    // Ignore and inject scripts when content script is not available yet.
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['src/content/floatingBox.js', 'src/content/content.js']
    });
    const openResponse = await chrome.tabs.sendMessage(tabId, { action: 'openBox' });
    if (openResponse && openResponse.success) {
      openBoxByTab.set(tabId, currentUrl);
    }
  } catch (error) {
    console.error('[Floating Box] Failed to inject scripts:', error);
  }
});

// If tab navigates to a new page, clear visibility marker for that tab.
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!openBoxByTab.has(tabId)) {
    return;
  }

  if (changeInfo.url && changeInfo.url !== openBoxByTab.get(tabId)) {
    openBoxByTab.delete(tabId);
    return;
  }

  if (changeInfo.status === 'loading') {
    openBoxByTab.delete(tabId);
  }
});

// Cleanup tab state.
chrome.tabs.onRemoved.addListener((tabId) => {
  openBoxByTab.delete(tabId);
});

// Log when extension starts
console.log('[Floating Box] Background service worker initialized');
