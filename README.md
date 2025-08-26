# Mixpanel Data Interceptor

A Chrome extension that captures and displays Mixpanel API requests in real-time.

## What it does

- Intercepts all network requests to Mixpanel endpoints
- Captures JSON data sent to Mixpanel
- Displays captured data in a popup with copy functionality
- Prevents duplicate data storage
- Auto-clears data on page refresh

## How it works

1. Injects a script into web pages to patch `fetch()` and `XMLHttpRequest`
2. Filters requests to Mixpanel domains (`mixpanel.com`, `*.mixpanel.com`)
3. Stores captured JSON data in the background script
4. Displays data in the extension popup with timestamps and URLs

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select this project folder
5. The extension icon will appear in your toolbar

## Usage

1. Navigate to any website that uses Mixpanel
2. Click the extension icon to view captured data
3. Use "Copy to Clipboard" to export all data
4. Use "Clear" to remove stored data

The popup shows a counter of captured requests and displays each request with its timestamp, URL, and JSON payload.