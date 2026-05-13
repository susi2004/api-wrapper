class ApiWrapper {
  constructor({ baseUrl, headers = {}, fetcher = fetch, timeout = 10000 } = {}) {
    if (!baseUrl) {
      throw new Error('baseUrl is required');
    }

    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.headers = headers;
    this.fetcher = fetcher;
    this.timeout = timeout;
  }

  get(path, options = {}) {
    return this.request(path, { ...options, method: 'GET' });
  }

  post(path, body, options = {}) {
    return this.request(path, { ...options, method: 'POST', body });
  }

  put(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PUT', body });
  }

  patch(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PATCH', body });
  }

  delete(path, options = {}) {
    return this.request(path, { ...options, method: 'DELETE' });
  }

  async request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout ?? this.timeout);

    try {
      const response = await this.fetcher(this.buildUrl(path, options.query), {
        method: options.method || 'GET',
        headers: this.buildHeaders(options.headers, options.body),
        body: this.buildBody(options.body),
        signal: controller.signal
      });

      const data = await this.readResponse(response);

      if (!response.ok) {
        const error = new Error(`Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  buildUrl(path, query = {}) {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${cleanPath}`);

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, value);
      }
    });

    return url.toString();
  }

  buildHeaders(headers = {}, body) {
    const result = { ...this.headers, ...headers };

    if (body !== undefined && !result['Content-Type']) {
      result['Content-Type'] = 'application/json';
    }

    return result;
  }

  buildBody(body) {
    if (body === undefined || typeof body === 'string') {
      return body;
    }

    return JSON.stringify(body);
  }

  async readResponse(response) {
    if (response.status === 204) {
      return null;
    }

    const text = await response.text();

    if (!text) {
      return null;
    }

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
}

module.exports = ApiWrapper;
