/**
 * FloatingBox - Draggable and resizable floating UI element
 * Uses Shadow DOM to isolate styles and prevent CSS conflicts
 */

class FloatingBox {
  constructor(options = {}) {
    this.options = {
      title: 'Assistant',
      width: 400,
      height: 300,
      x: 20,
      y: 20,
      zIndex: 2147483647, // Maximum z-index
      ...options
    };

    this.isDragging = false;
    this.isResizing = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.resizeStartX = 0;
    this.resizeStartY = 0;
    this.resizeStartWidth = 0;
    this.resizeStartHeight = 0;
    this.container = null;
    this.shadowRoot = null;
    this.saveTextTimeout = null;
    this.userPositioned = false;

    console.log('[FloatingBox] Initializing...');
    this.init();
  }

  /**
   * Initialize the floating box
   */
  init() {
    try {
      // Create container
      this.createContainer();
      console.log('[FloatingBox] Container created');
      
      // Create shadow DOM
      this.createShadowDOM();
      console.log('[FloatingBox] Shadow DOM created');
      
      // Inject into page
      this.inject();
      console.log('[FloatingBox] Injected into page');
      
      // Setup event listeners
      this.setupEventListeners();
      console.log('[FloatingBox] Event listeners setup');

      // Load saved position and size (async, non-blocking)
      this.loadState();
    } catch (error) {
      console.error('[FloatingBox] Error during init:', error);
    }
  }

