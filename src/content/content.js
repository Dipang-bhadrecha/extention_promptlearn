/**
 * Content Script - Initializes and controls the floating box
 * Injected on-demand by clicking the extension action
 */

// Prevent multiple instances
if (!window.__floatingBoxInitialized) {
  window.__floatingBoxInitialized = true;
  window.__floatingBox = null;
  let initRetryCount = 0;
  const maxInitRetries = 50;

  function isBoxMounted(boxInstance) {
    return !!(
      boxInstance &&
      boxInstance.container &&
      boxInstance.container.parentElement
    );
  }

  function getActiveFloatingBox() {
    const boxInstance = window.__floatingBox;
    if (isBoxMounted(boxInstance)) {
      return boxInstance;
    }
    window.__floatingBox = null;
    return null;
  }

  /**
   * Initialize floating box when FloatingBox class is available
   */
  function initializeFloatingBox() {
    try {
      if (getActiveFloatingBox()) {
        return true;
      }

      const FloatingBoxClass = globalThis.FloatingBox;

      // Check if FloatingBox class is available
      if (typeof FloatingBoxClass === 'undefined') {
        initRetryCount += 1;
        if (initRetryCount >= maxInitRetries) {
          console.error('[Floating Box] FloatingBox class not available after retries; aborting init');
          return;
        }
        console.warn('[Floating Box] FloatingBox class not found, retrying in 100ms...');
        setTimeout(initializeFloatingBox, 100);
        return false;
      }

      // Create and initialize the floating box
      const defaultWidth = 400;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1200;
      const rightMargin = 20;
      const defaultX = Math.max(20, viewportWidth - defaultWidth - rightMargin);

      const floatingBox = new FloatingBoxClass({
        title: 'Assistant',
        width: defaultWidth,
        height: 300,
        x: defaultX,
        y: 20
      });

      // Make floatingBox globally accessible for debugging/extension
      window.__floatingBox = floatingBox;
      initRetryCount = 0;

      console.log('[Floating Box] ✓ Initialized successfully on:', window.location.hostname);
      return true;
    } catch (error) {
      console.error('[Floating Box] ✗ Error during initialization:', error);
      return false;
    }
  }

  function closeFloatingBox() {
    const activeBox = getActiveFloatingBox();
    if (activeBox) {
      activeBox.close();
      window.__floatingBox = null;
    }
  }

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const floatingBox = getActiveFloatingBox();

    if (request.action === 'openBox') {
      if (floatingBox) {
        sendResponse({ success: true, visible: true });
        return false;
      }

      const show = () => {
        const created = initializeFloatingBox();
        sendResponse({ success: created, visible: created });
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', show, { once: true });
      } else {
        show();
      }
      return true;
    }

    if (request.action === 'toggleBox') {
      if (floatingBox) {
        closeFloatingBox();
        sendResponse({ success: true, visible: false });
      } else {
        sendResponse({ success: false, visible: false, error: 'Floating box not initialized' });
      }
      return false;
    }

    if (!floatingBox) {
      sendResponse({ success: false, error: 'Floating box not initialized' });
      return false;
    }

    if (request.action === 'updateContent') {
      floatingBox.setContent(request.content);
      sendResponse({ success: true });
    } else if (request.action === 'setTitle') {
      const header = floatingBox.getShadowRoot().querySelector('.floating-box-title');
      if (header) {
        header.textContent = request.title;
      }
      sendResponse({ success: true });
    } else if (request.action === 'closeBox') {
      closeFloatingBox();
      sendResponse({ success: true });
    } else if (request.action === 'getState') {
      sendResponse({
        x: floatingBox.options.x,
        y: floatingBox.options.y,
        width: floatingBox.options.width,
        height: floatingBox.options.height
      });
    } else {
      sendResponse({ success: false, error: 'Unknown action' });
    }

    return false;
  });

}

console.log('[Floating Box] Content script loaded on:', window.location.hostname);
