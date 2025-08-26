const targetPattern = "api/query/insights?workspace_id";
console.log('Mixpanel JSON Sniffer: Injected script loaded');

// Store original functions
const origFetch = window.fetch;
const origXHROpen = XMLHttpRequest.prototype.open;
const origXHRSend = XMLHttpRequest.prototype.send;

// Patch fetch
window.fetch = async (...args) => {
  const response = await origFetch(...args);
  
  try {
    const url = args[0].toString();
    console.log('Fetch intercepted:', url);
    
    if (url.includes(targetPattern)) {
      console.log('Target URL matched:', url);
      const clone = response.clone();
      clone.json().then(data => {
        console.log('Captured JSON data:', data);
        // Send to content script via custom event
        window.dispatchEvent(new CustomEvent('mixpanelDataCaptured', {
          detail: { data, url, timestamp: new Date().toISOString() }
        }));
      }).catch(err => {
        console.error('Error parsing JSON:', err);
      });
    }
  } catch (e) {
    console.error('Error in fetch patch:', e);
  }
  
  return response;
};

// Patch XMLHttpRequest
XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  console.log('XHR opened:', url);
  this._isTarget = url.includes(targetPattern);
  this._targetUrl = url;
  if (this._isTarget) {
    console.log('XHR target matched:', url);
  }
  return origXHROpen.call(this, method, url, ...rest);
};

XMLHttpRequest.prototype.send = function(...args) {
  if (this._isTarget) {
    this.addEventListener('load', () => {
      try {
        const data = JSON.parse(this.responseText);
        console.log('Captured XHR JSON data:', data);
        // Send to content script via custom event
        window.dispatchEvent(new CustomEvent('mixpanelDataCaptured', {
          detail: { data, url: this._targetUrl, timestamp: new Date().toISOString() }
        }));
      } catch (e) {
        console.error('Error parsing XHR JSON:', e);
      }
    });
  }
  return origXHRSend.apply(this, args);
};