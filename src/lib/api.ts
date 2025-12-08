const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper function to get auth token
const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper function to set auth token
const setToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

// Helper function to remove auth token
const removeToken = (): void => {
  localStorage.removeItem('auth_token');
};

// API request helper
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response;
};

// Auth API
export const authApi = {
  async register(email: string, password: string) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  async login(email: string, password: string) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  async getCurrentUser() {
    const response = await apiRequest('/auth/me');
    return response.json();
  },

  async hasRole(role: string) {
    const response = await apiRequest(`/auth/has-role?role=${role}`);
    const data = await response.json();
    return data.hasRole;
  },

  logout() {
    removeToken();
  },
};

// Banners API
export const bannersApi = {
  async getAll(activeOnly: boolean = false) {
    const response = await apiRequest(`/banners?active_only=${activeOnly}`);
    return response.json();
  },

  async create(file: File, title?: string, description?: string, linkUrl?: string) {
    const formData = new FormData();
    formData.append('image', file);
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    if (linkUrl) formData.append('link_url', linkUrl);

    const token = getToken();
    const response = await fetch(`${API_URL}/banners`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  },

  async update(id: string, title?: string, description?: string, linkUrl?: string) {
    const response = await apiRequest(`/banners/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, description, link_url: linkUrl }),
    });
    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/banners/${id}`, {
      method: 'DELETE',
    });
  },
};

// Branches API
export const branchesApi = {
  async getAll(activeOnly: boolean = false) {
    const response = await apiRequest(`/branches?active_only=${activeOnly}`);
    return response.json();
  },

  async create(city: string, address: string, mapUrl?: string) {
    const response = await apiRequest('/branches', {
      method: 'POST',
      body: JSON.stringify({ city, address, map_url: mapUrl }),
    });
    return response.json();
  },

  async update(id: string, city: string, address: string, mapUrl?: string) {
    const response = await apiRequest(`/branches/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ city, address, map_url: mapUrl }),
    });
    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/branches/${id}`, {
      method: 'DELETE',
    });
  },
};

// Phone numbers API
export const phoneNumbersApi = {
  async getAll(activeOnly: boolean = false) {
    const response = await apiRequest(`/phone-numbers?active_only=${activeOnly}`);
    return response.json();
  },

  async create(phoneNumber: string, label?: string) {
    const response = await apiRequest('/phone-numbers', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phoneNumber, label }),
    });
    return response.json();
  },

  async update(id: string, phoneNumber: string, label?: string) {
    const response = await apiRequest(`/phone-numbers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ phone_number: phoneNumber, label }),
    });
    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/phone-numbers/${id}`, {
      method: 'DELETE',
    });
  },
};

// Users API
export const usersApi = {
  async getAll() {
    const response = await apiRequest('/users');
    return response.json();
  },

  async create(email: string, password: string, role: string = 'user') {
    const response = await apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
    return response.json();
  },

  async update(id: string, email?: string, password?: string, role?: string) {
    const response = await apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ email, password, role }),
    });
    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// About sections API
export const aboutSectionsApi = {
  async getAll(activeOnly: boolean = false) {
    const response = await apiRequest(`/about-sections?active_only=${activeOnly}`);
    return response.json();
  },

  async create(title: string | undefined, content: string, image?: File) {
    const formData = new FormData();
    if (title) formData.append('title', title);
    formData.append('content', content);
    if (image) formData.append('image', image);

    const token = getToken();
    const response = await fetch(`${API_URL}/about-sections`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  },

  async update(id: string, title: string, content: string, isActive: boolean, image?: File) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('is_active', isActive.toString());
    if (image) formData.append('image', image);

    const token = getToken();
    const response = await fetch(`${API_URL}/about-sections/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/about-sections/${id}`, {
      method: 'DELETE',
    });
  },
};

// Site settings API
export const siteSettingsApi = {
  async getAll() {
    const response = await apiRequest('/site-settings');
    return response.json();
  },

  async get(key: string) {
    const response = await apiRequest(`/site-settings/${key}`);
    return response.json();
  },

  async update(settings: Record<string, string>) {
    const response = await apiRequest('/site-settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    return response.json();
  },
};

// Gallery images API
export const galleryImagesApi = {
  async getAll(activeOnly: boolean = false) {
    const response = await apiRequest(`/gallery/images?active_only=${activeOnly}`);
    return response.json();
  },

  async create(title: string, description: string, image: File) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('image', image);

    const token = getToken();
    const response = await fetch(`${API_URL}/gallery/images`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  },

  async update(id: string, title: string, description: string, isActive: boolean, image?: File) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('is_active', isActive.toString());
    if (image) formData.append('image', image);

    const token = getToken();
    const response = await fetch(`${API_URL}/gallery/images/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/gallery/images/${id}`, {
      method: 'DELETE',
    });
  },
};

// Inquiries API
export const inquiriesApi = {
  async getAll(status?: string) {
    let url = '/inquiries';
    if (status) {
      url += `?status=${status}`;
    }
    const response = await apiRequest(url);
    return response.json();
  },

  async get(id: string) {
    const response = await apiRequest(`/inquiries/${id}`);
    return response.json();
  },

  async create(name: string, email: string, phone: string, subject: string, message: string) {
    const response = await apiRequest('/inquiries', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, subject, message }),
    });
    return response.json();
  },

  async update(id: string, status?: string, notes?: string) {
    const response = await apiRequest(`/inquiries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
    return response.json();
  },

  async delete(id: string) {
    await apiRequest(`/inquiries/${id}`, {
      method: 'DELETE',
    });
  },
};

