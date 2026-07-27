// Storage Service - Local Storage & IndexedDB
import { STORAGE_KEYS } from './constants.js';

// Local Storage Wrapper
class StorageService {
  constructor() {
    this.isIndexedDBAvailable = 'indexedDB' in window;
    this.dbName = 'FormPollBuilderDB';
    this.dbVersion = 1;
    this.db = null;
  }

  // Initialize IndexedDB
  async initDB() {
    if (!this.isIndexedDBAvailable) return false;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(true);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains('forms')) {
          db.createObjectStore('forms', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('polls')) {
          db.createObjectStore('polls', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('responses')) {
          db.createObjectStore('responses', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('votes')) {
          db.createObjectStore('votes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  // Generic IDB Transaction
  async idbOperation(storeName, mode, operation) {
    if (!this.db) {
      await this.initDB();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], mode);
      const store = transaction.objectStore(storeName);
      const request = operation(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Local Storage Fallback Methods
  getFromLocalStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  saveToLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Forms CRUD
  async getForms() {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        return await this.idbOperation('forms', 'readonly', (store) => store.getAll());
      } catch (e) {
        return this.getFromLocalStorage(STORAGE_KEYS.FORMS) || [];
      }
    }
    return this.getFromLocalStorage(STORAGE_KEYS.FORMS) || [];
  }

  async saveForms(forms) {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        const transaction = this.db.transaction(['forms'], 'readwrite');
        const store = transaction.objectStore('forms');

        // Clear existing
        await new Promise((resolve, reject) => {
          const clearRequest = store.clear();
          clearRequest.onsuccess = resolve;
          clearRequest.onerror = reject;
        });

        // Add all forms
        for (const form of forms) {
          store.add(form);
        }
      } catch (e) {
        this.saveToLocalStorage(STORAGE_KEYS.FORMS, forms);
      }
    }
    this.saveToLocalStorage(STORAGE_KEYS.FORMS, forms);
  }

  async getForm(id) {
    const forms = await this.getForms();
    return forms.find(f => f.id === id);
  }

  async saveForm(form) {
    const forms = await this.getForms();
    const index = forms.findIndex(f => f.id === form.id);

    if (index > -1) {
      forms[index] = { ...form, updatedAt: new Date().toISOString() };
    } else {
      forms.push({ ...form, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }

    await this.saveForms(forms);
    return form;
  }

  async deleteForm(id) {
    const forms = await this.getForms();
    const filtered = forms.filter(f => f.id !== id);
    await this.saveForms(filtered);
  }

  // Polls CRUD
  async getPolls() {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        return await this.idbOperation('polls', 'readonly', (store) => store.getAll());
      } catch (e) {
        return this.getFromLocalStorage(STORAGE_KEYS.POLLS) || [];
      }
    }
    return this.getFromLocalStorage(STORAGE_KEYS.POLLS) || [];
  }

  async savePolls(polls) {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        const transaction = this.db.transaction(['polls'], 'readwrite');
        const store = transaction.objectStore('polls');

        await new Promise((resolve, reject) => {
          const clearRequest = store.clear();
          clearRequest.onsuccess = resolve;
          clearRequest.onerror = reject;
        });

        for (const poll of polls) {
          store.add(poll);
        }
      } catch (e) {
        this.saveToLocalStorage(STORAGE_KEYS.POLLS, polls);
      }
    }
    this.saveToLocalStorage(STORAGE_KEYS.POLLS, polls);
  }

  async getPoll(id) {
    const polls = await this.getPolls();
    return polls.find(p => p.id === id);
  }

  async savePoll(poll) {
    const polls = await this.getPolls();
    const index = polls.findIndex(p => p.id === poll.id);

    if (index > -1) {
      polls[index] = { ...poll, updatedAt: new Date().toISOString() };
    } else {
      polls.push({ ...poll, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }

    await this.savePolls(polls);
    return poll;
  }

  async deletePoll(id) {
    const polls = await this.getPolls();
    const filtered = polls.filter(p => p.id !== id);
    await this.savePolls(filtered);
  }

  // Responses CRUD
  async getResponses() {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        return await this.idbOperation('responses', 'readonly', (store) => store.getAll());
      } catch (e) {
        return this.getFromLocalStorage(STORAGE_KEYS.RESPONSES) || [];
      }
    }
    return this.getFromLocalStorage(STORAGE_KEYS.RESPONSES) || [];
  }

