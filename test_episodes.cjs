const fs = require('fs');
require('dotenv').config();

const id = 'demon-slayer-kimetsu-no-yaiba';
const headers = { "Authorization": `Bearer ${process.env.SDRAMA_API_KEY}` };

async function run() {
  try {
    // Fetch episodes list
    const epListRes = await fetch(`https://api-short.stor.co.id/api/anime/${id}/episodes?page=1&per_page=100`, { headers });
    const epList = await epListRes.json();
    fs.writeFileSync('ep_list.json', JSON.stringify(epList, null, 2));
    
    // Fetch episode 1 detail
    const epDetailRes = await fetch(`https://api-short.stor.co.id/api/anime/${id}/episodes/1`, { headers });
    const epDetail = await epDetailRes.json();
    fs.writeFileSync('ep_detail.json', JSON.stringify(epDetail, null, 2));

    console.log("Saved ep_list.json and ep_detail.json");
  } catch(e) {
    console.error(e);
  }
}

run();
