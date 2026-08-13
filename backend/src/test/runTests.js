const { seed } = require('../database/seed');
const { app, startServer } = require('../../server');
const http = require('http');

let server;
let baseUrl;

async function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = { raw: data };
        }
        resolve({ status: res.statusCode, body: json });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Automated Backend API Test Suite...');
  
  // Seed first
  await seed();

  server = await startServer();
  const address = server.address();
  baseUrl = `http://localhost:${address.port}`;

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const health = await request('GET', '/api/health');
    assert(health.status === 200 && health.body.status === 'healthy', 'API Health Check returns 200');

    // 2. Public Landing Stats
    const stats = await request('GET', '/api/public/stats');
    assert(stats.status === 200 && stats.body.data.totalStores >= 5, 'Public stats returns store counts');

    // 3. Login as Admin
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@ratehub.com',
      password: 'Admin@12345',
    });
    assert(adminLogin.status === 200 && adminLogin.body.data.token, 'Admin login succeeds with JWT');
    const adminToken = adminLogin.body.data?.token;

    // 4. Login as Normal User
    const userLogin = await request('POST', '/api/auth/login', {
      email: 'alexander.wright@ratehub.com',
      password: 'User@12345',
    });
    assert(userLogin.status === 200 && userLogin.body.data.user.role === 'user', 'Normal user login succeeds');
    const userToken = userLogin.body.data?.token;

    // 5. Login as Store Owner
    const ownerLogin = await request('POST', '/api/auth/login', {
      email: 'sarah.apex@ratehub.com',
      password: 'Owner@12345',
    });
    assert(ownerLogin.status === 200 && ownerLogin.body.data.user.role === 'owner', 'Store owner login succeeds with store data');
    const ownerToken = ownerLogin.body.data?.token;

    // 6. Test Validation: Registration with short name (<20 chars) should fail
    const shortNameReg = await request('POST', '/api/auth/register', {
      name: 'Short Name', // < 20 chars
      email: 'short.test@ratehub.com',
      password: 'TestPassword@123',
      address: '123 Main Street',
    });
    assert(shortNameReg.status === 400 && shortNameReg.body.errors?.name, 'Rejects registration with name < 20 characters');

    // 7. Test Validation: Registration with invalid password (no special char) should fail
    const badPassReg = await request('POST', '/api/auth/register', {
      name: 'Valid Long Name For Testing Purpose',
      email: 'badpass.test@ratehub.com',
      password: 'PlainPassword123', // No special char
      address: '123 Main Street',
    });
    assert(badPassReg.status === 400 && badPassReg.body.errors?.password, 'Rejects password missing special character');

    // 8. Test Valid Registration
    const validReg = await request('POST', '/api/auth/register', {
      name: 'New Registered User Account Test', // 32 chars
      email: 'newuser.test@ratehub.com',
      password: 'ValidSecure@123',
      address: '456 Innovation Way, Suite 10, Silicon Valley, CA 94025',
    });
    assert(validReg.status === 201 && validReg.body.data?.token, 'Valid registration creates user and returns token');

    // 9. RBAC: Normal user cannot access Admin Dashboard
    const unauthorizedAdminAccess = await request('GET', '/api/dashboard/admin', null, userToken);
    assert(unauthorizedAdminAccess.status === 403, 'Normal user blocked with 403 from /api/dashboard/admin');

    // 10. Admin Dashboard access
    const adminDashboard = await request('GET', '/api/dashboard/admin', null, adminToken);
    assert(adminDashboard.status === 200 && adminDashboard.body.data.overview.totalUsers > 0, 'Admin can fetch dashboard analytics');

    // 11. Admin User Management with Sorting and Search
    const adminUsers = await request('GET', '/api/users?sortBy=name&sortOrder=ASC&search=sarah', null, adminToken);
    assert(adminUsers.status === 200 && adminUsers.body.data.items.length >= 1, 'Admin can search and sort users');

    // 12. Store Discovery for Normal User
    const storesList = await request('GET', '/api/stores?search=Apex', null, userToken);
    assert(storesList.status === 200 && storesList.body.data.items.length > 0, 'User can search stores by keyword');
    const testStoreId = storesList.body.data.items[0].id;

    // 13. Submit Rating (1-5 stars)
    const submitRating = await request('POST', `/api/stores/${testStoreId}/ratings`, {
      rating: 5,
      comment: 'Automated test 5-star rating submission',
    }, validReg.body.data.token);
    assert(submitRating.status === 201 && submitRating.body.data?.rating.rating === 5, 'User can submit 5-star rating');

    // 14. Modify Existing Rating (Unique Constraint Upsert)
    const modifyRating = await request('POST', `/api/stores/${testStoreId}/ratings`, {
      rating: 4,
      comment: 'Updated to 4-star rating via automated test',
    }, validReg.body.data.token);
    assert(modifyRating.status === 200 && modifyRating.body.data?.isUpdate === true, 'User can modify their existing rating without duplicate rows');

    // 15. Store Owner Dashboard analytics
    const ownerDash = await request('GET', '/api/dashboard/owner', null, ownerToken);
    assert(ownerDash.status === 200 && ownerDash.body.data.hasStore === true && ownerDash.body.data.distribution.length === 5, 'Store Owner can fetch distribution breakdown & raters');

    // 16. Admin Add User
    const adminAddUser = await request('POST', '/api/users', {
      name: 'Administrator Created Owner Account',
      email: 'admincreated.owner@ratehub.com',
      password: 'SecureAdmin@999',
      address: '770 Broadway Avenue, New York, NY 10003',
      role: 'owner',
    }, adminToken);
    assert(adminAddUser.status === 201 && adminAddUser.body.data.role === 'owner', 'Admin can create users with specific roles');

    // 17. Admin Add Store
    const adminAddStore = await request('POST', '/api/stores', {
      name: 'Grand Horizon Luxury Hotel & Lounge',
      email: 'concierge@grandhorizonhotel.com',
      address: '1000 Ocean Drive, Miami Beach, FL 33139',
      ownerId: adminAddUser.body.data.id,
    }, adminToken);
    assert(adminAddStore.status === 201 && adminAddStore.body.data.name.includes('Grand Horizon'), 'Admin can create stores and assign owner');

    console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed.`);
  } catch (err) {
    console.error('❌ Test execution error:', err);
    failed++;
  } finally {
    if (server) server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
