import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 1,
  duration: '30s',

  thresholds: {
    http_req_failed: ['rate==0'],
    checks: ['rate==1.00'],
    http_req_duration: ['p(95)<200'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}/health`, {
    tags: { name: 'GET /health' },
  });

  check(res, {
    'status é 200': (r) => r.status === 200,
    'corpo contém status UP': (r) => r.json('status') === 'UP',
  });

  sleep(1); // think time de 1s
}