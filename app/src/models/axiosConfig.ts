import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://84.252.133.243',
});

axiosInstance.defaults.withCredentials = true;

axiosInstance.interceptors.response.use(
    response => response,
    error => {
        if (error.response) {
            return Promise.resolve(error.response);
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
