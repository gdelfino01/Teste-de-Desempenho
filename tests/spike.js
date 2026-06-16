import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '30s', target: 10 },  
    { duration: '10s', target: 300 },
    { duration: '1m', target: 300 },  
    { duration: '10s', target: 10 }, 
    { duration: '30s', target: 10 },  
  ],

  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.05'],
  },
};

const params = { headers: { 'Content-Type': 'application/json' } };

export default function () {
  const payload = JSON.stringify({
    cartId: `cart-${__VU}-${__ITER}`,
    items: [{ sku: 'PROD-FLASH-001', qty: 1 }],
    paymentMethod: 'pix',
  });

  const res = http.post(`${BASE_URL}/checkout/simple`, payload, {
    ...params,
    tags: { name: 'POST /checkout/simple' },
  });

  check(res, {
    'status é 201': (r) => r.status === 201,
    'status do checkout é APPROVED': (r) => r.json('status') === 'APPROVED',
  });

  sleep(1);
}