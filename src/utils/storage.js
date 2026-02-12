/**
 * Storage Utility - Handle persistence of floating box state
 */

class StorageManager {
  /**
   * Storage keys
   */
  static KEYS = {
    FLOATING_BOX_STATE: 'floatingBoxState',
    FLOATING_BOX_PREFERENCES: 'floatingBoxPreferences',
    EXTENSION_ENABLED: 'extensionEnabled'
  };

  /**
   * Save floating box state
   */
  static saveBoxState(state) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set(
        {
          [this.KEYS.FLOATING_BOX_STATE]: {
            ...state,
            timestamp: Date.now()
          }
        },
        () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(true);
          }
        }
      );
    });
  }

  /**
   * Load floating box state
   */
  static loadBoxState() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get([this.KEYS.FLOATING_BOX_STATE], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result[this.KEYS.FLOATING_BOX_STATE] || null);
        }
      });
    });
  }

  /**
   * Clear floating box state
   */
  static clearBoxState() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.remove(this.KEYS.FLOATING_BOX_STATE, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  }

  /**
   * Save preferences
   */
  static savePreferences(preferences) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set(
        {
          [this.KEYS.FLOATING_BOX_PREFERENCES]: {
            ...preferences,
            timestamp: Date.now()
          }
        },
        () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(true);
          }
        }
      );
    });
  }

  /**
   * Load preferences
   */
  static loadPreferences() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.get([this.KEYS.FLOATING_BOX_PREFERENCES], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result[this.KEYS.FLOATING_BOX_PREFERENCES] || {});
        }
      });
    });
  }

  /**
   * Check if extension is enabled
   */
  static isExtensionEnabled() {
    return new Promise((resolve, reject) => {
      chrome.storage.sync.get([this.KEYS.EXTENSION_ENABLED], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          // Default to true if not set
          resolve(result[this.KEYS.EXTENSION_ENABLED] !== false);
        }
      });
    });
  }

  /**
   * Set extension enabled state
   */
  static setExtensionEnabled(enabled) {
    return new Promise((resolve, reject) => {
      chrome.storage.sync.set(
        {
          [this.KEYS.EXTENSION_ENABLED]: enabled
        },
        () => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(true);
          }
        }
      );
    });
  }

  /**
   * Clear all storage
   */
  static clearAll() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.clear(() => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          chrome.storage.sync.clear(() => {
            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
            } else {
              resolve(true);
            }
          });
        }
      });
    });
  }

  /**
   * Get storage size info (for debugging)
   */
  static getStorageInfo() {
    return new Promise((resolve, reject) => {
      chrome.storage.local.getBytesInUse(null, (bytesInUse) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve({
            bytesInUse,
            bytesAvailable: chrome.storage.local.QUOTA_BYTES || 10485760 // 10MB default
          });
        }
      });
    });
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
}
