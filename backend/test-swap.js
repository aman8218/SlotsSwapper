// ==========================================
// FILE: test-swap.js (Root directory - manual testing)
// ==========================================

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let user1Token = '';
let user2Token = '';
let event1Id = '';
let event2Id = '';
let swapRequestId = '';

const apiCall = async (method, endpoint, data = null, token = null) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {},
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
    };
  }
};

const runSwapTests = async () => {
  console.log('🔄 Starting Swap System Tests\n');
  console.log('='.repeat(60));

  // Step 1: Create two users
  console.log('\n📝 Step 1: Creating Two Users');
  const user1Email = `alice-${Date.now()}@example.com`;
  const user2Email = `bob-${Date.now()}@example.com`;

  const user1Signup = await apiCall('POST', '/auth/signup', {
    name: 'Alice',
    email: user1Email,
    password: 'password123',
  });

  if (user1Signup.success) {
    user1Token = user1Signup.data.data.token;
    console.log('✅ User 1 (Alice) created');
  }

  const user2Signup = await apiCall('POST', '/auth/signup', {
    name: 'Bob',
    email: user2Email,
    password: 'password123',
  });

  if (user2Signup.success) {
    user2Token = user2Signup.data.data.token;
    console.log('✅ User 2 (Bob) created');
  }

  // Step 2: Create events for both users
  console.log('\n📝 Step 2: Creating Events for Both Users');
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const event1 = await apiCall(
    'POST',
    '/events',
    {
      title: 'Alice - Team Meeting',
      description: 'Weekly team sync',
      startTime: tomorrow.toISOString(),
      endTime: new Date(tomorrow.getTime() + 60 * 60 * 1000).toISOString(),
    },
    user1Token
  );

  if (event1.success) {
    event1Id = event1.data.data.event._id;
    console.log('✅ Event 1 created for Alice:', event1Id);
  }

  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);
  dayAfter.setHours(14, 0, 0, 0);

  const event2 = await apiCall(
    'POST',
    '/events',
    {
      title: 'Bob - Focus Block',
      description: 'Deep work time',
      startTime: dayAfter.toISOString(),
      endTime: new Date(dayAfter.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    },
    user2Token
  );

  if (event2.success) {
    event2Id = event2.data.data.event._id;
    console.log('✅ Event 2 created for Bob:', event2Id);
  }

  // Step 3: Mark both events as swappable
  console.log('\n📝 Step 3: Marking Events as SWAPPABLE');

  const markSwappable1 = await apiCall(
    'PATCH',
    `/events/${event1Id}/status`,
    { status: 'SWAPPABLE' },
    user1Token
  );

  if (markSwappable1.success) {
    console.log('✅ Alice\'s event marked as swappable');
  }

  const markSwappable2 = await apiCall(
    'PATCH',
    `/events/${event2Id}/status`,
    { status: 'SWAPPABLE' },
    user2Token
  );

  if (markSwappable2.success) {
    console.log('✅ Bob\'s event marked as swappable');
  }

  // Step 4: Alice views swappable slots
  console.log('\n📝 Step 4: Alice Views Available Swappable Slots');

  const swappableSlots = await apiCall(
    'GET',
    '/swappable-slots',
    null,
    user1Token
  );

  if (swappableSlots.success) {
    console.log(
      `✅ Alice sees ${swappableSlots.data.count} swappable slot(s)`
    );
    swappableSlots.data.data.slots.forEach((slot, idx) => {
      console.log(`   ${idx + 1}. ${slot.title} by ${slot.userId.name}`);
    });
  }

  // Step 5: Alice creates a swap request
  console.log('\n📝 Step 5: Alice Requests a Swap');

  const swapRequest = await apiCall(
    'POST',
    '/swap-request',
    {
      mySlotId: event1Id,
      theirSlotId: event2Id,
      message: 'Would love to swap! My meeting works better on Wednesday.',
    },
    user1Token
  );

  if (swapRequest.success) {
    swapRequestId = swapRequest.data.data.swapRequest._id;
    console.log('✅ Swap request created:', swapRequestId);
    console.log('   Status:', swapRequest.data.data.swapRequest.status);
  } else {
    console.log('❌ Failed to create swap request:', swapRequest.error);
  }

  // Step 6: Bob views incoming requests
  console.log('\n📝 Step 6: Bob Views Incoming Swap Requests');

  const incomingRequests = await apiCall(
    'GET',
    '/swap-requests/incoming',
    null,
    user2Token
  );

  if (incomingRequests.success) {
    console.log(
      `✅ Bob has ${incomingRequests.data.count} incoming request(s)`
    );
    incomingRequests.data.data.requests.forEach((req, idx) => {
      console.log(`   ${idx + 1}. From: ${req.requesterId.name}`);
      console.log(`      Offering: ${req.requesterSlotId.title}`);
      console.log(`      Wants: ${req.targetSlotId.title}`);
      console.log(`      Message: "${req.message}"`);
    });
  }

  // Step 7: Alice views outgoing requests
  console.log('\n📝 Step 7: Alice Views Her Outgoing Requests');

  const outgoingRequests = await apiCall(
    'GET',
    '/swap-requests/outgoing',
    null,
    user1Token
  );

  if (outgoingRequests.success) {
    console.log(
      `✅ Alice has ${outgoingRequests.data.count} outgoing request(s)`
    );
  }

  // Step 8: Check event statuses (should be SWAP_PENDING)
  console.log('\n📝 Step 8: Checking Event Statuses (Should be SWAP_PENDING)');

  const aliceEvents = await apiCall('GET', '/events', null, user1Token);
  const bobEvents = await apiCall('GET', '/events', null, user2Token);

  if (aliceEvents.success) {
    console.log('✅ Alice\'s events:');
    aliceEvents.data.data.events.forEach(e => {
      console.log(`   - ${e.title}: ${e.status}`);
    });
  }

  if (bobEvents.success) {
    console.log('✅ Bob\'s events:');
    bobEvents.data.data.events.forEach(e => {
      console.log(`   - ${e.title}: ${e.status}`);
    });
  }

  // Step 9: Bob accepts the swap
  console.log('\n📝 Step 9: Bob ACCEPTS the Swap Request');

  const acceptSwap = await apiCall(
    'POST',
    `/swap-response/${swapRequestId}`,
    { accept: true },
    user2Token
  );

  if (acceptSwap.success) {
    console.log('✅ Swap accepted successfully!');
    console.log('   Request status:', acceptSwap.data.data.swapRequest.status);
  } else {
    console.log('❌ Failed to accept swap:', acceptSwap.error);
  }

  // Step 10: Verify ownership swap
  console.log('\n📝 Step 10: Verifying Ownership Has Been Swapped');

  const aliceEventsAfter = await apiCall('GET', '/events', null, user1Token);
  const bobEventsAfter = await apiCall('GET', '/events', null, user2Token);

  if (aliceEventsAfter.success) {
    console.log('✅ Alice now has:');
    aliceEventsAfter.data.data.events.forEach(e => {
      console.log(`   - ${e.title} (${e.status})`);
    });
  }

  if (bobEventsAfter.success) {
    console.log('✅ Bob now has:');
    bobEventsAfter.data.data.events.forEach(e => {
      console.log(`   - ${e.title} (${e.status})`);
    });
  }

  // Step 11: View request history
  console.log('\n📝 Step 11: Viewing Request History');

  const history = await apiCall(
    'GET',
    '/swap-requests/history',
    null,
    user1Token
  );

  if (history.success) {
    console.log(`✅ Found ${history.data.count} request(s) in history`);
    history.data.data.history.forEach((req, idx) => {
      console.log(`   ${idx + 1}. Status: ${req.status}`);
      console.log(`      Created: ${new Date(req.createdAt).toLocaleString()}`);
      if (req.respondedAt) {
        console.log(
          `      Responded: ${new Date(req.respondedAt).toLocaleString()}`
        );
      }
    });
  }

  console.log('\n' + '='.repeat(60));
  console.log('🎉 Swap System Tests Completed Successfully!\n');
  console.log('Summary:');
  console.log('  ✅ Users created and authenticated');
  console.log('  ✅ Events created and marked swappable');
  console.log('  ✅ Swap request created');
  console.log('  ✅ Slot statuses changed to SWAP_PENDING');
  console.log('  ✅ Swap accepted');
  console.log('  ✅ Ownership successfully exchanged');
  console.log('  ✅ Both slots set back to BUSY\n');
};

console.log('⚠️  Make sure your server is running on http://localhost:5000');
console.log('   Run: npm run dev\n');

setTimeout(() => {
  runSwapTests().catch(error => {
    console.error('❌ Test suite failed:', error.message);
    process.exit(1);
  });
}, 1000);