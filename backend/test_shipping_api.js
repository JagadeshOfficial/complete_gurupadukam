import fetch from 'node-fetch';

async function testApi() {
  const payload = {
    cartItems: [
      { id: '1', name: 'Pasupu', price: 300, quantity: 1, weightGrams: 500 }
    ],
    pincode: '',
    latitude: null,
    longitude: null,
    address: ', , '
  };

  try {
    const res = await fetch('http://localhost:5000/api/shipping/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    console.log('API Response:', data);
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

testApi();
