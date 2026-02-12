/**
 * Floating Box Extension - Content Script (Combined)
 * This script injects a draggable, resizable floating box into every webpage
 * It uses Shadow DOM to prevent CSS conflicts
 */

console.log('[Floating Box] Content script starting...');

/**
 * FloatingBox Class - Draggable and resizable floating UI element
 */
class FloatingBox {
  constructor(options = {}) {
    this.options = {
      title: 'Assistant',
      width: 400,
      height: 300,
      x: 20,
      y: 20,
      zIndex: 2147483647,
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

    console.log('[FloatingBox] Constructor called, initializing...');
    this.init();
  }

  init() {
    try {
      this.createContainer();
      this.createShadowDOM();
      this.inject();
      this.setupEventListeners();
      this.loadState();
      console.log('[FloatingBox] Successfully initialized!');
    } catch (error) {
      console.error('[FloatingBox] Error during init:', error);
    }
  }

  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'floating-box-container';
    this.container.setAttribute('data-floating-box-root', 'true');
  }

  createShadowDOM() {
    this.shadowRoot = this.container.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = this.getStyles();

    const html = document.createElement('div');
    html.innerHTML = this.getHTML();

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(html);
  }

  getStyles() {
    return `
      :host {
        --floating-box-primary: #4f46e5;
        --floating-box-primary-dark: #3730a3;
        --floating-box-bg: #ffffff;
        --floating-box-border: #e5e7eb;
        --floating-box-text: #1f2937;
        --floating-box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        --floating-box-radius: 8px;
      }

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      .floating-box {
        position: fixed !important;
        background-color: var(--floating-box-bg) !important;
        border: 1px solid var(--floating-box-border) !important;
        border-radius: var(--floating-box-radius) !important;
        box-shadow: var(--floating-box-shadow) !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif !important;
        color: var(--floating-box-text) !important;
        width: ${this.options.width}px !important;
        height: ${this.options.height}px !important;
        left: ${this.options.x}px !important;
        top: ${this.options.y}px !important;
        z-index: ${this.options.zIndex} !important;
        display: flex !important;
        flex-direction: column !important;
        user-select: none !important;
        -webkit-user-select: none !important;
        animation: slideIn 0.3s ease-out !important;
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
        padding: 12px 16px !important;
        background: linear-gradient(135deg, var(--floating-box-primary), var(--floating-box-primary-dark)) !important;
        color: white !important;
        border-radius: var(--floating-box-radius) var(--floating-box-radius) 0 0 !important;
        cursor: move !important;
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        flex-shrink: 0 !important;
        user-select: none !important;
        -webkit-user-select: none !important;
      }

      .floating-box-title {
        font-weight: 600 !important;
        font-size: 14px !important;
        letter-spacing: 0.5px !important;
      }

      .floating-box-controls {
        display: flex !important;
        gap: 8px !important;
        align-items: center !important;
      }

      .floating-box-btn {
        background: rgba(255, 255, 255, 0.2) !important;
        border: none !important;
        color: white !important;
        width: 24px !important;
        height: 24px !important;
        border-radius: 4px !important;
        cursor: pointer !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        transition: all 0.2s ease !important;
        font-size: 12px !important;
        padding: 0 !important;
      }

      .floating-box-btn:hover {
        background: rgba(255, 255, 255, 0.3) !important;
        transform: scale(1.1) !important;
      }

      .floating-box-btn:active {
        transform: scale(0.95) !important;
      }

      .floating-box-content {
        flex: 1 !important;
        padding: 16px !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        background-color: var(--floating-box-bg) !important;
      }

      .floating-box-resize-handle {
        position: absolute !important;
        bottom: 0 !important;
        right: 0 !important;
        width: 20px !important;
        height: 20px !important;
        cursor: nwse-resize !important;
        background: linear-gradient(135deg, transparent 50%, var(--floating-box-primary) 50%) !important;
        border-radius: 0 0 var(--floating-box-radius) 0 !important;
        opacity: 0.5 !important;
        transition: opacity 0.2s ease !important;
        user-select: none !important;
        -webkit-user-select: none !important;
      }

      .floating-box:hover .floating-box-resize-handle {
        opacity: 1 !important;
      }

      .floating-box.minimized .floating-box-content,
      .floating-box.minimized .floating-box-resize-handle {
        display: none !important;
      }

      .floating-box.minimized {
        height: auto !important;
      }
    `;
  }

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
          <p><strong>Floating Assistant Box</strong></p>
          <p>This box is draggable and resizable.</p>
          <p style="margin-top: 12px; font-size: 12px; color: #666;">
            💡 Drag header to move<br>
            📐 Drag corner to resize<br>
            − Click minus to minimize
          </p>
        </div>
        <div class="floating-box-resize-handle"></div>
      </div>
    `;
  }

  inject() {
    const tryInject = () => {
      if (document.body) {
        if (!this.container.parentElement) {
          document.body.appendChild(this.container);
          console.log('[FloatingBox] Injected into body');
        }
      } else {
        setTimeout(tryInject, 100);
      }
    };
    tryInject();
  }

  setupEventListeners() {
    const box = this.shadowRoot.querySelector('.floating-box');
    const header = this.shadowRoot.querySelector('.floating-box-header');
    const resizeHandle = this.shadowRoot.querySelector('.floating-box-resize-handle');
    const closeBtn = this.shadowRoot.querySelector('.floating-box-close');
    const minimizeBtn = this.shadowRoot.querySelector('.floating-box-minimize');

    if (!box || !header || !resizeHandle) {
      console.error('[FloatingBox] Could not find elements');
      return;
    }

    header.addEventListener('mousedown', (e) => this.startDrag(e, box));
    resizeHandle.addEventListener('mousedown', (e) => this.startResize(e, box));
    closeBtn.addEventListener('click', () => this.close());
    minimizeBtn.addEventListener('click', () => this.toggleMinimize(box));

    document.addEventListener('mouseup', () => this.stopDrag());
    document.addEventListener('mousemove', (e) => this.onMouseMove(e, box));
    
    header.addEventListener('touchstart', (e) => this.startDrag(e, box));
    resizeHandle.addEventListener('touchstart', (e) => this.startResize(e, box));
    document.addEventListener('touchend', () => this.stopDrag());
    document.addEventListener('touchmove', (e) => this.onTouchMove(e, box));
  }

  startDrag(e, box) {
    if (e.button === 2) return;
    
    this.isDragging = true;
    const rect = box.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    this.dragStartX = clientX - rect.left;
    this.dragStartY = clientY - rect.top;
    box.classList.add('dragging');
  }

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

  onMouseMove(e, box) {
    if (this.isDragging) {
      const x = e.clientX - this.dragStartX;
      const y = e.clientY - this.dragStartY;
      this.options.x = Math.max(0, Math.min(x, window.innerWidth - box.offsetWidth));
      this.options.y = Math.max(0, Math.min(y, window.innerHeight - box.offsetHeight));
      box.style.left = this.options.x + 'px';
      box.style.top = this.options.y + 'px';
    }

    if (this.isResizing) {
      const deltaX = e.clientX - this.resizeStartX;
      const deltaY = e.clientY - this.resizeStartY;
      this.options.width = Math.max(250, this.resizeStartWidth + deltaX);
      this.options.height = Math.max(150, this.resizeStartHeight + deltaY);
      box.style.width = this.options.width + 'px';
      box.style.height = this.options.height + 'px';
    }
  }

  onTouchMove(e, box) {
    if (this.isDragging || this.isResizing) {
      e.preventDefault();
      this.onMouseMove(e.touches[0], box);
    }
  }

  stopDrag() {
    if (this.isDragging || this.isResizing) {
      const box = this.shadowRoot.querySelector('.floating-box');
      if (box) {
        box.classList.remove('dragging', 'resizing');
      }
      this.isDragging = false;
      this.isResizing = false;
      this.saveState();
    }
  }

  toggleMinimize(box) {
    box.classList.toggle('minimized');
  }

  close() {
    if (this.container && this.container.parentElement) {
      this.container.remove();
      this.clearState();
    }
  }

  saveState() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set({
          floatingBoxState: {
            x: this.options.x,
            y: this.options.y,
            width: this.options.width,
            height: this.options.height
          }
        });
      }
    } catch (e) {
      console.warn('[FloatingBox] Save error:', e);
    }
  }

  loadState() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(['floatingBoxState'], (result) => {
          if (result.floatingBoxState) {
            const state = result.floatingBoxState;
            this.options.x = state.x || 20;
            this.options.y = state.y || 20;
            this.options.width = state.width || 400;
            this.options.height = state.height || 300;
            
            const box = this.shadowRoot.querySelector('.floating-box');
            if (box) {
              box.style.left = this.options.x + 'px';
              box.style.top = this.options.y + 'px';
              box.style.width = this.options.width + 'px';
              box.style.height = this.options.height + 'px';
            }
          }
        });
      }
    } catch (e) {
      console.warn('[FloatingBox] Load error:', e);
    }
  }

  clearState() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.remove('floatingBoxState');
      }
    } catch (e) {
      console.warn('[FloatingBox] Clear error:', e);
    }
  }

  getShadowRoot() {
    return this.shadowRoot;
  }
}

// Initialize the floating box
if (!window.__floatingBoxInitialized) {
  window.__floatingBoxInitialized = true;

  function init() {
    try {
      console.log('[Floating Box] Creating instance...');
      const floatingBox = new FloatingBox({
        title: 'Assistant',
        width: 400,
        height: 300,
        x: 20,
        y: 20
      });

      window.__floatingBox = floatingBox;
      console.log('[Floating Box] ✓ Ready! Box is now on the page.');

      // Listen for messages
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.onMessage.addListener((req, sender, send) => {
          if (req.action === 'updateContent') {
            const content = floatingBox.shadowRoot.querySelector('.floating-box-content');
            if (content) content.innerHTML = req.content;
            send({ success: true });
          }
          return true;
        });
      }
    } catch (error) {
      console.error('[Floating Box] Init error:', error);
    }
  }

  // Start immediately
  const delay = document.readyState === 'loading' ? 500 : 100;
  setTimeout(init, delay);
}

console.log('[Floating Box] Script loaded successfully');