  async saveResponses(responses) {
    this.saveToLocalStorage(STORAGE_KEYS.RESPONSES, responses);

    if (this.isIndexedDBAvailable && this.db) {
      try {
        const transaction = this.db.transaction(['responses'], 'readwrite');
        const store = transaction.objectStore('responses');
        await new Promise((resolve, reject) => {
          const clearRequest = store.clear();
          clearRequest.onsuccess = resolve;
          clearRequest.onerror = reject;
        });
        for (const response of responses) {
          store.add(response);
        }
      } catch (e) { }
    }
  }

  async getResponsesByForm(formId) {
    const responses = await this.getResponses();
    return responses.filter(r => r.formId === formId);
  }

  async saveResponse(response) {
    const responses = await this.getResponses();
    responses.push({
      ...response,
      id: this.generateId(),
      submittedAt: new Date().toISOString()
    });
    await this.saveResponses(responses);
  }

  async deleteResponse(id) {
    const responses = await this.getResponses();
    const filtered = responses.filter(r => r.id !== id);
    await this.saveResponses(filtered);
  }

  // Votes CRUD
  async getVotes() {
    if (this.isIndexedDBAvailable && this.db) {
      try {
        return await this.idbOperation('votes', 'readonly', (store) => store.getAll());
      } catch (e) {
        return this.getFromLocalStorage(STORAGE_KEYS.VOTES) || [];
      }
    }
    return this.getFromLocalStorage(STORAGE_KEYS.VOTES) || [];
  }

  async saveVotes(votes) {
    this.saveToLocalStorage(STORAGE_KEYS.VOTES, votes);

    if (this.isIndexedDBAvailable && this.db) {
      try {
        const transaction = this.db.transaction(['votes'], 'readwrite');
        const store = transaction.objectStore('votes');
        await new Promise((resolve, reject) => {
          const clearRequest = store.clear();
          clearRequest.onsuccess = resolve;
          clearRequest.onerror = reject;
        });
        for (const vote of votes) {
          store.add(vote);
        }
      } catch (e) { }
    }
  }

  async getVotesByPoll(pollId) {
    const votes = await this.getVotes();
    return votes.filter(v => v.pollId === pollId);
  }

  async saveVote(vote) {
    const votes = await this.getVotes();
    votes.push({
      ...vote,
      id: this.generateId(),
      votedAt: new Date().toISOString()
    });
    await this.saveVotes(votes);
  }

  async hasVoted(pollId) {
    const votes = await this.getVotes();
    return votes.some(v => v.pollId === pollId);
  }

  // Settings
  getSettings() {
    return this.getFromLocalStorage(STORAGE_KEYS.SETTINGS) || {
      theme: 'light',
      darkMode: false
    };
  }

  saveSettings(settings) {
    this.saveToLocalStorage(STORAGE_KEYS.SETTINGS, settings);
  }

  getTheme() {
    return this.getFromLocalStorage(STORAGE_KEYS.THEME) || 'light';
  }

  setTheme(theme) {
    this.saveToLocalStorage(STORAGE_KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  getUserRole() {
    return this.getFromLocalStorage(STORAGE_KEYS.USER_ROLE) || 'admin';
  }

  setUserRole(role) {
    this.saveToLocalStorage(STORAGE_KEYS.USER_ROLE, role);
  }

  // Utility Methods
  generateId() {
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Clear All Data
  async clearAll() {
    localStorage.removeItem(STORAGE_KEYS.FORMS);
    localStorage.removeItem(STORAGE_KEYS.POLLS);
    localStorage.removeItem(STORAGE_KEYS.RESPONSES);
    localStorage.removeItem(STORAGE_KEYS.VOTES);

    if (this.isIndexedDBAvailable && this.db) {
      try {
        const storeNames = ['forms', 'polls', 'responses', 'votes'];
        for (const name of storeNames) {
          const transaction = this.db.transaction([name], 'readwrite');
          const store = transaction.objectStore(name);
          await new Promise((resolve) => {
            const request = store.clear();
            request.onsuccess = resolve;
            request.onerror = resolve;
          });
        }
      } catch (e) { }
    }
  }

  // Export Data
  async exportData() {
    return {
      forms: await this.getForms(),
      polls: await this.getPolls(),
      responses: await this.getResponses(),
      votes: await this.getVotes(),
      exportedAt: new Date().toISOString()
    };
  }

  // Import Data
  async importData(data) {
    if (data.forms) await this.saveForms(data.forms);
    if (data.polls) await this.savePolls(data.polls);
    if (data.responses) await this.saveResponses(data.responses);
    if (data.votes) await this.saveVotes(data.votes);
  }

  // Initialize DB on creation
  async init() {
    try {
      await this.initDB();
    } catch (e) {
      console.log('Using localStorage fallback');
    }
  }
}

// Export singleton instance
export const storage = new StorageService();
export default storage;
