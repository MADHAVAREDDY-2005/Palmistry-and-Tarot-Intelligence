// Standalone Mock API Layer
// Completely replaces the real backend by simulating it via localStorage
// while utilizing Vercel serverless routes for actual Gemini AI logic.

function getLocal(key, defaultVal) {
    if (typeof window === 'undefined') return defaultVal;
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
}

function setLocal(key, val) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(val));
}

// Simulated network delay
const delay = (ms = 500) => new Promise(res => setTimeout(res, ms));

const getCurrentUser = () => getLocal('currentUser', null);

export const authApi = {
    login: async (email, password) => {
        await delay();
        const users = getLocal('users', []);
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) throw new Error("Invalid credentials");
        
        const token = "mock-jwt-token-" + Date.now();
        if (typeof window !== 'undefined') {
            localStorage.setItem("token", token);
        }
        setLocal('currentUser', user);
        return { access_token: token, token_type: "bearer", user };
    },
    register: async (data) => {
        await delay();
        const users = getLocal('users', []);
        if (users.some(u => u.email === data.email)) throw new Error("Email already registered");
        
        const newUser = {
            id: Date.now().toString(),
            ...data,
            role: "USER",
            interests: [],
            created_at: new Date().toISOString()
        };
        users.push(newUser);
        setLocal('users', users);
        return newUser;
    },
    googleLogin: async (token) => {
        await delay();
        // Mock google login
        const newUser = { id: Date.now().toString(), email: "google-user@gmail.com", name: "Google User", role: "USER" };
        setLocal('currentUser', newUser);
        return { access_token: "mock-google-token", user: newUser };
    }
};

export const userApi = {
    getMe: async () => {
        await delay(200);
        const user = getCurrentUser();
        if (!user) throw new Error("Not authenticated");
        return user;
    },
    updateMe: async (data) => {
        await delay();
        const user = getCurrentUser();
        const updated = { ...user, ...data };
        setLocal('currentUser', updated);
        
        // update in users array
        const users = getLocal('users', []);
        setLocal('users', users.map(u => u.id === updated.id ? updated : u));
        return updated;
    },
    getMySessions: async () => {
        await delay(200);
        return getLocal('sessions', []);
    }
};

export const tarotApi = {
    getSpreads: async () => {
        await delay(100);
        return [
            { id: "past_present_future", name: "Past, Present, Future", card_count: 3 },
            { id: "celtic_cross", name: "Celtic Cross", card_count: 10 }
        ];
    },
    drawCards: async (spreadId) => {
        const prompt = `Perform a realistic Tarot reading for a '${spreadId}' spread. Return a JSON object with 'cards' (array of {name, orientation, meaning}), 'overall_interpretation', and 'advice'.`;
        const res = await fetch('/api/generate', {
            method: 'POST',
            body: JSON.stringify({ action: 'tarot', prompt })
        });
        const aiData = await res.json();
        
        const session = { id: Date.now().toString(), type: 'TAROT', data: aiData, created_at: new Date().toISOString() };
        const sessions = getLocal('sessions', []);
        setLocal('sessions', [session, ...sessions]);
        return aiData;
    },
    getReading: async (sessionId) => {
        await delay(100);
        const session = getLocal('sessions', []).find(s => s.id === sessionId);
        if(!session) throw new Error("Not found");
        return session.data;
    }
};

// Generic generator for other AI endpoints
const genericGenerate = async (type) => {
    const prompt = `Generate a realistic detailed JSON object for a spiritual '${type}' reading. Return valid JSON only.`;
    const res = await fetch('/api/generate', {
        method: 'POST',
        body: JSON.stringify({ action: 'generic', prompt })
    });
    const aiData = await res.json();
    
    const session = { id: Date.now().toString(), type, data: aiData, created_at: new Date().toISOString() };
    const sessions = getLocal('sessions', []);
    setLocal('sessions', [session, ...sessions]);
    return aiData;
};

export const personalityApi = {
    getMe: async () => getLocal('sessions', []).find(s => s.type === 'PERSONALITY')?.data || null,
    generate: () => genericGenerate('PERSONALITY')
};

export const trendApi = {
    getMe: async () => getLocal('sessions', []).find(s => s.type === 'TREND')?.data || null,
    generate: () => genericGenerate('TREND')
};

export const scoringApi = {
    getMe: async () => ({ score: 85, breakdown: { tarot: 90, palmistry: 80 } }),
    calculate: async () => ({ score: 85 })
};

export const recommendationApi = {
    getMe: async () => ({ recommendations: ["Try a Celtic Cross", "Meditate for 10 mins"] }),
    generate: async () => ({ recommendations: ["Try a Celtic Cross", "Meditate for 10 mins"] })
};

export const dashboardApi = {
    getUserDashboard: async () => ({
        recent_sessions: getLocal('sessions', []).slice(0, 5),
        stats: { total_readings: getLocal('sessions', []).length }
    }),
    getReaderDashboard: async () => ({}),
    updateReportNote: async () => ({}),
    getConsultantDashboard: async () => ({}),
    updateConsultationNote: async () => ({}),
    getAdminDashboard: async () => ({})
};

export const notificationsApi = {
    getAll: async () => getLocal('notifications', []),
    generateDaily: async () => {
        const notifs = getLocal('notifications', []);
        const newNotif = { id: Date.now().toString(), message: "Your daily spiritual insight is ready!", read: false };
        setLocal('notifications', [newNotif, ...notifs]);
        return { status: "generated" };
    },
    markRead: async (id) => {
        const notifs = getLocal('notifications', []);
        setLocal('notifications', notifs.map(n => n.id === id ? { ...n, read: true } : n));
        return { status: "read" };
    },
    announce: async (data) => ({ status: "announced" })
};

export const reportsApi = {
    exportPortfolio: async () => ({ sessions: getLocal('sessions', []) })
};
