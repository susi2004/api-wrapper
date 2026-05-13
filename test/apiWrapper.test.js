const assert = require('node:assert/strict');
const test = require('node:test');
const ApiWrapper = require('../src/apiWrapper');

function makeResponse({ ok = true, status = 200, body = '' } = {}) {
  return {
    ok,
    status,
    text: async () => body
  };
}

test('requires a base URL', () => {
  assert.throws(() => new ApiWrapper(), /baseUrl is required/);
});

test('builds a GET request with query values', async () => {
  let requestUrl;
  let requestOptions;
  const api = new ApiWrapper({
    baseUrl: 'https://example.com/api/',
    fetcher: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return makeResponse({ body: '{"ok":true}' });
    }
  });

  const data = await api.get('/users', { query: { page: 2, empty: null } });

  assert.deepEqual(data, { ok: true });
  assert.equal(requestUrl, 'https://example.com/api/users?page=2');
  assert.equal(requestOptions.method, 'GET');
});

test('sends JSON bodies for write requests', async () => {
  let requestOptions;
  const api = new ApiWrapper({
    baseUrl: 'https://example.com',
    headers: { Authorization: 'Bearer token' },
    fetcher: async (url, options) => {
      requestOptions = options;
      return makeResponse({ status: 201, body: '{"id":1}' });
    }
  });

  const data = await api.post('users', { name: 'Sam' });

  assert.deepEqual(data, { id: 1 });
  assert.equal(requestOptions.method, 'POST');
  assert.equal(requestOptions.body, '{"name":"Sam"}');
  assert.deepEqual(requestOptions.headers, {
    Authorization: 'Bearer token',
    'Content-Type': 'application/json'
  });
});

test('throws helpful errors for failed requests', async () => {
  const api = new ApiWrapper({
    baseUrl: 'https://example.com',
    fetcher: async () => makeResponse({
      ok: false,
      status: 404,
      body: '{"message":"Not found"}'
    })
  });

  await assert.rejects(api.get('missing'), (error) => {
    assert.equal(error.status, 404);
    assert.deepEqual(error.data, { message: 'Not found' });
    return true;
  });
});

test('returns null for empty responses', async () => {
  const api = new ApiWrapper({
    baseUrl: 'https://example.com',
    fetcher: async () => makeResponse({ status: 204 })
  });

  const data = await api.delete('users/1');

  assert.equal(data, null);
});
