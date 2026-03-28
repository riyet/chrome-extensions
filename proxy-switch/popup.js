// Get references to DOM elements
const ipAddressDiv = document.getElementById('ip-address');
const proxySelect = document.getElementById('proxy-select');
const proxyToggle = document.getElementById('proxy-toggle');
const applyBtn = document.getElementById('apply-btn');
const clearBtn = document.getElementById('clear-btn');
const refreshIpBtn = document.getElementById('refresh-ip-btn');
const settingsBtn = document.getElementById('settings-btn');
const statusMessage = document.getElementById('status-message');
const profileDetails = document.getElementById('profile-details');

// Initialize popup on load
document.addEventListener('DOMContentLoaded', initializePopup);

async function initializePopup() {
  await loadProxyProfiles();
  await loadCurrentIP();
  await loadProxyStatus();
  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  proxySelect.addEventListener('change', displayProfileDetails);
  applyBtn.addEventListener('click', applyProxy);
  clearBtn.addEventListener('click', clearProxy);
  refreshIpBtn.addEventListener('click', loadCurrentIP);
  settingsBtn.addEventListener('click', openSettings);
}

// Load proxy profiles from storage
async function loadProxyProfiles() {
  const { profiles } = await chrome.storage.local.get('profiles');
  const profileList = profiles || {};

  // Clear and populate select
  proxySelect.innerHTML = '<option value="">No Proxy</option>';

  Object.keys(profileList).forEach(profileName => {
    const option = document.createElement('option');
    option.value = profileName;
    option.textContent = profileName;
    proxySelect.appendChild(option);
  });
}

// Display profile details
async function displayProfileDetails() {
  const profileName = proxySelect.value;
  
  if (!profileName) {
    profileDetails.innerHTML = '<p>Select a profile to view details</p>';
    return;
  }

  const { profiles } = await chrome.storage.local.get('profiles');
  const profile = profiles[profileName];

  if (profile) {
    const html = `
      <p><strong>Server:</strong> ${profile.server || 'N/A'}</p>
      <p><strong>Port:</strong> ${profile.port || 'N/A'}</p>
    `;
    profileDetails.innerHTML = html;
  }
}

// Load current IP address
async function loadCurrentIP() {
  ipAddressDiv.textContent = 'Loading...';
  ipAddressDiv.style.color = '#2196F3';

  try {
    const response = await fetch('http://checkip.amazonaws.com', {
      method: 'GET'
    });

    if (!response.ok) throw new Error('Failed to fetch IP');

    const data = await response.text();
    ipAddressDiv.textContent = data.trim();
    ipAddressDiv.style.color = '#2196F3';
  } catch (error) {
    ipAddressDiv.textContent = 'Unable to fetch IP';
    ipAddressDiv.style.color = '#f44336';
    console.error('Error fetching IP:', error);
  }
}

// Apply selected proxy
async function applyProxy() {
  const profileName = proxySelect.value;

  if (!profileName) {
    showStatus('Please select a proxy profile', 'warning');
    return;
  }

  const { profiles } = await chrome.storage.local.get('profiles');
  const profile = profiles[profileName];

  if (!profile) {
    showStatus('Profile not found', 'error');
    return;
  }

  try {
    // Send message to background script to apply proxy
    const response = await chrome.runtime.sendMessage({
      action: 'applyProxy',
      profile: profile
    });

    if (response.success) {
      proxyToggle.checked = true;
      showStatus(`Proxy applied: ${profileName}`, 'success');
      // Refresh IP after a delay
      setTimeout(loadCurrentIP, 1000);
    } else {
      showStatus(response.error || 'Failed to apply proxy', 'error');
    }
  } catch (error) {
    showStatus('Error applying proxy: ' + error.message, 'error');
    console.error('Error:', error);
  }
}

// Clear proxy
async function clearProxy() {
  try {
    const response = await chrome.runtime.sendMessage({
      action: 'clearProxy'
    });

    if (response.success) {
      proxyToggle.checked = false;
      proxySelect.value = '';
      profileDetails.innerHTML = '<p>Select a profile to view details</p>';
      showStatus('Proxy cleared', 'success');
      // Refresh IP after a delay
      setTimeout(loadCurrentIP, 1000);
    } else {
      showStatus(response.error || 'Failed to clear proxy', 'error');
    }
  } catch (error) {
    showStatus('Error clearing proxy: ' + error.message, 'error');
    console.error('Error:', error);
  }
}

// Load current proxy status
async function loadProxyStatus() {
  const { currentProxy } = await chrome.storage.local.get('currentProxy');
  
  if (currentProxy) {
    proxySelect.value = currentProxy;
    proxyToggle.checked = true;
    displayProfileDetails();
  } else {
    proxyToggle.checked = false;
  }
}

// Show status message
function showStatus(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`;

  // Clear message after 5 seconds
  setTimeout(() => {
    statusMessage.textContent = '';
    statusMessage.className = 'status';
  }, 5000);
}

// Open settings page
function openSettings() {
  chrome.runtime.openOptionsPage();
}
