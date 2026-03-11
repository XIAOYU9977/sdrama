const id = "demon-slayer-kimetsu-no-yaiba";
const url = `https://api-short.stor.co.id/api/anime/${id}`;

fetch(url, {
  headers: {
    // SDRAMA_API_KEY from .env
    "Authorization": "Bearer TEST", 
  }
})
  .then(res => res.json())
  .then(data => {
    console.log(JSON.stringify(data, null, 2));
  })
  .catch(console.error);
