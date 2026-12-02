import http from 'http';
import { app, server } from './server.js';

async function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting API Verification Test Suite ---');
  let failures = 0;

  try {
    // 1. Health check
    const health = await request({ host: '127.0.0.1', port: 5000, path: '/api/health', method: 'GET' });
    console.log('1. Health Check:', health.status === 200 ? 'PASS' : 'FAIL', health.data.status);
    if (health.status !== 200) failures++;

    // 2. Pizzas list
    const pizzas = await request({ host: '127.0.0.1', port: 5000, path: '/api/pizzas', method: 'GET' });
    console.log('2. Pizzas List:', pizzas.status === 200 && pizzas.data.count >= 5 ? 'PASS' : 'FAIL', `(${pizzas.data.count} pizzas)`);
    if (pizzas.status !== 200) failures++;

    // 3. Inventory list
    const inventory = await request({ host: '127.0.0.1', port: 5000, path: '/api/inventory', method: 'GET' });
    const has5Bases = inventory.data.grouped.bases.length >= 5;
    const has5Sauces = inventory.data.grouped.sauces.length >= 5;
    console.log('3. Inventory List:', inventory.status === 200 && has5Bases && has5Sauces ? 'PASS' : 'FAIL', 
      `(${inventory.data.grouped.bases.length} bases, ${inventory.data.grouped.sauces.length} sauces, ${inventory.data.grouped.cheeses.length} cheeses, ${inventory.data.grouped.veggies.length} veggies)`);
    if (!has5Bases || !has5Sauces) failures++;

    // 4. Admin Login
    const adminLogin = await request(
      { host: '127.0.0.1', port: 5000, path: '/api/admin/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: 'admin@slicehaven.com', password: 'admin123' }
    );
    console.log('4. Admin Login:', adminLogin.status === 200 && adminLogin.data.token ? 'PASS' : 'FAIL', adminLogin.data.message);
    if (adminLogin.status !== 200) failures++;
    const adminToken = adminLogin.data.token;

    // 5. User Login
    const userLogin = await request(
      { host: '127.0.0.1', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: 'user@slicehaven.com', password: 'user123' }
    );
    console.log('5. User Login:', userLogin.status === 200 && userLogin.data.token ? 'PASS' : 'FAIL', userLogin.data.message);
    if (userLogin.status !== 200) failures++;
    const userToken = userLogin.data.token;

    // 6. User Registration & Email Verification flow
    const testEmail = `test_${Date.now()}@testpizza.com`;
    const regRes = await request(
      { host: '127.0.0.1', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Alice Walker', email: testEmail, password: 'password123', address: '221B Baker St', phone: '9876543210' }
    );
    console.log('6. User Registration:', regRes.status === 201 ? 'PASS' : 'FAIL', regRes.data.message);
    if (regRes.status !== 201) failures++;

    // Verify Email
    const verifyToken = regRes.data.verificationToken;
    const verifyRes = await request(
      { host: '127.0.0.1', port: 5000, path: `/api/auth/verify-email?token=${verifyToken}`, method: 'GET' }
    );
    console.log('7. Email Verification:', verifyRes.status === 200 ? 'PASS' : 'FAIL', verifyRes.data.message);
    if (verifyRes.status !== 200) failures++;

    // 8. Forgot Password Flow
    const forgotRes = await request(
      { host: '127.0.0.1', port: 5000, path: '/api/auth/forgot-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: testEmail }
    );
    console.log('8. Forgot Password:', forgotRes.status === 200 && forgotRes.data.resetToken ? 'PASS' : 'FAIL');
    if (forgotRes.status !== 200) failures++;

    const resetToken = forgotRes.data.resetToken;
    const resetRes = await request(
      { host: '127.0.0.1', port: 5000, path: '/api/auth/reset-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { token: resetToken, newPassword: 'newsecurepass123' }
    );
    console.log('9. Reset Password:', resetRes.status === 200 ? 'PASS' : 'FAIL', resetRes.data.message);
    if (resetRes.status !== 200) failures++;

    // 10. Razorpay Create Order & Payment Verification with Inventory Decrement
    const initialBase = inventory.data.grouped.bases[0];
    const initialStock = initialBase.stock;

    const createOrderRes = await request(
      {
        host: '127.0.0.1',
        port: 5000,
        path: '/api/orders/razorpay/create-order',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` }
      },
      {
        items: [
          {
            name: 'Artisan Custom Pie',
            isCustom: true,
            base: initialBase.name,
            sauce: inventory.data.grouped.sauces[0].name,
            cheese: inventory.data.grouped.cheeses[0].name,
            veggies: [inventory.data.grouped.veggies[0].name],
            quantity: 1,
            price: 450
          }
        ],
        totalAmount: 450,
        deliveryAddress: '100 Gourmet Way, Suite 4B',
        phone: '9876543210'
      }
    );
    console.log('10. Razorpay Create Order:', createOrderRes.status === 200 && createOrderRes.data.razorpayOrder ? 'PASS' : 'FAIL');
    if (createOrderRes.status !== 200) failures++;

    // Verify Payment (Test mode success)
    const verifyPayRes = await request(
      {
        host: '127.0.0.1',
        port: 5000,
        path: '/api/orders/razorpay/verify-payment',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${userToken}` }
      },
      {
        razorpay_order_id: createOrderRes.data.razorpayOrder.id,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: 'test_signature_mock',
        items: [
          {
            name: 'Artisan Custom Pie',
            isCustom: true,
            base: initialBase.name,
            sauce: inventory.data.grouped.sauces[0].name,
            cheese: inventory.data.grouped.cheeses[0].name,
            veggies: [inventory.data.grouped.veggies[0].name],
            quantity: 1,
            price: 450
          }
        ],
        totalAmount: 450,
        deliveryAddress: '100 Gourmet Way, Suite 4B',
        phone: '9876543210'
      }
    );
    console.log('11. Razorpay Verify Payment & Order Confirmation:', verifyPayRes.status === 201 ? 'PASS' : 'FAIL', `Order #${verifyPayRes.data.order?.orderNumber}`);
    if (verifyPayRes.status !== 201) failures++;

    const placedOrder = verifyPayRes.data.order;

    // Check inventory stock decremented
    const refreshedInventory = await request({ host: '127.0.0.1', port: 5000, path: '/api/inventory', method: 'GET' });
    const refreshedBase = refreshedInventory.data.grouped.bases.find(b => b.name === initialBase.name);
    console.log('12. Auto Inventory Decrement:', refreshedBase.stock === initialStock - 1 ? 'PASS' : 'FAIL', 
      `(Before: ${initialStock}, After: ${refreshedBase.stock})`);
    if (refreshedBase.stock !== initialStock - 1) failures++;

    // 13. Admin Order Status Update (Order Received -> In Kitchen)
    const statusUpdateRes = await request(
      {
        host: '127.0.0.1',
        port: 5000,
        path: `/api/admin/orders/${placedOrder._id || placedOrder.id}/status`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
      },
      { status: 'In Kitchen', note: 'Chef has rolled the dough and started baking' }
    );
    console.log('13. Admin Status Update:', statusUpdateRes.status === 200 && statusUpdateRes.data.order.orderStatus === 'In Kitchen' ? 'PASS' : 'FAIL');
    if (statusUpdateRes.status !== 200) failures++;

    // 14. Admin Manual Inventory Update
    const manualUpdate = await request(
      {
        host: '127.0.0.1',
        port: 5000,
        path: `/api/inventory/${initialBase._id || initialBase.id}`,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
      },
      { stock: 55, threshold: 22 }
    );
    console.log('14. Admin Manual Stock Update:', manualUpdate.status === 200 && manualUpdate.data.item.stock === 55 ? 'PASS' : 'FAIL');
    if (manualUpdate.status !== 200) failures++;

    // 15. Admin Inventory Threshold Audit Trigger
    const auditRes = await request(
      {
        host: '127.0.0.1',
        port: 5000,
        path: '/api/inventory/audit',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }
      }
    );
    console.log('15. Admin Stock Audit & Alert Trigger:', auditRes.status === 200 ? 'PASS' : 'FAIL', auditRes.data.message);
    if (auditRes.status !== 200) failures++;

    console.log(`\n--- Test Suite Completed: ${failures === 0 ? 'ALL TESTS PASSED ✅' : `${failures} FAILURES ❌`} ---`);
  } catch (err) {
    console.error('Test execution error:', err);
    failures++;
  } finally {
    setTimeout(() => {
      process.exit(failures === 0 ? 0 : 1);
    }, 1000);
  }
}

// Function to poll until server is listening
function waitForServer(callback) {
  if (server.listening) {
    callback();
  } else {
    server.once('listening', callback);
  }
}

waitForServer(runTests);
