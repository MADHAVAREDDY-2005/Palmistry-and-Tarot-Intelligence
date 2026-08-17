const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function fetchApi(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "An error occurred");
  }

  return response.json();
}

export const authApi = {
  login: async (email, password) => {
    // OAuth2PasswordRequestForm requires form data
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData,
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Login failed");
    }
    return response.json();
  },
  register: (data) => fetchApi("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  googleLogin: (token) => fetchApi("/auth/oauth/google", { method: "POST", body: JSON.stringify({ token }) }),
};

export const userApi = {
  getMe: () => fetchApi("/users/me"),
  updateMe: (data) => fetchApi("/users/me", { method: "PUT", body: JSON.stringify(data) }),
  getMySessions: () => fetchApi("/users/me/sessions"),
};

export const tarotApi = {
  getSpreads: () => fetchApi("/tarot/spreads"),
  drawCards: (spreadId) => fetchApi(`/tarot/draw/${spreadId}`, { method: "POST" }),
  getReading: (sessionId) => fetchApi(`/tarot/readings/${sessionId}`),
};

export const personalityApi = {
  getMe: () => fetchApi("/personality/me"),
  generate: () => fetchApi("/personality/generate", { method: "POST" }),
};

export const trendApi = {
  getMe: () => fetchApi("/trend/me"),
  generate: () => fetchApi("/trend/generate", { method: "POST" }),
};

export const scoringApi = {
  getMe: () => fetchApi("/scoring/me"),
  calculate: () => fetchApi("/scoring/calculate", { method: "POST" }),
};

export const recommendationApi = {
  getMe: () => fetchApi("/recommendation/me"),
  generate: () => fetchApi("/recommendation/generate", { method: "POST" }),
};

export const dashboardApi = {
  getUserDashboard: () => fetchApi("/dashboard/user"),
  getReaderDashboard: () => fetchApi("/dashboard/reader"),
  updateReportNote: (reportId, data) => fetchApi(`/dashboard/reader/report/${reportId}/note`, { method: "POST", body: JSON.stringify(data) }),
  getConsultantDashboard: () => fetchApi("/dashboard/consultant"),
  updateConsultationNote: (caseId, data) => fetchApi(`/dashboard/consultant/case/${caseId}/note`, { method: "POST", body: JSON.stringify(data) }),
  getAdminDashboard: () => fetchApi("/dashboard/admin"),
};

export const notificationsApi = {
  getAll: () => fetchApi("/notifications/"),
  generateDaily: () => fetchApi("/notifications/generate-daily", { method: "POST" }),
  markRead: (id) => fetchApi(`/notifications/${id}/read`, { method: "PUT" }),
  announce: (data) => fetchApi("/notifications/announce", { method: "POST", body: JSON.stringify(data) }),
};

export const reportsApi = {
  exportPortfolio: () => fetchApi("/reports/export/portfolio"),
};
