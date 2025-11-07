require('dotenv').config();

// Set test environment
process.env.NODE_ENV = 'test';

// Ensure JWT_SECRET is set for tests
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_12345';
}

// Set test database if not already set
if (!process.env.MONGODB_URI_TEST) {
  process.env.MONGODB_URI_TEST = process.env.MONGODB_URI;
}

// Set longer timeout for database operations
jest.setTimeout(10000);