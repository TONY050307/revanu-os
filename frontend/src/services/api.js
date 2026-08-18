const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const api = {

  // ─── User Session ──────────────────────────────────────────────────────────

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('revenueos_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('revenueos_user');
    }
  },

  getCurrentUser() {
    const data = localStorage.getItem('revenueos_user');
    return data ? JSON.parse(data) : null;
  },

  // ─── Business Session ──────────────────────────────────────────────────────

  setCurrentBusiness(business) {
    if (business) {
      localStorage.setItem('revenueos_business', JSON.stringify(business));
    } else {
      localStorage.removeItem('revenueos_business');
    }
  },

  getCurrentBusiness() {
    const data = localStorage.getItem('revenueos_business');
    return data ? JSON.parse(data) : null;
  },

  // ─── Auth: Signup (create user account) ───────────────────────────────────

  async authSignup(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const error = new Error('Signup failed');
      error.details = data || { error: 'Unknown error' };
      throw error;
    }

    this.setCurrentUser(data);
    return data;
  },

  // ─── Auth: Login ──────────────────────────────────────────────────────────

  async authLogin(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const error = new Error('Login failed');
      error.details = data || { error: 'Invalid credentials' };
      throw error;
    }

    this.setCurrentUser(data);
    return data;
  },

  // ─── Auth: Logout ─────────────────────────────────────────────────────────

  logout() {
    this.setCurrentUser(null);
    this.setCurrentBusiness(null);
  },

  // ─── Business Creation (existing — unchanged) ──────────────────────────────

  async createBusiness(businessData) {
    const response = await fetch(`${API_BASE_URL}/businesses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(businessData),
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const error = new Error('Creation failed');
      error.details = data || { error: 'Unknown creation error' };
      throw error;
    }

    this.setCurrentBusiness(data);
    return data;
  },

  // Backwards compatibility alias
  async signup(businessData) {
    return this.createBusiness(businessData);
  },

  // ─── Fetch Business (existing — unchanged) ────────────────────────────────

  async getBusiness(id) {
    const response = await fetch(`${API_BASE_URL}/businesses/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Business-ID': id,
      },
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      throw new Error(data?.error || 'Failed to fetch business details');
    }

    return data;
  },
};
