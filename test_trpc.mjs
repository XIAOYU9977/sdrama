async function run() {
  const url = 'http://localhost:3000/api/trpc/moviebox.popular?input=' + encodeURIComponent(JSON.stringify({"0":{"type":"movies"}}));
  try {
    const res = await fetch(url);
    const json = await res.json();
    console.log(JSON.stringify(json, null, 2));
  } catch (e) {
    console.error(e);
  }
}
run();
