import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';
const VUS = Number(__ENV.VUS || 1);
const DURATION = __ENV.DURATION || '60s';
const THINK_TIME = Number(__ENV.THINK_TIME || 1);

if (BASE_URL.indexOf('http://localhost') !== 0 && BASE_URL.indexOf('http://127.0.0.1') !== 0) {
  throw new Error('This lab script supports local HTTP targets only.');
}

if (!Number.isInteger(VUS) || VUS < 1 || VUS > 20) {
  throw new Error('VUS must be between 1 and 20.');
}

export const options = {
  vus: VUS,
  duration: DURATION,
  maxRedirects: 0,
  thresholds: {
    http_req_duration: ['p(95)<1500'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99']
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)']
};

export default function () {
  var searchRes = http.get(BASE_URL + '/api/products?search=Ballpen', { timeout: '5s' });
  check(searchRes, {
    'Product search HTTP status is 200': function (r) { return r.status === 200; },
    'Product search returns valid JSON': function (r) {
      try {
        var data = r.json();
        return data !== null && typeof data === 'object';
      } catch (e) {
        return false;
      }
    },
    'Product search returns results': function (r) {
      try {
        var data = r.json();
        var items = [];
        if (Array.isArray(data)) {
          items = data;
        } else if (data.products) {
          items = data.products;
        } else if (data.data) {
          items = data.data;
        }
        return Array.isArray(items) && items.length > 0;
      } catch (e) {
        return false;
      }
    }
  });

  var pricesRes = http.get(BASE_URL + '/api/products/1/prices', { timeout: '5s' });
  check(pricesRes, {
    'Price comparison HTTP status is 200': function (r) { return r.status === 200; },
    'Price comparison contains price data': function (r) {
      return r.status === 200 && !!r.body && r.body.toLowerCase().indexOf('price') !== -1;
    }
  });

  var analyticsRes = http.get(BASE_URL + '/api/analytics/summary', { timeout: '5s' });
  check(analyticsRes, {
    'Analytics HTTP status is 200': function (r) { return r.status === 200; },
    'Analytics contains KPI revenue': function (r) {
      try {
        var data = r.json();
        return !!(data && data.kpis && typeof data.kpis.total_revenue === 'number');
      } catch (e) {
        return false;
      }
    }
  });

  sleep(THINK_TIME);
}
