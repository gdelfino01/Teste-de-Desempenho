import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '1m', target: 50 },  
    { duration: '2m', target: 50 },  
    { duration: '30s', target: 0 },  
  ],

  thresholds: {
    // SLA definido pela Etapa 2:
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],   
  },
};

const params = { headers: { 'Content-Type': 'application/json' } };

export default function () {
  const payload = JSON.stringify({
    cartId: `cart-${__VU}-${__ITER}`,
    items: [{ sku: 'PROD-001', qty: 2 }],
    paymentMethod: 'credit_card',
  });

  const res = http.post(`${BASE_URL}/checkout/simple`, payload, {
    ...params,
    tags: { name: 'POST /checkout/simple' },
  });

  check(res, {
    'status é 201': (r) => r.status === 201,
    'status do checkout é APPROVED': (r) => r.json('status') === 'APPROVED',
  });

  sleep(Math.random() + 0.5);
}