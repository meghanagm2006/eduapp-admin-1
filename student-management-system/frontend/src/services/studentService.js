import api from './api';

const studentService = {
  /** GET /students?page&limit&search&status&sort */
  async list(params = {}) {
    const { data } = await api.get('/students', { params });
    return data; // { data: [...], pagination: {...} }
  },

  /** GET /students/:id */
  async get(id) {
    const { data } = await api.get(`/students/${id}`);
    return data.data;
  },

  /** POST /students */
  async create(student) {
    const { data } = await api.post('/students', student);
    return data;
  },

  /** PUT /students/:id - full update */
  async update(id, student) {
    const { data } = await api.put(`/students/${id}`, student);
    return data;
  },

  /** PATCH /students/:id - partial update */
  async patch(id, fields) {
    const { data } = await api.patch(`/students/${id}`, fields);
    return data;
  },

  /** DELETE /students/:id */
  async remove(id) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  },

  /** GET /students/stats */
  async stats() {
    const { data } = await api.get('/students/stats');
    return data.data;
  },
};

export default studentService;
