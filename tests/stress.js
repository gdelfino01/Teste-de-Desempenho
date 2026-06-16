import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '2m', target: 200 }, 
    { duration: '2m', target: 500 }, 
    { duration: '2m', target: 1000 }, 
    { duration: '30s', target: 0 },   
],

  thresholds: {
    http_req_duration: ['p(95)<2000', 'p(99)<5000'],
    http_req_failed: ['rate<0.05'],
  },
};

const params = { headers: { 'Content-Type': 'application/json' } };

export default function () {
  const payload = JSON.stringify({
    cartId: `cart-${__VU}-${__ITER}`,
    items: [{ sku: 'PROD-SECURE-001', qty: 1 }],
    paymentMethod: 'credit_card',
  });

  const res = http.post(`${BASE_URL}/checkout/crypto`, payload, {
    ...params,
    tags: { name: 'POST /checkout/crypto' },
  });

  check(res, {
    'status é 201': (r) => r.status === 201,
    'transação é SECURE_TRANSACTION': (r) =>
      r.json('status') === 'SECURE_TRANSACTION',
  });

  sleep(0.5); 
}