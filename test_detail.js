const id = "demon-slayer-kimetsu-no-yaiba";
const url = `http://localhost:3000/api/trpc/anime.detail?input=${encodeURIComponent(JSON.stringify({ "0": { "json": { id } } }))}`;

fetch(url)
  .then(res => res.json())
  .then(data => console.log(JSON.stringify(data, null, 2)))
  .catch(console.error);
