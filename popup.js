const output = document.getElementById("output");
const clearBtn = document.getElementById("clear");
const copyBtn = document.getElementById("copy");

function refresh() {
  chrome.runtime.sendMessage({ type: "getData" }, (response) => {
    console.log('Popup received data:', response);
    
    if (chrome.runtime.lastError) {
      console.error('Runtime error:', chrome.runtime.lastError);
      output.textContent = "Error: " + chrome.runtime.lastError.message;
      return;
    }
    
    if (response && response.length) {
      // Display all captured data, not just the latest
      const displayData = response.map((item, index) => ({
        capture: index + 1,
        timestamp: item.timestamp,
        url: item.url,
        data: item.data
      }));
      output.textContent = JSON.stringify(displayData, null, 2);
      copyBtn.disabled = false;
      document.querySelector('h3').textContent = `Captured JSON (${response.length})`;
    } else {
      output.textContent = "No data yet...\n\nMake sure you:\n1. Reload the extension\n2. Refresh the Mixpanel page\n3. Check browser console for errors";
      copyBtn.disabled = true;
      document.querySelector('h3').textContent = 'Captured JSON (0)';
    }
  });
}

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    const originalText = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = originalText;
    }, 1000);
  } catch (err) {
    console.error('Failed to copy:', err);
    copyBtn.textContent = "Copy Failed";
    setTimeout(() => {
      copyBtn.textContent = "Copy to Clipboard";
    }, 1000);
  }
});

clearBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "clearData" }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('Clear error:', chrome.runtime.lastError);
    } else {
      output.textContent = "Cleared.";
      copyBtn.disabled = true;
      document.querySelector('h3').textContent = 'Captured JSON (0)';
    }
  });
});

// Initialize copy button state
copyBtn.disabled = true;

// Initial load
refresh();

// Auto-refresh every 2 seconds
setInterval(refresh, 2000);