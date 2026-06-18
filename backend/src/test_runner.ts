import { app } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { UserModel } from './modules/users/user.model.js';
import { InvoiceModel } from './modules/invoices/invoice.model.js';
import { ContactMessageModel } from './modules/contact/contact.model.js';
import mongoose from 'mongoose';
import crypto from 'crypto';

const PORT = 5002;
const BASE_URL = `http://localhost:${PORT}`;

// Test configuration
const TEST_EMAIL = 'testrunner@example.com';
const TEST_PASSWORD_OLD = 'TestPass123';
const TEST_PASSWORD_NEW = 'NewTestPass456';
const TEST_FULLNAME = 'Test Runner';

let server: any;
let accessToken = '';
let refreshTokenCookie = '';
let userId = '';
let invoiceId = '';

async function runTests() {
  console.log('🚀 Starting Invoizory Integration Tests...\n');

  try {
    // 1. Database Connection
    await connectDB();

    // 2. Clear previous test data
    console.log('🧼 Cleaning up old test data...');
    await UserModel.deleteMany({ email: TEST_EMAIL });
    await InvoiceModel.deleteMany({ clientName: { $in: ['Test Client', 'Updated Test Client'] } });
    await ContactMessageModel.deleteMany({ email: TEST_EMAIL });
    console.log('✅ Cleanup complete.\n');

    // 3. Start Server programmatically on port 5002
    server = app.listen(PORT, () => {
      console.log(`📡 Test Express server listening on ${BASE_URL}\n`);
    });

    // --- Scenario 1: System Endpoints ---
    await testEndpoint('GET', '/health', null, 200, 'Health check succeeds', (data) => {
      if (data.data.status !== 'OK') throw new Error('Health check status is not OK');
    });

    await testEndpoint('GET', '/ready', null, 200, 'Ready check succeeds', (data) => {
      if (data.data.status !== 'READY') throw new Error('Ready check status is not READY');
    });

    // --- Scenario 2: Register User ---
    const registerPayload = {
      fullName: TEST_FULLNAME,
      email: TEST_EMAIL,
      password: TEST_PASSWORD_OLD,
      confirmPassword: TEST_PASSWORD_OLD
    };
    await testEndpoint('POST', '/api/v1/auth/register', registerPayload, 201, 'User registration succeeds', async (data) => {
      if (!data.data.message || !data.data.message.includes('Account created')) {
        throw new Error('Registration response does not contain expected success message');
      }
      // Check database
      const userInDb = await UserModel.findOne({ email: TEST_EMAIL });
      if (!userInDb) throw new Error('User not saved in the database');
      if (userInDb.isEmailVerified !== false) throw new Error('isEmailVerified should be false by default');
      if (!userInDb.emailVerifyToken) throw new Error('emailVerifyToken should be generated');
      userId = userInDb._id.toString();
      console.log(`   └─ DB Verify: User found in DB with ID: ${userId} & verify token: ${userInDb.emailVerifyToken}`);
    });

    // --- Scenario 3: Verify Email ---
    const rawVerifyToken = 'my-known-test-verification-token';
    const verifyTokenHash = crypto.createHash('sha256').update(rawVerifyToken).digest('hex');
    await UserModel.updateOne({ email: TEST_EMAIL }, { emailVerifyToken: verifyTokenHash });
    console.log('   └─ DB Verify: Set known emailVerifyToken hash in MongoDB');

    await testEndpoint('GET', `/api/v1/auth/verify-email?token=${rawVerifyToken}`, null, 200, 'Email verification succeeds', async (data) => {
      // Check database
      const userInDb = await UserModel.findOne({ email: TEST_EMAIL });
      if (!userInDb || userInDb.isEmailVerified !== true) {
        throw new Error('Database isEmailVerified was not updated to true');
      }
      if (userInDb.emailVerifyToken !== null) {
        throw new Error('Database emailVerifyToken was not cleared');
      }
      console.log('   └─ DB Verify: isEmailVerified is now true in MongoDB');
    });

    // --- Scenario 4: Login ---
    const loginPayload = {
      email: TEST_EMAIL,
      password: TEST_PASSWORD_OLD
    };
    await testEndpoint('POST', '/api/v1/auth/login', loginPayload, 200, 'User login succeeds', (data, headers) => {
      if (!data.data.accessToken) throw new Error('No access token returned in response');
      accessToken = data.data.accessToken;

      const setCookie = headers.get('set-cookie');
      if (!setCookie || !setCookie.includes('refreshToken=')) {
        throw new Error('No refresh token cookie found in set-cookie header');
      }
      refreshTokenCookie = setCookie.split('refreshToken=')[1].split(';')[0];
      console.log(`   └─ Received access token and refresh token cookie.`);
    });

    // --- Scenario 5: Refresh Token ---
    const refreshHeaders = {
      'Cookie': `refreshToken=${refreshTokenCookie}`
    };
    await testEndpoint('POST', '/api/v1/auth/refresh', null, 200, 'Token refresh succeeds', (data) => {
      if (!data.data.accessToken) throw new Error('Refresh endpoint did not return a new access token');
      accessToken = data.data.accessToken; // update access token
      console.log('   └─ New access token obtained.');
    }, refreshHeaders);

    // --- Scenario 6: Get Me (Profile Info) ---
    const authHeaders = {
      'Authorization': `Bearer ${accessToken}`
    };
    await testEndpoint('GET', '/api/v1/users/me', null, 200, 'Retrieve profile info succeeds', (data) => {
      if (data.data.email !== TEST_EMAIL) throw new Error('Email in profile does not match');
    }, authHeaders);

    // --- Scenario 7: Update Profile Details ---
    const updateProfilePayload = {
      fullName: 'Updated Name',
      defaults: {
        businessName: 'My Business Corp',
        currency: 'EUR'
      }
    };
    await testEndpoint('PATCH', '/api/v1/users/me', updateProfilePayload, 200, 'Update profile succeeds', async (data) => {
      if (data.data.fullName !== 'Updated Name') throw new Error('Updated profile did not return updated name');
      
      // Check database
      const userInDb = await UserModel.findOne({ email: TEST_EMAIL });
      if (!userInDb || userInDb.fullName !== 'Updated Name' || userInDb.defaults.businessName !== 'My Business Corp') {
        throw new Error('User profile defaults were not updated in database');
      }
      console.log('   └─ DB Verify: User details and business defaults successfully updated in MongoDB');
    }, authHeaders);

    // --- Scenario 8: Change Password ---
    const changePasswordPayload = {
      currentPassword: TEST_PASSWORD_OLD,
      newPassword: TEST_PASSWORD_NEW,
      confirmPassword: TEST_PASSWORD_NEW
    };
    await testEndpoint('PATCH', '/api/v1/users/me/password', changePasswordPayload, 200, 'Change password succeeds', async () => {
      // Validate old password fails to login
      const failLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD_OLD })
      });
      if (failLoginRes.status !== 401) {
        throw new Error('Old password should have failed login but returned status: ' + failLoginRes.status);
      }

      // Login with new password to update the tokens
      const successLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD_NEW })
      });
      if (successLoginRes.status !== 200) {
        throw new Error('New password failed to log in');
      }
      const successData: any = await successLoginRes.json();
      accessToken = successData.data.accessToken;
      authHeaders.Authorization = `Bearer ${accessToken}`;

      const setCookie = successLoginRes.headers.get('set-cookie');
      if (setCookie) {
        refreshTokenCookie = setCookie.split('refreshToken=')[1].split(';')[0];
      }
      console.log('   └─ Login check: Old password rejected, new password works.');
    }, authHeaders);

    // --- Scenario 9: Forgot & Reset Password ---
    await testEndpoint('POST', '/api/v1/auth/forgot-password', { email: TEST_EMAIL }, 200, 'Request password reset succeeds', async () => {
      // Check database to extract password reset token
      const userInDb = await UserModel.findOne({ email: TEST_EMAIL });
      if (!userInDb || !userInDb.passwordResetToken) {
        throw new Error('Password reset token was not generated in the database');
      }
      console.log(`   └─ DB Verify: Reset token hash generated in DB: ${userInDb.passwordResetToken}`);
    });

    const rawResetToken = 'my-known-password-reset-token';
    const resetTokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
    await UserModel.updateOne({ email: TEST_EMAIL }, { 
      passwordResetToken: resetTokenHash,
      passwordResetExpiry: new Date(Date.now() + 60 * 60 * 1000) 
    });
    console.log('   └─ DB Verify: Overrode passwordResetToken hash in DB to test with known raw token');

    const resetPayload = {
      token: rawResetToken,
      password: TEST_PASSWORD_OLD,
      confirmPassword: TEST_PASSWORD_OLD
    };
    await testEndpoint('POST', '/api/v1/auth/reset-password', resetPayload, 200, 'Reset password succeeds', async () => {
      // Check database: reset token should be nullified
      const userInDb = await UserModel.findOne({ email: TEST_EMAIL });
      if (!userInDb || userInDb.passwordResetToken !== null) {
        throw new Error('Reset token was not cleared in the database');
      }
      console.log('   └─ DB Verify: Reset token successfully cleared in MongoDB');

      // Login with original password again to establish valid auth state
      const successLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD_OLD })
      });
      if (successLoginRes.status !== 200) {
        throw new Error('Login with reset password failed');
      }
      const successData: any = await successLoginRes.json();
      accessToken = successData.data.accessToken;
      authHeaders.Authorization = `Bearer ${accessToken}`;
      console.log('   └─ Login check: Successfully authenticated with reset password.');
    });

    // --- Scenario 10: Contact Support Form ---
    const contactPayload = {
      name: 'Test Runner',
      email: TEST_EMAIL,
      subject: 'Support Ticket',
      message: 'This is a long message to pass validation check. It is over twenty characters long.'
    };
    await testEndpoint('POST', '/api/v1/contact', contactPayload, 200, 'Submit contact support form succeeds', async () => {
      // Check database
      const msg = await ContactMessageModel.findOne({ email: TEST_EMAIL });
      if (!msg) throw new Error('Contact message not saved in database');
      console.log(`   └─ DB Verify: Support message found in DB with subject: "${msg.subject}"`);
    });

    // --- Scenario 11: Invoices CRUD & Transitions ---
    const invoicePayload = {
      clientName: 'Test Client',
      clientEmail: 'client@example.com',
      clientAddress: '123 Client Lane',
      lineItems: [
        {
          description: 'Consulting Services',
          quantity: 10,
          unitPrice: 150
        }
      ],
      taxEnabled: true,
      taxRate: 10
    };

    // 1. Create
    await testEndpoint('POST', '/api/v1/invoices', invoicePayload, 201, 'Create invoice succeeds', async (data) => {
      invoiceId = data.data._id;
      if (!invoiceId) throw new Error('Invoice ID not returned in response');
      
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb) throw new Error('Invoice not found in database');
      if (invoiceInDb.status !== 'draft') throw new Error('Invoice default status is not draft');
      if (invoiceInDb.total !== 1650) throw new Error(`Incorrect grand total calculation: ${invoiceInDb.total} (expected 1650)`);
      console.log(`   └─ DB Verify: Invoice created with default status: "draft" & calculated total: ${invoiceInDb.total}`);
    }, authHeaders);

    // 2. Read List
    await testEndpoint('GET', '/api/v1/invoices', null, 200, 'Read invoices list succeeds', (data) => {
      if (!Array.isArray(data.data) || data.data.length === 0) {
        throw new Error('Invoices list should contain at least 1 invoice');
      }
    }, authHeaders);

    // 3. Read Detail
    await testEndpoint('GET', `/api/v1/invoices/${invoiceId}`, null, 200, 'Read invoice detail succeeds', (data) => {
      if (data.data.clientName !== 'Test Client') throw new Error('Client name does not match');
    }, authHeaders);

    // 4. Change (Update)
    const updateInvoicePayload = {
      clientName: 'Updated Test Client'
    };
    await testEndpoint('PATCH', `/api/v1/invoices/${invoiceId}`, updateInvoicePayload, 200, 'Change invoice details succeeds', async (data) => {
      if (data.data.clientName !== 'Updated Test Client') throw new Error('Client name in response not updated');
      
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb || invoiceInDb.clientName !== 'Updated Test Client') {
        throw new Error('Invoice client name not updated in database');
      }
      console.log('   └─ DB Verify: Invoice details updated successfully in MongoDB');
    }, authHeaders);

    // 5. Duplicate
    let duplicateId = '';
    await testEndpoint('POST', `/api/v1/invoices/${invoiceId}/duplicate`, null, 201, 'Duplicate invoice succeeds', async (data) => {
      duplicateId = data.data._id;
      if (!duplicateId || duplicateId === invoiceId) throw new Error('Invalid duplicate invoice ID');
      
      // Check database
      const dupInDb = await InvoiceModel.findById(duplicateId);
      if (!dupInDb) throw new Error('Duplicate invoice not found in database');
      console.log(`   └─ DB Verify: Duplicate invoice found in DB with ID: ${duplicateId}`);
    }, authHeaders);

    // Clean up duplicate invoice so it doesn't conflict
    await InvoiceModel.deleteOne({ _id: duplicateId });

    // 6. Approve (Publish status)
    await testEndpoint('PATCH', `/api/v1/invoices/${invoiceId}/status`, { status: 'published' }, 200, 'Approve (Publish) invoice succeeds', async (data) => {
      if (data.data.status !== 'published') throw new Error('Invoice status not updated to published');
      
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb || invoiceInDb.status !== 'published') {
        throw new Error('Invoice status not updated to published in database');
      }
      console.log('   └─ DB Verify: Invoice status successfully updated to "published" in MongoDB');
    }, authHeaders);

    // 7. Download PDF (Health/Router check)
    console.log('⏳ Hitting download PDF endpoint (this runs Puppeteer, might take a moment)...');
    const pdfRes = await fetch(`${BASE_URL}/api/v1/invoices/${invoiceId}/download`, {
      headers: authHeaders
    });
    if (pdfRes.status !== 200) {
      throw new Error(`Download endpoint failed with status: ${pdfRes.status}`);
    }
    const pdfBuffer = await pdfRes.arrayBuffer();
    if (pdfBuffer.byteLength < 100) {
      throw new Error('Download PDF buffer size is abnormally small');
    }
    console.log('💚 [PASS] Download invoice PDF succeeds (PDF size: ' + pdfBuffer.byteLength + ' bytes)');

    // 8. Discard (Soft Delete)
    await testEndpoint('DELETE', `/api/v1/invoices/${invoiceId}`, null, 200, 'Discard (Soft delete) invoice succeeds', async () => {
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb || invoiceInDb.isDeleted !== true || !invoiceInDb.deletedAt) {
        throw new Error('Invoice isDeleted was not updated in database');
      }
      console.log('   └─ DB Verify: invoice.isDeleted set to true, deletedAt set in MongoDB');
    }, authHeaders);

    // 9. Read Trash List
    await testEndpoint('GET', '/api/v1/invoices/trash', null, 200, 'Read invoices trash list succeeds', (data) => {
      const containsTrashed = data.data.some((inv: any) => inv._id === invoiceId);
      if (!containsTrashed) throw new Error('Soft-deleted invoice not found in trash list response');
    }, authHeaders);

    // 10. Restore from trash
    await testEndpoint('POST', `/api/v1/invoices/${invoiceId}/restore`, null, 200, 'Restore invoice from trash succeeds', async () => {
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb || invoiceInDb.isDeleted !== false || invoiceInDb.deletedAt !== null) {
        throw new Error('Invoice fields were not reset on restore in database');
      }
      console.log('   └─ DB Verify: invoice.isDeleted set to false, deletedAt set to null in MongoDB');
    }, authHeaders);

    // 10.5. Soft delete again to prepare for permanent deletion
    await testEndpoint('DELETE', `/api/v1/invoices/${invoiceId}`, null, 200, 'Soft delete again to put back in trash', async () => {
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (!invoiceInDb || invoiceInDb.isDeleted !== true) {
        throw new Error('Invoice isDeleted was not updated in database');
      }
    }, authHeaders);

    // 11. Permanent Delete
    await testEndpoint('DELETE', `/api/v1/invoices/${invoiceId}/permanent`, null, 200, 'Permanent delete invoice succeeds', async () => {
      // Check database
      const invoiceInDb = await InvoiceModel.findById(invoiceId);
      if (invoiceInDb) {
        throw new Error('Invoice document was not removed from the database collection');
      }
      console.log('   └─ DB Verify: Invoice document is completely gone from MongoDB');
    }, authHeaders);

    // --- Scenario 12: Resend Verification Email (Expected failure since email is already verified) ---
    await testEndpoint('POST', '/api/v1/auth/resend-verification', null, 400, 'Resend verification returns 400 for already verified email', (data) => {
      if (data.success !== false) throw new Error('Should have returned success: false');
    }, authHeaders);

    // --- Scenario 13: Delete Account ---
    const deleteAccountPayload = {
      confirmText: 'DELETE'
    };
    await testEndpoint('DELETE', '/api/v1/users/me', deleteAccountPayload, 200, 'Delete account succeeds', async () => {
      // Check database
      const userInDb = await UserModel.findById(userId);
      if (userInDb) throw new Error('User document was not removed from database');
      console.log('   └─ DB Verify: User account completely deleted from MongoDB');
    }, authHeaders);

    console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');

  } catch (error: any) {
    console.error(`\n❌ TEST FAILURE: ${error.message}`);
    if (error.stack) console.error(error.stack);
    process.exitCode = 1;
  } finally {
    // 4. Cleanup and Shutdown
    console.log('\n🔌 Shutting down test services...');
    if (server) {
      server.close();
      console.log('📡 Express server closed.');
    }
    await disconnectDB();
    console.log('👋 Clean exit.');
  }
}

async function testEndpoint(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  body: any,
  expectedStatus: number,
  scenarioName: string,
  assertionFn?: (data: any, headers: Headers) => void | Promise<void>,
  customHeaders: Record<string, string> = {}
) {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...customHeaders
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, options);
  
  if (response.status !== expectedStatus) {
    const errorBody = await response.text();
    throw new Error(`[FAIL] ${scenarioName} | Expected status ${expectedStatus}, but got ${response.status}. Response: ${errorBody}`);
  }

  const responseData: any = await response.json().catch(() => ({}));
  
  if (assertionFn) {
    await assertionFn(responseData, response.headers);
  }

  console.log(`💚 [PASS] ${scenarioName}`);
}

runTests();
