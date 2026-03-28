# Proxy Manager - Chrome Extension

A lightweight Chrome extension for managing and switching between SOCKS5 proxy profiles.

## Features

- **SOCKS5 Proxy Support**: Manage and switch between SOCKS5 proxy configurations
- **Quick Switching**: Switch between proxies with a single click
- **IP Display**: View your current IP address
- **Profile Management**: Add, edit, and delete proxy profiles
- **Local Storage**: All profiles are stored locally in your browser

## Installation

### Method 1: Load from Source (Development)

1. **Download or Clone** the extension files to your computer
2. Open **Chrome** and navigate to `chrome://extensions/`
3. Enable **"Developer mode"** (toggle in the top-right corner)
4. Click **"Load unpacked"**
5. Select the folder containing the extension files
6. The extension should now appear in your extensions list


## Quick Start

### Create a Proxy Profile

1. Click the extension icon in your browser toolbar
2. Click the **⚙️ Settings** button
3. Click **+ Add New Profile**
4. Fill in the profile details:
   - **Profile Name**: A recognizable name (e.g., "US SOCKS5", "VPN Server")
   - **Server Address**: The SOCKS5 proxy server hostname or IP
   - **Port**: The proxy port number
5. Click **Save Profile**

### Apply a Proxy

1. Click the extension icon
2. Select a profile from the dropdown
3. Click **Apply Proxy**
4. The extension will switch to the selected proxy and display your new IP address

### Disable Proxy

Click **Clear Proxy** to disable the proxy and return to system settings.

## Files Structure

```
proxy-switch/
├── manifest.json          # Extension configuration
├── popup.html             # Popup UI
├── popup.css              # Popup styles
├── popup.js               # Popup functionality
├── options.html           # Settings page
├── options.css            # Settings styles
├── options.js             # Settings functionality
├── background.js          # Service Worker (proxy logic)
└── README.md              # This file
```

## Permissions

The extension requests the following permissions:
- **proxy**: To manage proxy settings
- **storage**: To store proxy profiles locally
- **tabs**: To interact with browser tabs
- **webRequest**: To monitor network requests

## Features in Detail

### IP Address Display
The extension fetches your current IP address using the ipify API to verify that the proxy is working correctly.

### Profile Management
All profiles are stored locally in Chrome's storage and persist between browser sessions.

### Proxy Switching
The extension uses Chrome's Proxy API to apply proxy configurations. Changes take effect immediately for new connections.

## Limitations

1. **Chrome-Only**: This extension only works in Google Chrome and Chromium-based browsers
2. **SOCKS5 Only**: Supports SOCKS5 proxies exclusively
3. **System Proxy**: Clearing the proxy returns to system default settings

## Troubleshooting

### Extension not loading?
- Make sure you're in Developer mode (`chrome://extensions/`)
- Check that the manifest.json is valid JSON
- Try clicking "Refresh" on the extension card

### Proxy not applying?
- Verify the SOCKS5 server address and port are correct
- Check that your SOCKS5 proxy server is accessible
- SOCKS5 proxies may block certain types of requests; this is normal

### IP address not updating?
- Check your internet connection
- The `http://checkip.amazonaws.com` must be accessible
- Proxies may block API calls; this is normal for some proxies

### Settings not saving?
- Clear browser cache and try again
- Check Chrome's storage permissions for this extension
- Try creating a new profile

## Privacy

- All proxy settings are stored locally on your device
- No data is sent to external servers except for IP lookup

## Development

To modify the extension:

1. Edit the relevant source files
2. Go to `chrome://extensions/`
3. Click the **Reload** button next to the extension
4. Test your changes

