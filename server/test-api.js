import assert from 'node:assert/strict';

const BASE_URL = process.env.API_URL || 'http://127.0.0.1:5000';

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

const results = [];
function record(name, status, detail = '') {
  results.push({ name, status, detail });
  console.log(`PASS [${status}] ${name}${detail ? ` — ${detail}` : ''}`);
}

async function run() {
  // 1. Health
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'ok');
  assert.equal(health.data.database, 'connected');
  record('GET /api/health', health.status, 'db connected');

  // 2. Auth signup validation & success
  const badSignup = await request('/api/auth/signup', {
    method: 'POST',
    body: { name: '', email: 'bad', password: '123', role: 'admin' },
  });
  assert.equal(badSignup.status, 400);
  record('POST /api/auth/signup (invalid input)', badSignup.status, badSignup.data.error);

  const dupSignup = await request('/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'Dup Donor',
      email: 'donor1@surplusfood.local',
      password: 'password123',
      role: 'donor',
    },
  });
  assert.equal(dupSignup.status, 400);
  record('POST /api/auth/signup (duplicate email)', dupSignup.status, dupSignup.data.error);

  const uniqueEmail = `testdonor_${Date.now()}@surplusfood.local`;
  const signup = await request('/api/auth/signup', {
    method: 'POST',
    body: {
      name: 'Test Donor',
      email: uniqueEmail,
      password: 'password123',
      role: 'donor',
      phone: '+1-555-9999',
      area: 'Midtown',
    },
  });
  assert.equal(signup.status, 201);
  assert.ok(signup.data.token);
  assert.equal(signup.data.user.password, undefined);
  record('POST /api/auth/signup (valid)', signup.status, `user id ${signup.data.user.id}`);

  // 3. Auth login
  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'donor1@surplusfood.local', password: 'wrongpassword' },
  });
  assert.equal(badLogin.status, 401);
  record('POST /api/auth/login (wrong password)', badLogin.status, badLogin.data.error);

  const donor1Login = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'donor1@surplusfood.local', password: 'password123' },
  });
  assert.equal(donor1Login.status, 200);
  const donor1Token = donor1Login.data.token;
  record('POST /api/auth/login (donor1)', donor1Login.status, donor1Login.data.user.name);

  const donor2Login = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'donor2@surplusfood.local', password: 'password123' },
  });
  assert.equal(donor2Login.status, 200);
  const donor2Token = donor2Login.data.token;

  const receiverLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'receiver1@surplusfood.local', password: 'password123' },
  });
  assert.equal(receiverLogin.status, 200);
  const receiverToken = receiverLogin.data.token;
  const receiverId = receiverLogin.data.user.id;
  record('POST /api/auth/login (receiver1)', receiverLogin.status, receiverLogin.data.user.name);

  // 4. GET /api/listings filters, urgency & sorting
  const allListings = await request('/api/listings');
  assert.equal(allListings.status, 200);
  assert.ok(allListings.data.length >= 20);
  const rank = { urgent: 0, soon: 1, fresh: 2, expired: 3 };
  for (let i = 0; i < allListings.data.length; i++) {
    const item = allListings.data[i];
    assert.ok(['urgent', 'soon', 'fresh', 'expired'].includes(item.urgency));
    if (i > 0) {
      const prev = allListings.data[i - 1];
      const prevRank = rank[prev.urgency];
      const currRank = rank[item.urgency];
      assert.ok(prevRank <= currRank, 'Urgency ordering violated');
      if (prevRank === currRank) {
        assert.ok(
          Date.parse(prev.expiry_time) <= Date.parse(item.expiry_time),
          'Expiry time ordering violated'
        );
      }
    }
  }
  record('GET /api/listings (all + urgency sort)', allListings.status, `${allListings.data.length} items`);

  const filtered = await request('/api/listings?search=Focaccia&category=Bakery&area=Midtown&status=available');
  assert.equal(filtered.status, 200);
  assert.ok(filtered.data.length >= 1);
  assert.ok(filtered.data.every((l) => l.category === 'Bakery' && l.area === 'Midtown' && l.status === 'available'));
  record('GET /api/listings (filtered)', filtered.status, `${filtered.data.length} match`);

  const badStatusFilter = await request('/api/listings?status=unknown');
  assert.equal(badStatusFilter.status, 400);
  record('GET /api/listings (bad status filter)', badStatusFilter.status, badStatusFilter.data.error);

  // 5. Auth & role middleware on POST /api/listings
  const unauthPost = await request('/api/listings', { method: 'POST', body: {} });
  assert.equal(unauthPost.status, 401);
  record('POST /api/listings (no token)', unauthPost.status, unauthPost.data.error);

  const badTokenPost = await request('/api/listings', {
    method: 'POST',
    token: 'invalid.jwt.token',
    body: {},
  });
  assert.equal(badTokenPost.status, 401);
  record('POST /api/listings (invalid token)', badTokenPost.status, badTokenPost.data.error);

  const rolePost = await request('/api/listings', {
    method: 'POST',
    token: receiverToken,
    body: {
      title: 'Receiver Test',
      category: 'Bakery',
      quantity: '5 loaves',
      area: 'Eastside',
      expiry_time: new Date(Date.now() + 3600_000).toISOString(),
    },
  });
  assert.equal(rolePost.status, 403);
  record('POST /api/listings (receiver role forbidden)', rolePost.status, rolePost.data.error);

  const badListingPost = await request('/api/listings', {
    method: 'POST',
    token: donor1Token,
    body: { title: 'Missing fields', category: 'InvalidCat' },
  });
  assert.equal(badListingPost.status, 400);
  record('POST /api/listings (validation error)', badListingPost.status, badListingPost.data.error);

  const createdListing = await request('/api/listings', {
    method: 'POST',
    token: donor1Token,
    body: {
      title: 'Freshly Baked Dinner Rolls',
      category: 'Bakery',
      quantity: '12 portions',
      area: 'Downtown',
      expiry_time: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
    },
  });
  assert.equal(createdListing.status, 201);
  assert.equal(createdListing.data.urgency, 'urgent');
  const listingId = createdListing.data.id;
  record('POST /api/listings (donor creates)', createdListing.status, `id ${listingId}, urgency=${createdListing.data.urgency}`);

  // Also create an expired listing to verify "expired" urgency sorting
  const expiredListing = await request('/api/listings', {
    method: 'POST',
    token: donor1Token,
    body: {
      title: 'Day-Old Bagels',
      category: 'Bakery',
      quantity: '10 bagels',
      area: 'Downtown',
      expiry_time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  });
  assert.equal(expiredListing.status, 201);
  assert.equal(expiredListing.data.urgency, 'expired');
  const expiredListingId = expiredListing.data.id;

  const sortedWithExpired = await request('/api/listings');
  assert.equal(sortedWithExpired.data[0].urgency, 'urgent');
  assert.equal(sortedWithExpired.data[sortedWithExpired.data.length - 1].id, expiredListingId);
  record('GET /api/listings (urgent first, expired last)', 200, 'verified order');

  // 6. PUT /api/listings/:id
  const missingPut = await request('/api/listings/999999', {
    method: 'PUT',
    token: donor1Token,
    body: { title: 'Ghost' },
  });
  assert.equal(missingPut.status, 404);
  record('PUT /api/listings/:id (not found)', missingPut.status, missingPut.data.error);

  const notOwnerPut = await request(`/api/listings/${listingId}`, {
    method: 'PUT',
    token: donor2Token,
    body: { title: 'Hijack' },
  });
  assert.equal(notOwnerPut.status, 403);
  record('PUT /api/listings/:id (non-owner forbidden)', notOwnerPut.status, notOwnerPut.data.error);

  const ownerPut = await request(`/api/listings/${listingId}`, {
    method: 'PUT',
    token: donor1Token,
    body: { quantity: '14 portions' },
  });
  assert.equal(ownerPut.status, 200);
  assert.equal(ownerPut.data.quantity, '14 portions');
  record('PUT /api/listings/:id (owner updates)', ownerPut.status, ownerPut.data.quantity);

  // 7. PATCH /api/listings/:id/collect before claimed -> 400
  const collectAvailable = await request(`/api/listings/${listingId}/collect`, {
    method: 'PATCH',
    token: donor1Token,
  });
  assert.equal(collectAvailable.status, 400);
  record('PATCH /api/listings/:id/collect (not claimed)', collectAvailable.status, collectAvailable.data.error);

  // 8. PATCH /api/listings/:id/claim
  const donorClaim = await request(`/api/listings/${listingId}/claim`, {
    method: 'PATCH',
    token: donor1Token,
  });
  assert.equal(donorClaim.status, 403);
  record('PATCH /api/listings/:id/claim (donor forbidden)', donorClaim.status, donorClaim.data.error);

  const receiverClaim = await request(`/api/listings/${listingId}/claim`, {
    method: 'PATCH',
    token: receiverToken,
  });
  assert.equal(receiverClaim.status, 200);
  assert.equal(receiverClaim.data.status, 'claimed');
  assert.equal(receiverClaim.data.claimed_by, receiverId);
  record('PATCH /api/listings/:id/claim (receiver claims)', receiverClaim.status, `claimed_by=${receiverId}`);

  const doubleClaim = await request(`/api/listings/${listingId}/claim`, {
    method: 'PATCH',
    token: receiverToken,
  });
  assert.equal(doubleClaim.status, 400);
  record('PATCH /api/listings/:id/claim (already claimed)', doubleClaim.status, doubleClaim.data.error);

  // 9. PATCH /api/listings/:id/collect
  const otherDonorCollect = await request(`/api/listings/${listingId}/collect`, {
    method: 'PATCH',
    token: donor2Token,
  });
  assert.equal(otherDonorCollect.status, 403);
  record('PATCH /api/listings/:id/collect (non-owner forbidden)', otherDonorCollect.status, otherDonorCollect.data.error);

  const ownerCollect = await request(`/api/listings/${listingId}/collect`, {
    method: 'PATCH',
    token: donor1Token,
  });
  assert.equal(ownerCollect.status, 200);
  assert.equal(ownerCollect.data.status, 'collected');
  record('PATCH /api/listings/:id/collect (owner collects)', ownerCollect.status, 'status=collected');

  // 10. GET /api/my/listings and GET /api/my/claims
  const myListingsForbidden = await request('/api/my/listings', { token: receiverToken });
  assert.equal(myListingsForbidden.status, 403);
  record('GET /api/my/listings (receiver forbidden)', myListingsForbidden.status, myListingsForbidden.data.error);

  const myListings = await request('/api/my/listings', { token: donor1Token });
  assert.equal(myListings.status, 200);
  assert.ok(myListings.data.every((l) => l.donor_id === donor1Login.data.user.id));
  record('GET /api/my/listings (donor)', myListings.status, `${myListings.data.length} listings`);

  const myClaimsForbidden = await request('/api/my/claims', { token: donor1Token });
  assert.equal(myClaimsForbidden.status, 403);
  record('GET /api/my/claims (donor forbidden)', myClaimsForbidden.status, myClaimsForbidden.data.error);

  const myClaims = await request('/api/my/claims', { token: receiverToken });
  assert.equal(myClaims.status, 200);
  assert.ok(myClaims.data.every((l) => l.claimed_by === receiverId));
  record('GET /api/my/claims (receiver)', myClaims.status, `${myClaims.data.length} claims`);

  // 11. DELETE /api/listings/:id
  const notOwnerDelete = await request(`/api/listings/${expiredListingId}`, {
    method: 'DELETE',
    token: donor2Token,
  });
  assert.equal(notOwnerDelete.status, 403);
  record('DELETE /api/listings/:id (non-owner forbidden)', notOwnerDelete.status, notOwnerDelete.data.error);

  const ownerDelete = await request(`/api/listings/${expiredListingId}`, {
    method: 'DELETE',
    token: donor1Token,
  });
  assert.equal(ownerDelete.status, 200);
  record('DELETE /api/listings/:id (owner deletes)', ownerDelete.status, `deleted id ${expiredListingId}`);

  const missingDelete = await request(`/api/listings/${expiredListingId}`, {
    method: 'DELETE',
    token: donor1Token,
  });
  assert.equal(missingDelete.status, 404);
  record('DELETE /api/listings/:id (already deleted)', missingDelete.status, missingDelete.data.error);

  // 12. GET /api/stats
  const stats = await request('/api/stats');
  assert.equal(stats.status, 200);
  assert.equal(typeof stats.data.totalMealsSaved, 'number');
  assert.equal(typeof stats.data.activeListings, 'number');
  assert.equal(typeof stats.data.claimedCount, 'number');
  assert.equal(typeof stats.data.collectedCount, 'number');
  assert.equal(stats.data.listingsPerCategory.length, 5);
  record('GET /api/stats', stats.status, JSON.stringify(stats.data));

  // 13. 404 fallback
  const notFound = await request('/api/does-not-exist');
  assert.equal(notFound.status, 404);
  record('GET /api/does-not-exist', notFound.status, notFound.data.error);

  console.log(`\nAll ${results.length} API assertions passed.`);
}

run().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
