# API Wrapper

A small dependency-free wrapper for JSON APIs. It uses `fetch`, so it works in Node.js 18+ and modern browsers.

## Install

```bash
npm install
```

## Use

```js
const ApiWrapper = require('./src/apiWrapper');

const api = new ApiWrapper({
  baseUrl: 'https://example.com/api',
  headers: {
    Authorization: 'Bearer token'
  }
});

async function loadUsers() {
  const users = await api.get('/users', {
    query: { page: 1 }
  });

  return users;
}
```

## Methods

- `get(path, options)`
- `post(path, body, options)`
- `put(path, body, options)`
- `patch(path, body, options)`
- `delete(path, options)`

Options can include `headers`, `query`, and `timeout`.

## Test

```bash
npm test
```
