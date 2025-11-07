// ==========================================
// FILE: tests/auth.test.js
// ==========================================
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { User } = require('../src/models');

// Test database connection
beforeAll(async () => {
  const testDbUri =
    process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/slotswapper_test';
  await mongoose.connect(testDbUri);
  
  // Clear database once at start
  await User.deleteMany({});
});

// Clean up after each test
afterEach(async () => {
  // Clean up to prevent interference between tests
  await User.deleteMany({});
});

// Close database connection after all tests
afterAll(async () => {
  await User.deleteMany({});
  await mongoose.connection.close();
});

describe('Auth API - Signup', () => {
  it('should register a new user with valid data', async () => {
    const validUser = {
      name: 'Test User',
      email: `test-${Date.now()}-${Math.random()}@example.com`,
      password: 'password123',
    };

    const response = await request(app)
      .post('/api/auth/signup')
      .send(validUser)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('User registered successfully');
    expect(response.body.data.user).toHaveProperty('id');
    expect(response.body.data.user.name).toBe(validUser.name);
    expect(response.body.data.user.email).toBe(validUser.email);
    expect(response.body.data.user).not.toHaveProperty('password');
    expect(response.body.data).toHaveProperty('token');
  });

  it('should reject signup with duplicate email', async () => {
    const validUser = {
      name: 'Test User',
      email: `duplicate-${Date.now()}-${Math.random()}@example.com`,
      password: 'password123',
    };
    
    // Create first user
    await request(app).post('/api/auth/signup').send(validUser);

    // Try to create duplicate
    const response = await request(app)
      .post('/api/auth/signup')
      .send(validUser)
      .expect(409);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('User with this email already exists');
  });

  it('should reject signup with invalid email', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: 'invalid-email',
        password: 'password123',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Validation failed');
    expect(response.body.details).toBeDefined();
  });

  it('should reject signup with short password', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: `test-${Date.now()}-${Math.random()}@example.com`,
        password: '12345',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Validation failed');
  });

  it('should reject signup with password without number', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: `test-${Date.now()}-${Math.random()}@example.com`,
        password: 'password',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.details.some(d => d.message.includes('number'))).toBe(
      true
    );
  });

  it('should reject signup with short name', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'A',
        email: `test-${Date.now()}-${Math.random()}@example.com`,
        password: 'password123',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it('should reject signup with missing fields', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Validation failed');
  });

  it('should hash password before saving', async () => {
    const validUser = {
      name: 'Test User',
      email: `hash-test-${Date.now()}-${Math.random()}@example.com`,
      password: 'password123',
    };
    
    await request(app).post('/api/auth/signup').send(validUser);

    const user = await User.findOne({ email: validUser.email }).select(
      '+password'
    );
    expect(user.password).not.toBe(validUser.password);
    expect(user.password).toMatch(/^\$2[aby]\$/); // bcrypt hash pattern
  });
});

describe('Auth API - Login', () => {
  it('should login with valid credentials', async () => {
    const validUser = {
      name: 'Test User',
      email: `login-test-${Date.now()}-${Math.random()}@example.com`,
      password: 'password123',
    };
    
    // Create user first
    await request(app).post('/api/auth/signup').send(validUser);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: validUser.password,
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Login successful');
    expect(response.body.data.user.email).toBe(validUser.email);
    expect(response.body.data).toHaveProperty('token');
  });

  it('should reject login with wrong password', async () => {
    const validUser = {
      name: 'Test User',
      email: `wrong-pass-${Date.now()}-${Math.random()}@example.com`,
      password: 'password123',
    };
    
    await request(app).post('/api/auth/signup').send(validUser);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: 'wrongpassword',
      })
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Invalid email or password');
  });

  it('should reject login with non-existent email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: `nonexistent-${Date.now()}@example.com`,
        password: 'password123',
      })
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Invalid email or password');
  });

  it('should reject login with missing email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        password: 'password123',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Validation failed');
  });

  it('should reject login with missing password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: `test-${Date.now()}@example.com`,
      })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it('should reject login with invalid email format', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'invalid-email',
        password: 'password123',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
  });
});

