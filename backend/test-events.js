// ==========================================
// FILE: test-events.js (Root directory - manual testing)
// ==========================================

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';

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

const runEventTests = async () => {
  console.log('🚀 Starting Event Management Tests\n');
  console.log('=' .repeat(50));

  // Test 1: Login first
  console.log('\n📝 Test 1: User Login');
  const loginResult = await apiCall('POST', '/auth/login', {
    email: 'alice@example.com',
    password: 'password123',
  });

  if (loginResult.success) {
    authToken = loginResult.data.data.token;
    console.log('✅ Login successful');
  } else {
    // Create user if doesn't exist
    console.log('   Creating new user...');
    const signupResult = await apiCall('POST', '/auth/signup', {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'password123',
    });
    if (signupResult.success) {
      authToken = signupResult.data.data.token;
      console.log('✅ User created and logged in');
    }
  }

  // Test 2: Create Event
  console.log('\n📝 Test 2: Create Event');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const createResult = await apiCall(
    'POST',
    '/events',
    {
      title: 'Team Meeting',
      description: 'Weekly sync meeting',
      startTime: tomorrow.toISOString(),
      endTime: new Date(tomorrow.getTime() + 60 * 60 * 1000).toISOString(),
    },
    authToken
  );

  let eventId = '';
  if (createResult.success) {
    console.log('✅ Event created successfully');
    eventId = createResult.data.data.event._id;
    console.log('   Event ID:', eventId);
    console.log('   Title:', createResult.data.data.event.title);
    console.log('   Status:', createResult.data.data.event.status);
  } else {
    console.log('❌ Event creation failed:', createResult.error);
  }

  // Test 3: Get All Events
  console.log('\n📝 Test 3: Get All My Events');
  const getAllResult = await apiCall('GET', '/events', null, authToken);

  if (getAllResult.success) {
    console.log('✅ Retrieved events successfully');
    console.log('   Total events:', getAllResult.data.count);
    getAllResult.data.data.events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title} (${event.status})`);
    });
  } else {
    console.log('❌ Failed to get events:', getAllResult.error);
  }

  // Test 4: Get Single Event
  console.log('\n📝 Test 4: Get Single Event by ID');
  const getSingleResult = await apiCall(
    'GET',
    `/events/${eventId}`,
    null,
    authToken
  );

  if (getSingleResult.success) {
    console.log('✅ Retrieved event successfully');
    console.log('   Title:', getSingleResult.data.data.event.title);
    console.log('   Description:', getSingleResult.data.data.event.description);
  } else {
    console.log('❌ Failed to get event:', getSingleResult.error);
  }

  // Test 5: Update Event
  console.log('\n📝 Test 5: Update Event');
  const updateResult = await apiCall(
    'PUT',
    `/events/${eventId}`,
    {
      title: 'Updated Team Meeting',
      description: 'Updated description',
    },
    authToken
  );

  if (updateResult.success) {
    console.log('✅ Event updated successfully');
    console.log('   New title:', updateResult.data.data.event.title);
  } else {
    console.log('❌ Failed to update event:', updateResult.error);
  }

  // Test 6: Mark Event as Swappable
  console.log('\n📝 Test 6: Mark Event as SWAPPABLE');
  const statusResult = await apiCall(
    'PATCH',
    `/events/${eventId}/status`,
    { status: 'SWAPPABLE' },
    authToken
  );

  if (statusResult.success) {
    console.log('✅ Event status updated');
    console.log('   New status:', statusResult.data.data.event.status);
  } else {
    console.log('❌ Failed to update status:', statusResult.error);
  }

  // Test 7: Get Swappable Events
  console.log('\n📝 Test 7: Get My Swappable Events');
  const swappableResult = await apiCall(
    'GET',
    '/events/swappable/mine',
    null,
    authToken
  );

  if (swappableResult.success) {
    console.log('✅ Retrieved swappable events');
    console.log('   Swappable count:', swappableResult.data.count);
    swappableResult.data.data.events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.title}`);
    });
  } else {
    console.log('❌ Failed to get swappable events:', swappableResult.error);
  }

  // Test 8: Create Another Event
  console.log('\n📝 Test 8: Create Second Event');
  const dayAfterTomorrow = new Date(tomorrow);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
  dayAfterTomorrow.setHours(14, 0, 0, 0);

  const create2Result = await apiCall(
    'POST',
    '/events',
    {
      title: 'Focus Block',
      description: 'Deep work time',
      startTime: dayAfterTomorrow.toISOString(),
      endTime: new Date(dayAfterTomorrow.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    },
    authToken
  );

  if (create2Result.success) {
    console.log('✅ Second event created');
    console.log('   Title:', create2Result.data.data.event.title);
  } else {
    console.log('❌ Failed to create second event:', create2Result.error);
  }

  // Test 9: Validation - Past Event
  console.log('\n📝 Test 9: Validation Test - Past Event');
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const pastEventResult = await apiCall(
    'POST',
    '/events',
    {
      title: 'Past Event',
      startTime: yesterday.toISOString(),
      endTime: new Date(yesterday.getTime() + 60 * 60 * 1000).toISOString(),
    },
    authToken
  );

  if (!pastEventResult.success) {
    console.log('✅ Correctly rejected past event');
    console.log('   Error:', pastEventResult.error.error);
  } else {
    console.log('❌ Should have rejected past event');
  }

  // Test 10: Delete Event
  console.log('\n📝 Test 10: Delete Event');
  const deleteResult = await apiCall(
    'DELETE',
    `/events/${eventId}`,
    null,
    authToken
  );

  if (deleteResult.success) {
    console.log('✅ Event deleted successfully');
  } else {
    console.log('❌ Failed to delete event:', deleteResult.error);
  }

  // Final count
  console.log('\n📝 Final: Get All Events After Deletion');
  const finalResult = await apiCall('GET', '/events', null, authToken);

  if (finalResult.success) {
    console.log('✅ Final event count:', finalResult.data.count);
  }

  console.log('\n' + '='.repeat(50));
  console.log('🎉 Event Management Tests Completed!\n');
};

// Run tests
console.log('⚠️  Make sure your server is running on http://localhost:5000');
console.log('   Run: npm run dev\n');

setTimeout(() => {
  runEventTests().catch(error => {
    console.error('❌ Test suite failed:', error.message);
    process.exit(1);
  });
}, 1000);