import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const apiKey = process.env.SDRAMA_API_KEY;
  const res = await fetch('https://api-short.stor.co.id/api/moviebox/popular?type=series', {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  const data = await res.json();
  
  // Find a series that might have multiple episodes
  let targetSeries = data.data.find(s => s.raw_data && s.raw_data.tmdb && s.raw_data.tmdb.number_of_episodes > 1) || data.data[0];
  console.log("Found series ID:", targetSeries.id, "Title:", targetSeries.title);
  
  const detailRes = await fetch(`https://api-short.stor.co.id/api/moviebox/${targetSeries.id}`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  const detailData = await detailRes.json();
  const fs = await import('fs');
  fs.writeFileSync('moviebox-detail-test.json', JSON.stringify(detailData, null, 2));
  
  // Let's also fetch episodes with a high limit
  const epRes = await fetch(`https://api-short.stor.co.id/api/moviebox/${targetSeries.id}/episodes?limit=100`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  const epData = await epRes.json();
  fs.writeFileSync('moviebox-ep-test.json', JSON.stringify(epData, null, 2));
  console.log("Done");
}
test();
