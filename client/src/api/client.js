const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export class ApiError extends Error {
    constructor(message, status, errors = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
    }
}

export function buildQuery(params = {}) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            search.append(key, String(value));
        }
    });
    const qs = search.toString();
    return qs ? `?${qs}` : "";
}

export async function apiRequest(endpoint, options = {}) {
    const { body, headers = {}, ...rest } = options;
    const isFormData = body instanceof FormData;

    const config = {
        credentials: "include",
        ...rest,
        headers: {
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...headers,
        },
    };

    if (body !== undefined) {
        config.body = isFormData ? body : JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    let payload = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        payload = await response.json();
    }

    if (!response.ok) {
        const message =
            payload?.message || `Request failed with status ${response.status}`;
        throw new ApiError(message, response.status, payload?.errors || null);
    }

    return payload;
}
