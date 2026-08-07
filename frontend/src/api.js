import axios from "axios";
export const api = axios.create({ baseURL: "/api/v1", withCredentials: true });
let accessToken = "";
export function setToken(token) { accessToken = token; }
api.interceptors.request.use((config) => {
    if (accessToken)
        config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});
api.interceptors.response.use(undefined, async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retried && !original?.url?.includes("/auth/")) {
        original._retried = true;
        const response = await api.post("/auth/refresh");
        setToken(response.data.access_token);
        original.headers.Authorization = `Bearer ${response.data.access_token}`;
        return api(original);
    }
    return Promise.reject(error);
});
export async function restoreSession() {
    try {
        const response = await api.post("/auth/refresh");
        setToken(response.data.access_token);
        return (await api.get("/auth/me")).data;
    }
    catch {
        return null;
    }
}
