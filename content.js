console.log('Mixpanel JSON Sniffer: Content script loaded');

// Inject external script into page context to avoid CSP issues
const script = document.createElement('script');
script.src = chrome.runtime.getURL('injected.js');
script.onload = function() {
  console.log('Injected script loaded successfully');
  this.remove();
};
script.onerror = function() {
  console.error('Failed to load injected script');
  this.remove();
};

// Inject the script
(document.head || document.documentElement).appendChild(script);

// Listen for custom events from the injected script
window.addEventListener('mixpanelDataCaptured', (event) => {
  console.log('Content script received data:', event.detail);
  chrome.runtime.sendMessage({
    type: 'json',
    data: event.detail.data,
    url: event.detail.url,
    timestamp: event.detail.timestamp
  });
});