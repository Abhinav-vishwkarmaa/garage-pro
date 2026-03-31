const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';

const verify = async () => {
  try {
    console.log('--- VERIFYING OWNER FLOW ---');

    // 1. Signup as New Owner
    const signupData = {
      name: 'Test Owner',
      email: `newowner_${Date.now()}@test.com`,
      password: 'password123',
      role: 'GARAGE_OWNER'
    };
    
    console.log(`1. Signing up: ${signupData.email}...`);
    const signupRes = await axios.post(`${API_URL}/auth/register`, signupData);
    const token = signupRes.data.token;
    console.log('   Success! Token received.');

    const config = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Check if Garage exists (should 404)
    console.log('2. Checking for existing garage...');
    try {
      await axios.get(`${API_URL}/garages/my-garage`, config);
      console.log('   Warning: Garage already exists?');
    } catch (err) {
      if (err.response?.status === 404) {
        console.log('   Confirmed: No garage found for new owner (Correct).');
      } else {
        throw err;
      }
    }

    // 3. Create Garage (The Onboarding Step)
    const garageData = {
      name: 'Automated Test Garage',
      location: { address: '123 Test Lane, Robot City' },
      contactNumber: '555-0000',
      description: 'Built by an AI script.'
    };
    console.log('3. Creating garage profile...');
    const createRes = await axios.post(`${API_URL}/garages`, garageData, config);
    console.log('   Success! Garage ID:', createRes.data.data._id);

    // 4. Verify Garage now exists
    console.log('4. Verifying garage retrieval...');
    const verifyRes = await axios.get(`${API_URL}/garages/my-garage`, config);
    console.log('   Retrieved Garage Name:', verifyRes.data.data.name);

    console.log('\n--- VERIFICATION SUCCESSFUL ---');
    process.exit(0);
  } catch (err) {
    console.error('\n--- VERIFICATION FAILED ---');
    console.error('Error:', err.response?.data?.error || err.message);
    process.exit(1);
  }
};

verify();
