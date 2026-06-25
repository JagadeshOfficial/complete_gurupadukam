async function check() {
  try {
    const res = await fetch('https://gurupadukam-com-backend.vercel.app/api/purohits/acharya_1');
    console.log("Status:", res.status);
    const text = await res.text();
    console.log("Response text:", text);
  } catch (err) {
    console.error("Error fetching live Vercel backend:", err);
  }
}

check();
