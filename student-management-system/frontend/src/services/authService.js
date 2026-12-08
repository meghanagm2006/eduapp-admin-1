import api from './api';

const authService = {
  async register({ name, email, password }) {
    const { data } = await api.post('/auth/register', { name, email, password });
    return data.data; // { user, token }
  },

  async login({ email, password }) {
    const { data } = await api.post('/auth/login', { email, password });
    return data.data; // { user, token }
  },

  async me() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
};

export default authService;