  /**
   * Create the main container element
   */
  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'floating-box-container';
    this.container.setAttribute('data-floating-box-root', 'true');
  }

  /**
   * Create Shadow DOM and inject HTML/CSS
   */
  createShadowDOM() {
    this.shadowRoot = this.container.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = this.getStyles();

    const html = document.createElement('div');
    html.innerHTML = this.getHTML();

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(html);
  }

  /**
   * Get CSS styles for the floating box
   */
  getStyles() {
    return `
      :host {
        --floating-box-primary: #10a37f;
        --floating-box-primary-dark: #0b8a6b;
        --floating-box-bg: rgba(33, 37, 41, 0.96);
        --floating-box-bg-elevated: rgba(44, 49, 54, 0.95);
        --floating-box-border: rgba(255, 255, 255, 0.12);
        --floating-box-text: #ececf1;
        --floating-box-muted: #a1a8b3;
        --floating-box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
        --floating-box-radius: 12px;
      }

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      .floating-box {
        position: fixed;
        background-color: var(--floating-box-bg);
        border: 1px solid var(--floating-box-border);
        border-radius: var(--floating-box-radius);
        box-shadow: var(--floating-box-shadow);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        color: var(--floating-box-text);
        width: ${this.options.width}px;
        height: ${this.options.height}px;
        left: ${this.options.x}px;
        top: ${this.options.y}px;
        z-index: ${this.options.zIndex};
        display: flex;
        flex-direction: column;
        user-select: none;
        -webkit-user-select: none;
        animation: slideIn 0.2s ease-out;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      @keyframes slideIn {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      .floating-box-header {
        padding: 12px 14px;
        background: linear-gradient(180deg, rgba(61, 67, 73, 0.95), rgba(48, 53, 59, 0.95));
        color: var(--floating-box-text);
        border-radius: var(--floating-box-radius) var(--floating-box-radius) 0 0;
        cursor: move;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
        user-select: none;
        -webkit-user-select: none;
      }

      .floating-box-header:active {
        cursor: grabbing;
      }

      .floating-box-title {
        font-weight: 600;
        font-size: 14px;
        letter-spacing: 0.2px;
      }

      .floating-box-controls {
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .floating-box-btn {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: var(--floating-box-muted);
        width: 22px;
        height: 22px;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        font-size: 12px;
        padding: 0;
      }

      .floating-box-btn:hover {
        background: rgba(255, 255, 255, 0.16);
        color: var(--floating-box-text);
      }

      .floating-box-btn:active {
        transform: scale(0.95);
      }

      .floating-box-content {
        flex: 1;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
        overflow-x: hidden;
        background-color: transparent;
      }

      .floating-box-input {
        width: 100%;
        min-height: 120px;
        flex: 1;
        resize: none;
        border: 1px solid var(--floating-box-border);
        border-radius: 6px;
        padding: 10px;
        font-size: 14px;
        line-height: 1.4;
        font-family: inherit;
        color: var(--floating-box-text);
        background: var(--floating-box-bg-elevated);
      }

      .floating-box-input:focus {
        outline: 2px solid rgba(16, 163, 127, 0.35);
        border-color: var(--floating-box-primary);
        background: rgba(49, 55, 60, 0.98);
      }

      .floating-box-input::placeholder {
        color: #8b93a0;
      }

      .floating-box-hint {
        font-size: 12px;
        color: var(--floating-box-muted);
      }

      .floating-box-content::-webkit-scrollbar {
        width: 6px;
      }

      .floating-box-content::-webkit-scrollbar-track {
        background: transparent;
      }

      .floating-box-content::-webkit-scrollbar-thumb {
        background: var(--floating-box-border);
        border-radius: 3px;
      }

      .floating-box-content::-webkit-scrollbar-thumb:hover {
        background: #7a8290;
      }

      .floating-box-resize-handle {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 20px;
        height: 20px;
        cursor: nwse-resize;
        background: linear-gradient(135deg, transparent 50%, rgba(16, 163, 127, 0.85) 50%);
        border-radius: 0 0 var(--floating-box-radius) 0;
        opacity: 0.5;
        transition: opacity 0.2s ease;
        user-select: none;
        -webkit-user-select: none;
      }

      .floating-box:hover .floating-box-resize-handle {
        opacity: 1;
      }

      .floating-box-resize-handle:active {
        opacity: 1;
      }

      .floating-box.dragging {
        pointer-events: auto;
      }

      .floating-box.resizing {
        pointer-events: auto;
      }

      .floating-box.loading {
        opacity: 0.7;
        pointer-events: none;
      }

      .floating-box.minimized .floating-box-content,
      .floating-box.minimized .floating-box-resize-handle {
        display: none;
      }

      .floating-box.minimized {
        height: auto;
      }
    `;
  }

  /**
   * Get HTML content for the floating box
   */
  getHTML() {
    return `
      <div class="floating-box">
        <div class="floating-box-header">
          <span class="floating-box-title">${this.options.title}</span>
          <div class="floating-box-controls">
            <button class="floating-box-btn floating-box-minimize" title="Minimize">−</button>
            <button class="floating-box-btn floating-box-close" title="Close">✕</button>
          </div>
        </div>
        <div class="floating-box-content">
          <textarea class="floating-box-input" placeholder="Write anything here..."></textarea>
          <p class="floating-box-hint">Text is saved automatically.</p>
        </div>
        <div class="floating-box-resize-handle"></div>
      </div>
    `;
  }

  /**
   * Inject the container into the page
   */
  inject() {
    if (document.body) {
      document.body.appendChild(this.container);
    } else {
      // If body doesn't exist yet, wait for it
      const observer = new MutationObserver(() => {
        if (document.body && !this.container.parentElement) {
          document.body.appendChild(this.container);
          observer.disconnect();
          console.log('[FloatingBox] Injected after body created');
        }
      });
      
      observer.observe(document.documentElement, { childList: true });
    }
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    const box = this.shadowRoot.querySelector('.floating-box');
    const header = this.shadowRoot.querySelector('.floating-box-header');
    const resizeHandle = this.shadowRoot.querySelector('.floating-box-resize-handle');
    const closeBtn = this.shadowRoot.querySelector('.floating-box-close');
    const minimizeBtn = this.shadowRoot.querySelector('.floating-box-minimize');
    const input = this.shadowRoot.querySelector('.floating-box-input');

    // Dragging
    header.addEventListener('mousedown', (e) => this.startDrag(e, box));

    // Resizing
    resizeHandle.addEventListener('mousedown', (e) => this.startResize(e, box));

    // Close button
    closeBtn.addEventListener('click', () => this.close());

    // Minimize button
    minimizeBtn.addEventListener('click', () => this.toggleMinimize(box));

    // Mouse up anywhere
    document.addEventListener('mouseup', () => this.stopDrag());
    document.addEventListener('mousemove', (e) => this.onMouseMove(e, box));

    // Touch support
    header.addEventListener('touchstart', (e) => this.startDrag(e, box));
    resizeHandle.addEventListener('touchstart', (e) => this.startResize(e, box));
    document.addEventListener('touchend', () => this.stopDrag());
    document.addEventListener('touchmove', (e) => this.onTouchMove(e, box));

    if (input) {
      input.addEventListener('input', () => this.saveTextWithDebounce());
    }
  }

  /**
   * Start dragging the box
   */
  startDrag(e, box) {
    if (e.button === 2) return;
    
    this.isDragging = true;
    const rect = box.getBoundingClientRect();
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    this.dragStartX = clientX - rect.left;
    this.dragStartY = clientY - rect.top;

    box.classList.add('dragging');
    box.style.cursor = 'grabbing';
  }

  /**
   * Start resizing the box
   */
  startResize(e, box) {
    e.preventDefault();
    
    this.isResizing = true;
    const rect = box.getBoundingClientRect();
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    this.resizeStartX = clientX;
    this.resizeStartY = clientY;
    this.resizeStartWidth = rect.width;
    this.resizeStartHeight = rect.height;

    box.classList.add('resizing');
  }

  /**
   * Handle mouse move for dragging and resizing
   */
  onMouseMove(e, box) {
    if (this.isDragging) {
      const x = e.clientX - this.dragStartX;
      const y = e.clientY - this.dragStartY;

      this.options.x = Math.max(0, Math.min(x, window.innerWidth - box.offsetWidth));
      this.options.y = Math.max(0, Math.min(y, window.innerHeight - box.offsetHeight));
      this.userPositioned = true;

      box.style.left = this.options.x + 'px';
      box.style.top = this.options.y + 'px';
    }

    if (this.isResizing) {
      const deltaX = e.clientX - this.resizeStartX;
      const deltaY = e.clientY - this.resizeStartY;

      const minWidth = 250;
      const minHeight = 150;

      this.options.width = Math.max(minWidth, this.resizeStartWidth + deltaX);
      this.options.height = Math.max(minHeight, this.resizeStartHeight + deltaY);
      this.userPositioned = true;

      box.style.width = this.options.width + 'px';
      box.style.height = this.options.height + 'px';
    }
  }

  /**
   * Handle touch move for dragging and resizing
   */
  onTouchMove(e, box) {
    if (this.isDragging || this.isResizing) {
      e.preventDefault();
      this.onMouseMove(e.touches[0], box);
    }
  }

  /**
   * Stop dragging and resizing
   */
  stopDrag() {
    if (this.isDragging || this.isResizing) {
      const box = this.shadowRoot.querySelector('.floating-box');
      if (box) {
        box.classList.remove('dragging', 'resizing');
        box.style.cursor = 'default';
      }

      this.isDragging = false;
      this.isResizing = false;

      // Save state after drag/resize stops
      this.saveState();
    }
  }

  /**
   * Toggle minimize state
   */
  toggleMinimize(box) {
    box.classList.toggle('minimized');
  }

  /**
   * Close and remove the floating box
   */
  close() {
    if (this.container && this.container.parentElement) {
      if (this.saveTextTimeout) {
        clearTimeout(this.saveTextTimeout);
      }
      this.container.remove();
      this.clearState();

      if (typeof window !== 'undefined' && window.__floatingBox === this) {
        window.__floatingBox = null;
      }

      // Sync close state with background so next action-click opens immediately.
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime) {
          chrome.runtime.sendMessage({ action: 'boxClosed' });
        }
      } catch (error) {
        // No-op: close already completed in page context.
      }
    }
  }

  /**
   * Save position and size to storage
   */
  saveState() {
    try {
      const input = this.shadowRoot.querySelector('.floating-box-input');
      const state = {
        x: this.options.x,
        y: this.options.y,
        width: this.options.width,
        height: this.options.height,
        text: input ? input.value : '',
        userPositioned: this.userPositioned,
        timestamp: Date.now()
      };

      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set({ 'floatingBoxState': state }, () => {
          if (chrome.runtime.lastError) {
            console.warn('[FloatingBox] Storage error:', chrome.runtime.lastError);
          }
        });
      }
    } catch (error) {
      console.warn('[FloatingBox] Save state error:', error);
    }
  }

  /**
   * Load position and size from storage
   */
  loadState() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(['floatingBoxState'], (result) => {
          if (chrome.runtime.lastError) {
            console.warn('[FloatingBox] Load state error:', chrome.runtime.lastError);
            return;
          }
          
          if (result.floatingBoxState) {
            const state = result.floatingBoxState;
            if (typeof state.width === 'number') {
              this.options.width = state.width;
            }
            if (typeof state.height === 'number') {
              this.options.height = state.height;
            }

            const canRestorePosition =
              state.userPositioned === true &&
              typeof state.x === 'number' &&
              typeof state.y === 'number' &&
              state.x + this.options.width > 0 &&
              state.y + this.options.height > 0 &&
              state.x < window.innerWidth &&
              state.y < window.innerHeight;

            if (canRestorePosition) {
              this.options.x = state.x;
              this.options.y = state.y;
              this.userPositioned = true;
            }

            const box = this.shadowRoot.querySelector('.floating-box');
            const input = this.shadowRoot.querySelector('.floating-box-input');
            if (box) {
              box.style.left = this.options.x + 'px';
              box.style.top = this.options.y + 'px';
              box.style.width = this.options.width + 'px';
              box.style.height = this.options.height + 'px';
            }
            if (input && typeof state.text === 'string') {
              input.value = state.text;
            }
            console.log('[FloatingBox] Restored saved state');
          }
        });
      }
    } catch (error) {
      console.warn('[FloatingBox] Load state error:', error);
    }
  }

  /**
   * Clear saved state
   */
  clearState() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.remove(['floatingBoxState']);
      }
    } catch (error) {
      console.warn('[FloatingBox] Clear state error:', error);
    }
  }

  /**
   * Debounced save for typing input
   */
  saveTextWithDebounce() {
    if (this.saveTextTimeout) {
      clearTimeout(this.saveTextTimeout);
    }

    this.saveTextTimeout = setTimeout(() => this.saveState(), 300);
  }

  /**
   * Update content area programmatically
   */
  setContent(html) {
    const content = this.shadowRoot.querySelector('.floating-box-content');
    if (content) {
      content.innerHTML = html;
    }
  }

  /**
   * Get the shadow root for advanced customization
   */
  getShadowRoot() {
    return this.shadowRoot;
  }
}

// Explicitly expose class across content-script files.
if (typeof globalThis !== 'undefined') {
  globalThis.FloatingBox = FloatingBox;
}

// Export for use in content script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FloatingBox;
}

console.log('[FloatingBox] Class loaded');
