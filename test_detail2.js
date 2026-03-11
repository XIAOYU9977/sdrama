const id = "demon-slayer-kimetsu-no-yaiba";

// Try different payload structures for TRPC
async function fetchTRPC(path, input) {
  const url = `http://localhost:3000/api/trpc/${path}?input=${encodeURIComponent(JSON.stringify(input))}`;
  try {
     const res = await fetch(url);
     const data = await res.json();
     console.log(`\n--- ${path} ---`);
     console.log(JSON.stringify(data, null, 2));
  } catch (e) {
     console.error("Fetch Error:", e);
  }
}

async function run() {
  await fetchTRPC("anime.detail", { "0": { id } });
  await fetchTRPC("anime.episodes", { "0": { id, page: 1, per_page: 100 } });
}

run();
