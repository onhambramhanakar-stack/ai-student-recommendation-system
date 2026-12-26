import axios from 'axios';
import { demoStore } from './demoStore';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 6500,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('careerai_token');
  if (token && !token.startsWith('demo-jwt-')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

function isDemoSession() {
  return DEMO_MODE || localStorage.getItem('careerai_mode') === 'demo';
}

function getDemoUserId() {
  try {
    const user = JSON.parse(localStorage.getItem('careerai_user') || '{}');
    return user.id || 1;
  } catch {
    return 1;
  }
}

function isNetworkFailure(error) {
  return !error.response && (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED' || error.message === 'Network Error');
}

export function extractErrorMessage(error, fallback = 'Something went wrong.') {
  return error?.response?.data?.error || error?.message || fallback;
}

/**
 * Unified API facade that seamlessly uses the live Node.js + MySQL + Python ML backend
 * and falls back cleanly to local Demo Mode if the backend server is offline.
 */
export const api = {
  async login(email, password) {
    if (DEMO_MODE) {
      const demoData = demoStore.login(email, password);
      localStorage.setItem('careerai_mode', 'demo');
      return { ...demoData, mode: 'demo' };
    }
    try {
      const { data } = await http.post('/auth/login', { email, password });
      localStorage.setItem('careerai_mode', 'live');
      return { ...data, mode: 'live' };
    } catch (error) {
      if (isNetworkFailure(error)) {
        const demoData = demoStore.login(email, password);
        localStorage.setItem('careerai_mode', 'demo');
        return { ...demoData, mode: 'demo' };
      }
      throw new Error(extractErrorMessage(error, 'Invalid email or password.'));
    }
  },

  async register(payload) {
    if (DEMO_MODE) {
      const demoData = demoStore.register(payload);
      localStorage.setItem('careerai_mode', 'demo');
      return { ...demoData, mode: 'demo' };
    }
    try {
      const { data } = await http.post('/auth/register', payload);
      localStorage.setItem('careerai_mode', 'live');
      return { ...data, mode: 'live' };
    } catch (error) {
      if (isNetworkFailure(error)) {
        const demoData = demoStore.register(payload);
        localStorage.setItem('careerai_mode', 'demo');
        return { ...demoData, mode: 'demo' };
      }
      throw new Error(extractErrorMessage(error, 'Unable to complete registration.'));
    }
  },

  async getDashboard() {
    if (isDemoSession()) return demoStore.getDashboard(getDemoUserId());
    try {
      const { data } = await http.get('/recommendations/dashboard');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) {
        localStorage.setItem('careerai_mode', 'demo');
        return demoStore.getDashboard(getDemoUserId());
      }
      throw new Error(extractErrorMessage(error, 'Failed to load dashboard.'));
    }
  },

  async getProfile() {
    if (isDemoSession()) return demoStore.getProfile(getDemoUserId());
    try {
      const { data } = await http.get('/profile');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getProfile(getDemoUserId());
      throw new Error(extractErrorMessage(error, 'Failed to load career profile.'));
    }
  },

  async updateProfile(payload) {
    if (isDemoSession()) return demoStore.updateProfile(getDemoUserId(), payload);
    try {
      const { data } = await http.put('/profile', payload);
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.updateProfile(getDemoUserId(), payload);
      throw new Error(extractErrorMessage(error, 'Failed to save career profile.'));
    }
  },

  async addAcquiredSkill(skill) {
    if (isDemoSession()) return demoStore.addSkill(getDemoUserId(), skill);
    try {
      const { data } = await http.post('/profile/skills/add', { skill });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.addSkill(getDemoUserId(), skill);
      throw new Error(extractErrorMessage(error, 'Failed to add skill to profile.'));
    }
  },

  async getAssessmentQuestions() {
    if (isDemoSession()) return demoStore.getQuestions();
    try {
      const { data } = await http.get('/assessments/questions');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getQuestions();
      throw new Error(extractErrorMessage(error, 'Failed to fetch assessment questions.'));
    }
  },

  async submitAssessment(category, answers) {
    if (isDemoSession()) return demoStore.submitAssessment(getDemoUserId(), category, answers);
    try {
      const { data } = await http.post('/assessments/submit', { category, answers });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.submitAssessment(getDemoUserId(), category, answers);
      throw new Error(extractErrorMessage(error, 'Failed to submit assessment.'));
    }
  },

  async getAssessmentHistory() {
    if (isDemoSession()) return demoStore.getAssessmentHistory(getDemoUserId());
    try {
      const { data } = await http.get('/assessments/history');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getAssessmentHistory(getDemoUserId());
      throw new Error(extractErrorMessage(error, 'Failed to load assessment history.'));
    }
  },

  async getRecommendations(refresh = false) {
    if (isDemoSession()) return demoStore.getRecommendations(getDemoUserId());
    try {
      if (refresh) {
        const { data } = await http.post('/ml/recommend', {});
        return data;
      }
      const { data } = await http.get('/recommendations');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getRecommendations(getDemoUserId());
      throw new Error(extractErrorMessage(error, 'Failed to load AI career recommendations.'));
    }
  },

  async getSkillGap(careerSlug = '') {
    if (isDemoSession()) return demoStore.getSkillGap(getDemoUserId(), careerSlug);
    try {
      const { data } = await http.get('/skill-gap', {
        params: careerSlug ? { careerSlug } : {},
      });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getSkillGap(getDemoUserId(), careerSlug);
      throw new Error(extractErrorMessage(error, 'Failed to analyze skill gaps.'));
    }
  },

  async getCourses(params = {}) {
    if (isDemoSession()) return demoStore.getCourses(getDemoUserId(), params);
    try {
      const { data } = await http.get('/courses', { params });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getCourses(getDemoUserId(), params);
      throw new Error(extractErrorMessage(error, 'Failed to load learning resources.'));
    }
  },

  async getRoadmap(careerSlug = '') {
    if (isDemoSession()) return demoStore.getRoadmap(getDemoUserId(), careerSlug);
    try {
      const { data } = await http.get('/roadmap', {
        params: careerSlug ? { careerSlug } : {},
      });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getRoadmap(getDemoUserId(), careerSlug);
      throw new Error(extractErrorMessage(error, 'Failed to load career roadmap.'));
    }
  },

  async toggleRoadmapMilestone(milestoneId, isCompleted) {
    if (isDemoSession()) return demoStore.toggleMilestone(getDemoUserId(), milestoneId, isCompleted);
    try {
      const { data } = await http.post('/roadmap/toggle', { milestoneId, isCompleted });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.toggleMilestone(getDemoUserId(), milestoneId, isCompleted);
      throw new Error(extractErrorMessage(error, 'Failed to save milestone progress.'));
    }
  },

  async getAdminOverview() {
    if (isDemoSession()) return demoStore.getAdminOverview();
    try {
      const { data } = await http.get('/admin/overview');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getAdminOverview();
      throw new Error(extractErrorMessage(error, 'Admin access required or failed to load metrics.'));
    }
  },

  async getAdminStudents(search = '') {
    if (isDemoSession()) return demoStore.getAdminStudents(search);
    try {
      const { data } = await http.get('/admin/students', {
        params: search ? { search } : {},
      });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getAdminStudents(search);
      throw new Error(extractErrorMessage(error, 'Failed to load registered students.'));
    }
  },

  async getAdminResources() {
    if (isDemoSession()) return demoStore.getAdminResources();
    try {
      const { data } = await http.get('/admin/resources');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getAdminResources();
      throw new Error(extractErrorMessage(error, 'Failed to load catalog resources.'));
    }
  },

  async addAdminResource(payload) {
    if (isDemoSession()) return demoStore.addAdminResource(payload);
    try {
      const { data } = await http.post('/admin/resources', payload);
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.addAdminResource(payload);
      throw new Error(extractErrorMessage(error, 'Failed to add learning resource.'));
    }
  },

  async deleteAdminResource(id) {
    if (isDemoSession()) return demoStore.deleteAdminResource(id);
    try {
      const { data } = await http.delete(`/admin/resources/${id}`);
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.deleteAdminResource(id);
      throw new Error(extractErrorMessage(error, 'Failed to delete learning resource.'));
    }
  },

  async getAgentMonitor() {
    if (isDemoSession()) return demoStore.getAgentMonitor(getDemoUserId());
    try {
      const { data } = await http.get('/agent/monitor');
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.getAgentMonitor(getDemoUserId());
      throw new Error(extractErrorMessage(error, 'Failed to load AI Agent monitoring report.'));
    }
  },

  async askAgentMentor(message) {
    if (isDemoSession()) return demoStore.askAgentMentor(getDemoUserId(), message);
    try {
      const { data } = await http.post('/agent/chat', { message });
      return data;
    } catch (error) {
      if (isNetworkFailure(error)) return demoStore.askAgentMentor(getDemoUserId(), message);
      throw new Error(extractErrorMessage(error, 'Failed to reach AI Career Mentor.'));
    }
  },
};