describe('Auth API - Get Current User', () => {
  let token;
  let userId;
  let userEmail;

  beforeEach(async () => {
    // Create a unique user for each test
    userEmail = `current-user-${Date.now()}-${Math.random()}@example.com`;
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Test User',
      email: userEmail,
      password: 'password123',
    });
    token = signupResponse.body.data.token;
    userId = signupResponse.body.data.user.id;
  });

  it('should get current user with valid token', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.user.id).toBe(userId);
    expect(response.body.data.user.email).toBe(userEmail);
  });

  it('should reject request without token', async () => {
    const response = await request(app).get('/api/auth/me').expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('not logged in');
  });

  it('should reject request with invalid token', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here')
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('Invalid or expired token');
  });

  it('should reject request with malformed authorization header', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'InvalidFormat')
      .expect(401);

    expect(response.body.success).toBe(false);
  });
});

describe('Auth API - Update Profile', () => {
  let token;
  let userEmail;

  beforeEach(async () => {
    // Create a unique user for each test
    userEmail = `profile-${Date.now()}-${Math.random()}@example.com`;
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Test User',
      email: userEmail,
      password: 'password123',
    });
    token = signupResponse.body.data.token;
  });

  it('should update user name', async () => {
    const response = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Profile updated successfully');
    expect(response.body.data.user.name).toBe('Updated Name');
  });

  it('should reject update with invalid name length', async () => {
    const response = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'A' })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it('should reject update without authentication', async () => {
    const response = await request(app)
      .put('/api/auth/profile')
      .send({ name: 'Updated Name' })
      .expect(401);

    expect(response.body.success).toBe(false);
  });
});

describe('Auth API - Change Password', () => {
  let token;
  let userEmail;

  beforeEach(async () => {
    // Create a unique user for each test
    userEmail = `password-${Date.now()}-${Math.random()}@example.com`;
    const signupResponse = await request(app).post('/api/auth/signup').send({
      name: 'Test User',
      email: userEmail,
      password: 'password123',
    });
    token = signupResponse.body.data.token;
  });

  it('should change password with valid credentials', async () => {
    const response = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'password123',
        newPassword: 'newpassword456',
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Password changed successfully');
    expect(response.body.data).toHaveProperty('token');

    // Verify login with new password works
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: userEmail,
        password: 'newpassword456',
      })
      .expect(200);

    expect(loginResponse.body.success).toBe(true);
  });

  it('should reject password change with wrong current password', async () => {
    const response = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword456',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBe('Current password is incorrect');
  });

  it('should reject password change with invalid new password', async () => {
    const response = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'password123',
        newPassword: '12345',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  it('should reject password change without authentication', async () => {
    const response = await request(app)
      .put('/api/auth/change-password')
      .send({
        currentPassword: 'password123',
        newPassword: 'newpassword456',
      })
      .expect(401);

    expect(response.body.success).toBe(false);
  });
});

describe('Auth API - Token Validation', () => {
  it('should generate valid JWT token on signup', async () => {
    const uniqueEmail = `token-signup-${Date.now()}-${Math.random()}@example.com`;
    const response = await request(app).post('/api/auth/signup').send({
      name: 'Test User',
      email: uniqueEmail,
      password: 'password123',
    });

    const token = response.body.data.token;
    expect(token).toBeDefined();
    expect(token.split('.')).toHaveLength(3); // JWT has 3 parts

    // Verify token works
    const meResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(meResponse.body.success).toBe(true);
  });

  it('should generate valid JWT token on login', async () => {
    const uniqueEmail = `token-login-${Date.now()}-${Math.random()}@example.com`;
    
    await request(app).post('/api/auth/signup').send({
      name: 'Test User',
      email: uniqueEmail,
      password: 'password123',
    });

    const loginResponse = await request(app).post('/api/auth/login').send({
      email: uniqueEmail,
      password: 'password123',
    });

    const token = loginResponse.body.data.token;
    expect(token).toBeDefined();

    // Verify token works
    const meResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(meResponse.body.success).toBe(true);
  });
});