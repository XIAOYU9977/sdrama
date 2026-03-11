async function testTrpc() {
  const input = { "0": { json: { id: "one-piece", episode: 1, expires_in: 3600 } } };
  const url = `http://localhost:3000/api/trpc/anime.episodeDetail?batch=1&input=${encodeURIComponent(JSON.stringify(input))}`;

  console.log("Fetching:", url);
  const res = await fetch(url);
  const text = await res.text();
  console.log("Status:", res.status);
  // Print only first 800 chars to see structure
  console.log("Response:", text.substring(0, 800));
}

testTrpc();
