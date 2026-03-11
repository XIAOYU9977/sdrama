const fs = require('fs');
require('dotenv').config();

const id = 'demon-slayer-kimetsu-no-yaiba';
const url = `https://api-short.stor.co.id/api/anime/${id}`;

fetch(url, {
  headers: { "Authorization": `Bearer ${process.env.SDRAMA_API_KEY}` }
})
  .then(res => res.json())
  .then(data => {
    fs.writeFileSync('ep.json', JSON.stringify(data, null, 2));
    console.log("Saved to ep.json");
  })
  .catch(console.error);
