const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  private async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  async login(email: string, password: string) {
    return this.fetch<{ token: string; user: unknown }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(data: { email: string; password: string; first_name?: string; last_name?: string }) {
    return this.fetch<{ token: string; user: unknown }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProfile() {
    return this.fetch<unknown>('/profile');
  }

  async updateProfile(data: { email?: string; first_name?: string; last_name?: string }) {
    return this.fetch<unknown>('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getUsers() {
    return this.fetch<unknown[]>('/admin/users');
  }

  async getUserById(id: number) {
    return this.fetch<unknown>(`/admin/users/${id}`);
  }

  async updateUser(id: number, data: { email?: string; first_name?: string; last_name?: string; role?: string }) {
    return this.fetch<unknown>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: number) {
    return this.fetch<void>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  async healthCheck() {
    return this.fetch<{ status: string; timestamp: string }>('/health');
  }

  // Task endpoints
  async getTasks(filters?: { status?: string; priority?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.fetch<unknown[]>(`/tasks${query}`);
  }

  async getTaskById(id: number) {
    return this.fetch<unknown>(`/tasks/${id}`);
  }

  async createTask(data: { title: string; description?: string; status?: string; priority?: string; due_date?: string }) {
    return this.fetch<unknown>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTask(id: number, data: { title?: string; description?: string; status?: string; priority?: string; due_date?: string }) {
    return this.fetch<unknown>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTask(id: number) {
    return this.fetch<void>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiService();
