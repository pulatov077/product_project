const http = require('http');

function request(options, body = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body: data });
                }
            });
        });
        req.on('error', reject);
        if (body) {
            req.write(typeof body === 'string' ? body : JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    console.log('--- TO\'LIQ BACKEND TEST BOSHLANDI ---');
    let passed = 0;
    let failed = 0;

    function assert(condition, name) {
        if (condition) {
            console.log(`✅ [PASS] ${name}`);
            passed++;
        } else {
            console.error(`❌ [FAIL] ${name}`);
            failed++;
        }
    }

    try {
        // 1. Status
        const st = await request({ host: 'localhost', port: 5000, path: '/api/status', method: 'GET' });
        assert(st.status === 200 && st.body.success, 'GET /api/status');

        // 2. Admin login
        const loginRes = await request(
            { host: 'localhost', port: 5000, path: '/api/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            { email: 'admin@chargestore.uz', password: 'admin123' }
        );
        assert(loginRes.status === 200 && loginRes.body.token, 'POST /api/login (Admin)');
        const adminToken = loginRes.body.token;

        // 3. Mahsulotlar ro'yxati
        const prodsRes = await request({ host: 'localhost', port: 5000, path: '/api/products', method: 'GET' });
        assert(prodsRes.status === 200 && Array.isArray(prodsRes.body.data) && prodsRes.body.data.length > 0, 'GET /api/products');
        const firstProduct = prodsRes.body.data[0];

        // 4. Mahsulot qidiruvi
        const searchRes = await request({ host: 'localhost', port: 5000, path: '/api/products?search=kabel', method: 'GET' });
        assert(searchRes.status === 200 && Array.isArray(searchRes.body.data), 'GET /api/products?search=kabel');

        // 5. Kategoriyalar
        const catRes = await request({ host: 'localhost', port: 5000, path: '/api/products/categories', method: 'GET' });
        assert(catRes.status === 200 && Array.isArray(catRes.body.data), 'GET /api/products/categories');

        // 6. Sharh va Reyting qo'shish
        if (firstProduct) {
            const reviewRes = await request(
                { host: 'localhost', port: 5000, path: `/api/products/${firstProduct._id}/reviews`, method: 'POST', headers: { 'Content-Type': 'application/json' } },
                { userName: 'Test Foydalanuvchi', rating: 5, comment: 'Ajoyib kabel, tez zaryad qilyapti!' }
            );
            assert(reviewRes.status === 201 && reviewRes.body.success, 'POST /api/products/:id/reviews');
        }

        // 7. Promokodni tekshirish
        const promoRes = await request(
            { host: 'localhost', port: 5000, path: '/api/promocodes/apply', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            { code: 'CHARGE10', totalAmount: 100000 }
        );
        assert(promoRes.status === 200 && promoRes.body.discountAmount === 10000, 'POST /api/promocodes/apply (CHARGE10)');

        // 8. Yangi foydalanuvchi ro'yxatdan o'tishi
        const testEmail = `test_${Date.now()}@example.com`;
        const regRes = await request(
            { host: 'localhost', port: 5000, path: '/api/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            { name: 'Test User', email: testEmail, password: 'password123', phone: '+998901112233' }
        );
        assert(regRes.status === 201 && regRes.body.success, 'POST /api/register');
        const vCode = regRes.body.verificationCode;

        // 9. Telefon raqamni tasdiqlash
        if (vCode) {
            const verifyRes = await request(
                { host: 'localhost', port: 5000, path: '/api/verify-phone', method: 'POST', headers: { 'Content-Type': 'application/json' } },
                { email: testEmail, code: vCode }
            );
            assert(verifyRes.status === 200 && verifyRes.body.token, 'POST /api/verify-phone');
        }

        // 10. Yangi buyurtma yaratish
        const orderRes = await request(
            { host: 'localhost', port: 5000, path: '/api/orders', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            {
                items: [{ productId: firstProduct._id, title: firstProduct.title, price: firstProduct.price, quantity: 2 }],
                totalPrice: firstProduct.price * 2,
                discountAmount: 5000,
                promoCode: 'TESTPROMO',
                customerName: 'Muhammadxon',
                customerPhone: '+998901234567',
                shippingAddress: 'Toshkent sh., Yunusobod tumani'
            }
        );
        assert(orderRes.status === 201 && orderRes.body.success && orderRes.body.data._id, 'POST /api/orders');
        const createdOrderId = orderRes.body.data ? orderRes.body.data._id : null;

        // 11. Buyurtmalarni telefon raqam orqali kuzatish
        const trackRes = await request({ host: 'localhost', port: 5000, path: '/api/orders/track?phone=%2B998901234567', method: 'GET' });
        assert(trackRes.status === 200 && Array.isArray(trackRes.body.data) && trackRes.body.data.length > 0, 'GET /api/orders/track');

        // 12. Admin buyurtmalar ro'yxati
        const ordersListRes = await request(
            { host: 'localhost', port: 5000, path: '/api/orders', method: 'GET', headers: { 'Authorization': `Bearer ${adminToken}` } }
        );
        assert(ordersListRes.status === 200 && Array.isArray(ordersListRes.body.data), 'GET /api/orders');

        // 13. Bitta buyurtmani ko'rish
        if (createdOrderId) {
            const singleOrderRes = await request({ host: 'localhost', port: 5000, path: `/api/orders/${createdOrderId}`, method: 'GET' });
            assert(singleOrderRes.status === 200 && singleOrderRes.body.data._id === createdOrderId, 'GET /api/orders/:id');

            // 14. Buyurtma holatini yangilash
            const updateStatusRes = await request(
                { host: 'localhost', port: 5000, path: `/api/orders/${createdOrderId}/status`, method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` } },
                { status: 'processing' }
            );
            assert(updateStatusRes.status === 200 && updateStatusRes.body.data.status === 'processing', 'PUT /api/orders/:id/status');
        }

        // 15. Admin statistikasi
        const statsRes = await request({ host: 'localhost', port: 5000, path: '/api/admin/stats', method: 'GET', headers: { 'Authorization': `Bearer ${adminToken}` } });
        assert(statsRes.status === 200 && statsRes.body.data && statsRes.body.data.totalProducts > 0, 'GET /api/admin/stats');

        // 16. Foydalanuvchilar ro'yxati
        const usersRes = await request({ host: 'localhost', port: 5000, path: '/api/users', method: 'GET', headers: { 'Authorization': `Bearer ${adminToken}` } });
        assert(usersRes.status === 200 && Array.isArray(usersRes.body.data), 'GET /api/users');

        // 17. Rasm yuklash (Image Upload)
        const sampleBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAEAST+QAAA';
        const uploadRes = await request(
            { host: 'localhost', port: 5000, path: '/api/upload', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            { image: sampleBase64 }
        );
        assert(uploadRes.status === 200 && uploadRes.body.success && uploadRes.body.url, 'POST /api/upload');

        // 18. Yangi promokod yaratish va o'chirish (Admin)
        const promoTestCode = `PROMO_${Date.now()}`;
        const newPromoRes = await request(
            { host: 'localhost', port: 5000, path: '/api/promocodes', method: 'POST', headers: { 'Content-Type': 'application/json' } },
            { code: promoTestCode, discountType: 'fixed', discountValue: 15000 }
        );
        assert(newPromoRes.status === 201 && newPromoRes.body.success, 'POST /api/promocodes');
        if (newPromoRes.body.data && newPromoRes.body.data._id) {
            const delPromoRes = await request(
                { host: 'localhost', port: 5000, path: `/api/promocodes/${newPromoRes.body.data._id}`, method: 'DELETE' }
            );
            assert(delPromoRes.status === 200 && delPromoRes.body.success, 'DELETE /api/promocodes/:id');
        }

        console.log(`\nNATIJA: ${passed} ta o'tdi, ${failed} ta xato.`);
        if (failed === 0) {
            console.log('🎉 BARCHA BACKEND TESTLARI 100% MUVAFFAQIYATLI O\'TDI!');
        }
        process.exit(failed === 0 ? 0 : 1);
    } catch (err) {
        console.error('Testda xatolik:', err);
        process.exit(1);
    }
}

runTests();
