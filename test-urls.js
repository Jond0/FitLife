const fs = require('fs');
const path = require('path');

async function testUrls() {
  const dataPath = path.join(__dirname, 'prisma', 'data', 'exercises-sample.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let allGood = true;

  for (const ex of data) {
    if (ex.videoUrl) {
      try {
        const res = await fetch(ex.videoUrl);
        const text = await res.text();
        if (!text.includes('"playabilityStatus":{"status":"OK"')) {
          console.log(`❌ Invalid or unavailable video for ${ex.name}: ${ex.videoUrl}`);
          allGood = false;
        } else {
          console.log(`✅ OK: ${ex.name}`);
        }
      } catch (err) {
        console.log(`❌ Network error for ${ex.name}: ${ex.videoUrl}`);
        allGood = false;
      }
    }
  }
  if (allGood) console.log("ALL URLS ARE VALID!");
}

testUrls();
