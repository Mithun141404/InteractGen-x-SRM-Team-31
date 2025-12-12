import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:4000', // Explicit IPv4 to match backend
    headers: {
        'Content-Type': 'application/json',
    },
});

export const searchBlogs = async (query: string) => {
    const response = await api.get(`/search?q=${encodeURIComponent(query)}`);
    return response.data;
};

export const getBlogById = async (id: string) => {
    const response = await api.get(`/blogs/${id}`);
    return response.data;
};

export const createBlog = async (data: any) => {
    const response = await api.post('/blogs', data);
    return response.data;
};

export const getAllConcepts = async () => {
    const response = await api.get('/concepts');
    return response.data;
};

export const getConceptById = async (id: string) => {
    const response = await api.get(`/concepts/${id}`);
    return response.data;
};

export default api;
