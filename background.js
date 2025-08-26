let capturedData = [];
let seenHashes = new Set();

// Simple hash function for JSON data
function generateHash(obj) {
  const str = JSON.stringify(obj, Object.keys(obj).sort());
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString();
}

// Clear data when page is refreshed/navigated
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && changeInfo.url) {
    // Clear data when navigating to a new page or refreshing
    capturedData = [];
    seenHashes.clear();
    console.log('Page navigation detected, data cleared');
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log('Background received message:', msg.type, msg);
  
  if (msg.type === "json") {
    // Generate hash of the data to check for duplicates
    const dataHash = generateHash(msg.data);
    
    if (!seenHashes.has(dataHash)) {
      seenHashes.add(dataHash);
      capturedData.push({
        data: msg.data,
        timestamp: new Date().toISOString(),
        url: sender.tab?.url || 'unknown',
        hash: dataHash
      });
      console.log('Captured new data, count:', capturedData.length);
    } else {
      console.log('Duplicate data detected, skipping');
    }
  } else if (msg.type === "getData") {
    console.log('Sending data, count:', capturedData.length);
    sendResponse(capturedData);
    return true; // Keep message channel open for async response
  } else if (msg.type === "clearData") {
    capturedData = [];
    seenHashes.clear();
    console.log('Data cleared');
    sendResponse({ success: true });
    return true;
  }
});