// k6 load test for the Clothery API.
//   k6 run perf/k6/api.js                                   (localhost)
//   k6 run -e BASE_URL=https://clothery-api.onrender.com perf/k6/api.js
import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE = __ENV.BASE_URL || 'http://localhost:8080'
const json = { headers: { 'Content-Type': 'application/json' } }

export const options = {
  stages: [
    { duration: '20s', target: 10 },  // ramp up
    { duration: '40s', target: 10 },  // steady load
    { duration: '10s', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
  },
}

// Runs once: create a user and share the token with every virtual user
export function setup() {
  http.get(`${BASE}/api/health`)  // wakes a sleeping free-tier host before measuring
  const email = `k6-${Date.now()}@example.com`
  const res = http.post(`${BASE}/api/auth/register`, JSON.stringify({ email, password: 'password123' }), json)
  check(res, { 'registered': (r) => r.status === 201 })
  return { token: res.json('token') }
}

export default function (data) {
  const auth = { headers: { Authorization: `Bearer ${data.token}` } }
  const responses = http.batch([
    ['GET', `${BASE}/api/health`],
    ['GET', `${BASE}/api/clothes`, null, auth],
    ['GET', `${BASE}/api/outfits`, null, auth],
    ['GET', `${BASE}/api/community`, null, auth],
  ])
  check(responses[0], { 'health 200': (r) => r.status === 200 })
  responses.slice(1).forEach((r) => check(r, { 'authorised call 200': (x) => x.status === 200 }))
  sleep(1)
}
