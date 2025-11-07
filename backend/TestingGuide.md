# Testing Guide for SlotSwapper Backend

## Setup

### 1. Install Dependencies
Already installed if you followed setup, but just in case:
```bash
npm install --save-dev jest supertest @types/jest
```

### 2. Create Test Database
Make sure you have a separate test database to avoid affecting your development data.

**For Local MongoDB:**
```env
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/slotswapper_test
```

**For MongoDB Atlas:**
- Create a separate cluster or database named `slotswapper_test`
- Update `.env` with the test connection string

### 3. Update jest.config.js
Replace your existing `jest.config.js` with the updated version from the artifacts.

### 4. Create Test Files
Create these files in the `tests/` directory:
- `tests/setup.js` - Test configuration
- `tests/health.test.js` - Health check tests
- `tests/auth.test.js` - Authentication tests (main test suite)

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run with Coverage Report
```bash
npm test -- --coverage
```

### Run Specific Test File
```bash
npm test tests/auth.test.js
```

### Run Specific Test Suite
```bash
npm test -- --testNamePattern="Auth API - Login"
```

## Test Structure

### Test Organization
Our tests are organized into describe blocks:

```
Auth API
├── Signup
│   ├── Valid registration
│   ├── Duplicate email
│   ├── Invalid email
│   └── Password validation
├── Login
│   ├── Valid credentials
│   ├── Wrong password
│   └── Non-existent user
├── Get Current User
│   ├── With valid token
│   └── Without token
├── Update Profile
│   └── Name update validation
└── Change Password
    ├── Successful change
    └── Wrong current password
```

## Test Coverage

The test suite covers:

✅ **User Registration (Signup)**
- Valid user creation
- Duplicate email prevention
- Email format validation
- Password strength requirements
- Name length validation
- Missing required fields
- Password hashing verification

✅ **User Login**
- Successful login with valid credentials
- Rejection of wrong password
- Rejection of non-existent email
- Validation of required fields
- Email format validation

✅ **Protected Routes**
- Access with valid JWT token
- Rejection without token
- Rejection with invalid token
- Malformed authorization headers

✅ **Profile Management**
- Update user name
- Validation of input data
- Authentication requirement

✅ **Password Management**
- Change password with valid current password
- Rejection of wrong current password
- New password validation
- Login with new password verification

✅ **JWT Token Validation**
- Token generation on signup
- Token generation on login
- Token format validation
- Token functionality verification

## Understanding Test Output

### Successful Test Run
```
 PASS  tests/health.test.js
 PASS  tests/auth.test.js
  Auth API - Signup
    ✓ should register a new user with valid data (150ms)
    ✓ should reject signup with duplicate email (80ms)
    ✓ should reject signup with invalid email (45ms)
    ...

Test Suites: 2 passed, 2 total
Tests:       35 passed, 35 total
Time:        5.234s
```

### Failed Test Example
```
 FAIL  tests/auth.test.js
  Auth API - Login
    ✕ should login with valid credentials (95ms)

  ● Auth API - Login › should login with valid credentials

    expect(received).toBe(expected)

    Expected: 200
    Received: 401
```

## Coverage Report

After running `npm test -- --coverage`, you'll see:

```
----------------------|---------|----------|---------|---------|
File                  | % Stmts | % Branch | % Funcs | % Lines |
----------------------|---------|----------|---------|---------|
All files            |   92.45 |    88.23 |   95.12 |   92.89 |
 controllers         |   95.23 |    90.00 |  100.00 |   95.23 |
  auth.controller.js |   95.23 |    90.00 |  100.00 |   95.23 |
 middleware          |   88.46 |    83.33 |   87.50 |   88.46 |
  auth.middleware.js |   91.67 |    85.71 |  100.00 |   91.67 |
 models              |   94.12 |    90.00 |   95.00 |   94.12 |
  User.model.js      |   96.67 |    92.31 |  100.00 |   96.67 |
----------------------|---------|----------|---------|---------|
```

## Common Test Failures & Solutions

### 1. MongoDB Connection Issues
**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
- Make sure MongoDB is running
- Check your `MONGODB_URI_TEST` in `.env`
- For Atlas: verify IP whitelist

### 2. Port Already in Use
**Error:** `EADDRINUSE: address already in use`

**Solution:**
- Stop your dev server (`npm run dev`)
- Tests should run on their own

### 3. Token Validation Fails
**Error:** `JWT malformed` or `invalid signature`

**Solution:**
- Check `JWT_SECRET` in `.env`
- Ensure it's the same in test and development

### 4. Timeout Errors
**Error:** `Timeout - Async callback was not invoked`

**Solution:**
- Already handled in `tests/setup.js` with `jest.setTimeout(10000)`
- Increase timeout if needed for slow connections

## Best Practices

### ✅ Do's
- Run tests before committing code
- Keep tests isolated (clean database after each test)
- Test both success and failure cases
- Use descriptive test names
- Mock external services if needed

### ❌ Don'ts
- Don't use production database for tests
- Don't skip tests to make CI pass
- Don't test implementation details
- Don't create interdependent tests
- Don't commit `.env` files

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
```

## Writing New Tests

### Template for New Test File
```javascript
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { YourModel } = require('../src/models');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST);
});

afterEach(async () => {
  await YourModel.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Your Feature', () => {
  it('should do something', async () => {
    const response = await request(app)
      .get('/api/your-endpoint')
      .expect(200);

    expect(response.body.success).toBe(true);
  });
});
```

## Debugging Tests

### Run Single Test with Verbose Output
```bash
npm test -- --verbose tests/auth.test.js
```

### Use Console Logs (Temporarily)
```javascript
it('should do something', async () => {
  const response = await request(app).get('/api/test');
  console.log('Response:', response.body); // Debug log
  expect(response.body.success).toBe(true);
});
```

### Use Node Debugger
```bash
node --inspect-brk node_modules/.bin/jest tests/auth.test.js
```

Then open Chrome and go to `chrome://inspect`

---

## Quick Start Commands

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Coverage report
npm test -- --coverage

# Run specific test file
npm test tests/auth.test.js

# Run tests matching pattern
npm test -- --testNamePattern="Login"
```

Happy Testing! 🧪✨