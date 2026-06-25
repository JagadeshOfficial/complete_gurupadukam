const payload = {
  host: "www.gurupadukam.com",
  key: "7b5d92a1c0d44f8ea6b71c2e0e5a6f81",
  keyLocation: "https://www.gurupadukam.com/7b5d92a1c0d44f8ea6b71c2e0e5a6f81.txt",
  urlList: [
    "https://www.gurupadukam.com/",
    "https://www.gurupadukam.com/about",
    "https://www.gurupadukam.com/products",
    "https://www.gurupadukam.com/gurukulam",
    "https://www.gurupadukam.com/book-priest",
    "https://www.gurupadukam.com/satsang",
    "https://www.gurupadukam.com/parinayam"
  ]
};

async function pingIndexNow() {
  const endpoints = [
    "https://api.indexnow.org/indexnow",
    "https://www.bing.com/indexnow",
    "https://yandex.com/indexnow"
  ];

  console.log('--- Submitting URLs to Search Engines via IndexNow ---');
  for (const url of endpoints) {
    try {
      console.log(`Pinging: ${url}...`);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        console.log(`✅ Success for ${url} (Status: ${response.status})`);
      } else {
        const text = await response.text();
        console.warn(`⚠️ Warning for ${url} (Status: ${response.status}): ${text}`);
      }
    } catch (e) {
      console.error(`❌ Failed to ping ${url}:`, e.message);
    }
  }
  console.log('--- IndexNow Submission Completed ---');
}

pingIndexNow();
