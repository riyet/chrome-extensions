// Service Worker for Proxy Manager extension

// Update toolbar indicator based on proxy status
function updateToolbarIndicator(isActive) {
  if (isActive) {
    chrome.action.setBadgeText({ text: '✓' });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' }); // Green
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// Listen for messages from popup and options pages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'applyProxy') {
    applyProxy(request.profile)
      .then(result => sendResponse({ success: true, ...result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Will respond asynchronously
  } else if (request.action === 'clearProxy') {
    clearProxy()
      .then(result => sendResponse({ success: true, ...result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'saveProfile') {
    saveProfile(request.profile)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'deleteProfile') {
    deleteProfile(request.profileName)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

// Apply proxy configuration
async function applyProxy(profile) {
  return new Promise((resolve, reject) => {
    const proxyConfig = {
      mode: 'fixed_servers',
      rules: {
        singleProxy: {
          scheme: 'socks5',
          host: profile.server,
          port: parseInt(profile.port)
        },
        bypassList: []
      }
    };

    chrome.proxy.settings.set(
      { value: proxyConfig, scope: 'regular' },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          // Save current proxy profile to storage
          chrome.storage.local.set({ currentProxy: profile.name });
          // Update toolbar indicator
          updateToolbarIndicator(true);
          resolve({ message: 'Proxy applied successfully' });
        }
      }
    );
  });
}

// Clear proxy configuration
async function clearProxy() {
  return new Promise((resolve, reject) => {
    const proxyConfig = {
      mode: 'system'
    };

    chrome.proxy.settings.set(
      { value: proxyConfig, scope: 'regular' },
      () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          // Remove current proxy from storage
          chrome.storage.local.remove('currentProxy');
          // Update toolbar indicator
          updateToolbarIndicator(false);
          resolve({ message: 'Proxy cleared successfully' });
        }
      }
    );
  });
}

// Save a proxy profile
async function saveProfile(profile) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get('profiles', (result) => {
      const profiles = result.profiles || {};
      profiles[profile.name] = profile;
      chrome.storage.local.set({ profiles }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve();
        }
      });
    });
  });
}

// Delete a proxy profile
async function deleteProfile(profileName) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get('profiles', (result) => {
      const profiles = result.profiles || {};
      delete profiles[profileName];
      chrome.storage.local.set({ profiles }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          // If this was the current proxy, clear it
          chrome.storage.local.get('currentProxy', (result) => {
            if (result.currentProxy === profileName) {
              chrome.storage.local.remove('currentProxy');
            }
            resolve();
          });
        }
      });
    });
  });
}

// Initialize on installation and startup
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get('profiles', (result) => {
    if (!result.profiles) {
      const defaultProfiles = {
        'Example SOCKS5': {
          name: 'Happ SOCKS5',
          type: 'socks5',
          server: '127.0.0.1',
          port: '1080'
        }
      };

      chrome.storage.local.set({ profiles: defaultProfiles });
    }
  });
  // Check if proxy is currently active
  checkProxyStatus();
});

// Check proxy status on startup
chrome.runtime.onStartup?.addListener(() => {
  checkProxyStatus();
});

// Check if proxy is currently active and update indicator
function checkProxyStatus() {
  chrome.storage.local.get('currentProxy', (result) => {
    updateToolbarIndicator(!!result.currentProxy);
  });
}
