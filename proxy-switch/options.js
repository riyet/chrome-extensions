// Options Page JavaScript

let currentEditingProfile = null;

const elements = {
  addProfileBtn: document.getElementById('add-profile-btn'),
  profileList: document.getElementById('profile-list'),
  profileForm: document.getElementById('profile-form'),
  noProfileMessage: document.getElementById('no-profile-message'),
  formTitle: document.getElementById('form-title'),
  profileName: document.getElementById('profile-name'),
  proxyServer: document.getElementById('proxy-server'),
  proxyPort: document.getElementById('proxy-port'),
  submitBtn: document.querySelector('#profile-form button[type="submit"]'),
  deleteBtn: document.getElementById('delete-btn'),
  cancelBtn: document.getElementById('cancel-btn'),
  statusMessage: document.getElementById('status-message')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadProfiles();
  setupEventListeners();
});

function setupEventListeners() {
  elements.addProfileBtn.addEventListener('click', createNewProfile);
  elements.profileForm.addEventListener('submit', saveProfile);
  elements.deleteBtn.addEventListener('click', deleteProfile);
  elements.cancelBtn.addEventListener('click', closeForm);
}

// Load and display profiles
async function loadProfiles() {
  const { profiles } = await chrome.storage.local.get('profiles');
  const profileList = profiles || {};

  elements.profileList.innerHTML = '';

  if (Object.keys(profileList).length === 0) {
    elements.profileList.innerHTML = '<p style="color: #999; font-size: 12px;">No profiles yet. Create one to get started.</p>';
    return;
  }

  Object.keys(profileList).forEach(profileName => {
    const profileItem = document.createElement('div');
    profileItem.className = 'profile-item';
    profileItem.textContent = profileName;
    profileItem.addEventListener('click', () => editProfile(profileName, profileList[profileName]));
    elements.profileList.appendChild(profileItem);
  });
}

// Create new profile form
function createNewProfile() {
  currentEditingProfile = null;
  elements.formTitle.textContent = 'New Profile';
  elements.profileName.value = '';
  elements.proxyServer.value = '';
  elements.proxyPort.value = '';
  elements.deleteBtn.style.display = 'none';
  elements.submitBtn.textContent = 'Create Profile';
  
  showForm();
}

// Edit existing profile
function editProfile(profileName, profile) {
  currentEditingProfile = profileName;
  elements.formTitle.textContent = `Edit: ${profileName}`;
  elements.profileName.value = profile.name;
  elements.proxyServer.value = profile.server;
  elements.proxyPort.value = profile.port;
  elements.deleteBtn.style.display = 'inline-block';
  elements.submitBtn.textContent = 'Update Profile';

  // Highlight selected profile
  document.querySelectorAll('.profile-item').forEach(item => {
    item.classList.remove('active');
    if (item.textContent === profileName) {
      item.classList.add('active');
    }
  });

  showForm();
}

// Show form
function showForm() {
  elements.noProfileMessage.style.display = 'none';
  elements.profileForm.style.display = 'block';
}

// Close form
function closeForm() {
  elements.noProfileMessage.style.display = 'block';
  elements.profileForm.style.display = 'none';
  document.querySelectorAll('.profile-item').forEach(item => {
    item.classList.remove('active');
  });
}

// Save profile
async function saveProfile(e) {
  e.preventDefault();

  const profileName = elements.profileName.value.trim();

  if (!profileName || !elements.proxyServer.value || !elements.proxyPort.value) {
    showStatus('Please fill in all required fields', 'error');
    return;
  }

  const profile = {
    name: profileName,
    type: 'socks5',
    server: elements.proxyServer.value,
    port: elements.proxyPort.value
  };

  try {
    const response = await chrome.runtime.sendMessage({
      action: 'saveProfile',
      profile: profile
    });

    if (response.success) {
      showStatus(`Profile "${profileName}" saved successfully`, 'success');
      await loadProfiles();
      closeForm();
    } else {
      showStatus(response.error || 'Failed to save profile', 'error');
    }
  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
    console.error('Error:', error);
  }
}

// Delete profile
async function deleteProfile() {
  if (!currentEditingProfile) return;

  const confirmed = confirm(`Are you sure you want to delete the profile "${currentEditingProfile}"?`);
  if (!confirmed) return;

  try {
    const response = await chrome.runtime.sendMessage({
      action: 'deleteProfile',
      profileName: currentEditingProfile
    });

    if (response.success) {
      showStatus(`Profile "${currentEditingProfile}" deleted`, 'success');
      await loadProfiles();
      closeForm();
      currentEditingProfile = null;
    } else {
      showStatus(response.error || 'Failed to delete profile', 'error');
    }
  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
    console.error('Error:', error);
  }
}

// Show status message
function showStatus(message, type = 'info') {
  elements.statusMessage.textContent = message;
  elements.statusMessage.className = `status ${type}`;

  setTimeout(() => {
    elements.statusMessage.textContent = '';
    elements.statusMessage.className = 'status';
  }, 5000);
}
