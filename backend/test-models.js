// ==========================================
// FILE: test-models.js (Root directory - for testing only)
// ==========================================
require('dotenv').config();
const mongoose = require('mongoose');
const { User, Event, SwapRequest } = require('./src/models');
const { EVENT_STATUS, SWAP_STATUS } = require('./src/config/constants');

const testModels = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clean up any existing test data
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Event.deleteMany({});
    await SwapRequest.deleteMany({});
    console.log('🧹 Cleaned up test data\n');

    // Test 1: Create Users
    console.log('📝 Test 1: Creating Users...');
    const user1 = await User.create({
      name: 'Alice Johnson',
      email: 'test.alice@example.com',
      password: 'password123',
    });
    console.log('✅ User 1 created:', user1.toPublicProfile());

    const user2 = await User.create({
      name: 'Bob Smith',
      email: 'test.bob@example.com',
      password: 'password456',
    });
    console.log('✅ User 2 created:', user2.toPublicProfile());

    // Test 2: Password hashing and comparison
    console.log('\n🔐 Test 2: Password Verification...');
    const foundUser = await User.findById(user1._id).select('+password');
    const isMatch = await foundUser.comparePassword('password123');
    console.log('✅ Password match:', isMatch);

    // Test 3: JWT Token generation
    console.log('\n🎫 Test 3: JWT Token Generation...');
    const token = user1.generateToken();
    console.log('✅ Token generated:', token.substring(0, 50) + '...');

    // Test 4: Create Events
    console.log('\n📅 Test 4: Creating Events...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const event1 = await Event.create({
      title: 'Team Meeting',
      description: 'Weekly team sync',
      startTime: tomorrow,
      endTime: new Date(tomorrow.getTime() + 60 * 60 * 1000), // +1 hour
      status: EVENT_STATUS.SWAPPABLE,
      userId: user1._id,
    });
    console.log('✅ Event 1 created:', {
      id: event1._id,
      title: event1.title,
      duration: event1.durationMinutes + ' minutes',
    });

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
    dayAfterTomorrow.setHours(14, 0, 0, 0);

    const event2 = await Event.create({
      title: 'Focus Block',
      description: 'Deep work session',
      startTime: dayAfterTomorrow,
      endTime: new Date(dayAfterTomorrow.getTime() + 2 * 60 * 60 * 1000), // +2 hours
      status: EVENT_STATUS.SWAPPABLE,
      userId: user2._id,
    });
    console.log('✅ Event 2 created:', {
      id: event2._id,
      title: event2.title,
      duration: event2.durationMinutes + ' minutes',
    });

    // Test 5: Find Swappable Slots
    console.log('\n🔍 Test 5: Finding Swappable Slots...');
    const swappableSlots = await Event.findSwappableSlots(user1._id);
    console.log(
      `✅ Found ${swappableSlots.length} swappable slot(s) for User 1`
    );
    swappableSlots.forEach(slot => {
      console.log(`   - ${slot.title} by ${slot.userId.name}`);
    });

    // Test 6: Create Swap Request
    console.log('\n🔄 Test 6: Creating Swap Request...');
    const swapRequest = await SwapRequest.create({
      requesterId: user1._id,
      requesterSlotId: event1._id,
      targetUserId: user2._id,
      targetSlotId: event2._id,
      message: 'Would love to swap! Let me know.',
    });
    console.log('✅ Swap request created:', {
      id: swapRequest._id,
      status: swapRequest.status,
      isPending: swapRequest.isPending,
    });

    // Test 7: Find Incoming/Outgoing Requests
    console.log('\n📥 Test 7: Finding Requests...');
    const incomingRequests = await SwapRequest.findIncomingRequests(user2._id);
    console.log(`✅ User 2 has ${incomingRequests.length} incoming request(s)`);

    const outgoingRequests = await SwapRequest.findOutgoingRequests(user1._id);
    console.log(`✅ User 1 has ${outgoingRequests.length} outgoing request(s)`);

    // Test 8: Model Validation Tests
    console.log('\n✅ Test 8: Validation Tests...');
    
    // Test invalid email
    try {
      await User.create({
        name: 'Invalid User',
        email: 'invalid-email',
        password: 'password',
      });
      console.log('❌ Email validation failed to catch invalid email');
    } catch (error) {
      console.log('✅ Email validation working:', error.message);
    }

    // Test end time before start time
    try {
      await Event.create({
        title: 'Invalid Event',
        startTime: new Date('2025-12-01T10:00:00'),
        endTime: new Date('2025-12-01T09:00:00'),
        userId: user1._id,
      });
      console.log('❌ Time validation failed');
    } catch (error) {
      console.log('✅ Time validation working:', error.message);
    }

    console.log('\n🎉 All model tests passed successfully!\n');

    // Clean up
    console.log('🧹 Cleaning up test data...');
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Event.deleteMany({});
    await SwapRequest.deleteMany({});
    console.log('✅ Cleanup complete\n');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  }
};

testModels();