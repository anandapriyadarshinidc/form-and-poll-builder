// Utility Functions

import { storage } from './storage.js';
import { STATUS, SORT_OPTIONS } from './constants.js';

// Generate unique ID
export function generateId() {
  return storage.generateId();
}

// Format Date
export function formatDate(dateString, options = {}) {
  const date = new Date(dateString);
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options
  };
  return date.toLocaleDateString('en-US', defaultOptions);
}

// Format Date Time
export function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Relative Time
export function getRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return formatDate(dateString);
}

// Debounce Function
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Throttle Function
export function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Deep Clone
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Capitalize First Letter
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Slugify
export function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Truncate Text
export function truncate(str, length = 100) {
  if (!str || str.length <= length) return str;
  return str.slice(0, length) + '...';
}

// Get Stats
export async function getStats() {
  const forms = await storage.getForms();
  const polls = await storage.getPolls();
  const responses = await storage.getResponses();
  const votes = await storage.getVotes();

  const activeForms = forms.filter(f => f.status === STATUS.ACTIVE);
  const activePolls = polls.filter(p => p.status === STATUS.ACTIVE);

  // Most submitted form
  const formResponseCounts = {};
  responses.forEach(r => {
    formResponseCounts[r.formId] = (formResponseCounts[r.formId] || 0) + 1;
  });

  let mostSubmittedForm = null;
  let maxResponses = 0;
  for (const formId in formResponseCounts) {
    if (formResponseCounts[formId] > maxResponses) {
      maxResponses = formResponseCounts[formId];
      mostSubmittedForm = forms.find(f => f.id === formId);
    }
  }

  // Highest voted poll
  const pollVoteCounts = {};
  votes.forEach(v => {
    pollVoteCounts[v.pollId] = (pollVoteCounts[v.pollId] || 0) + 1;
  });

  let highestVotedPoll = null;
  let maxVotes = 0;
  for (const pollId in pollVoteCounts) {
    if (pollVoteCounts[pollId] > maxVotes) {
      maxVotes = pollVoteCounts[pollId];
      highestVotedPoll = polls.find(p => p.id === pollId);
    }
  }

  // Most active category
  const categoryCounts = {};
  [...forms, ...polls].forEach(item => {
    if (item.category) {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    }
  });

  let mostActiveCategory = null;
  let maxCategoryCount = 0;
  for (const category in categoryCounts) {
    if (categoryCounts[category] > maxCategoryCount) {
      maxCategoryCount = categoryCounts[category];
      mostActiveCategory = category;
    }
  }

  return {
    totalForms: forms.length,
    totalPolls: polls.length,
    activeForms: activeForms.length,
    activePolls: activePolls.length,
    totalResponses: responses.length,
    totalVotes: votes.length,
    mostSubmittedForm: mostSubmittedForm ? mostSubmittedForm.name : null,
    mostSubmittedFormCount: maxResponses,
    highestVotedPoll: highestVotedPoll ? highestVotedPoll.question : null,
    highestVotedPollCount: maxVotes,
    mostActiveCategory,
    inactiveForms: forms.length - activeForms.length,
    inactivePolls: polls.length - activePolls.length
  };
}

// Sort Items
export function sortItems(items, sortBy, order = 'desc') {
  const sorted = [...items];

  switch (sortBy) {
    case SORT_OPTIONS.NEWEST:
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case SORT_OPTIONS.OLDEST:
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      break;
    case SORT_OPTIONS.MOST_RESPONSES:
      sorted.sort((a, b) => (b.responses?.length || 0) - (a.responses?.length || 0));
      break;
    case SORT_OPTIONS.ALPHABETICAL:
      sorted.sort((a, b) => (a.name || a.question || '').localeCompare(b.name || b.question || ''));
      break;
    default:
      break;
  }

  return order === 'asc' ? sorted.reverse() : sorted;
}

// Filter Items
export function filterItems(items, filters) {
  let filtered = [...items];

  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(item => {
      const name = (item.name || item.question || '').toLowerCase();
      const description = (item.description || '').toLowerCase();
      return name.includes(search) || description.includes(search);
    });
  }

  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter(item => item.status === filters.status);
  }

  if (filters.category && filters.category !== 'all') {
    filtered = filtered.filter(item => item.category === filters.category);
  }

  return filtered;
}

// Paginate
export function paginate(items, page = 1, perPage = 10) {
  const start = (page - 1) * perPage;
  const end = start + perPage;
  return {
    items: items.slice(start, end),
    total: items.length,
    totalPages: Math.ceil(items.length / perPage),
    currentPage: page,
    hasMore: end < items.length
  };
}

// Calculate Percentage
export function calculatePercentage(value, total) {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

// Get Poll Results
export async function getPollResults(pollId) {
  const poll = await storage.getPoll(pollId);
  const votes = await storage.getVotesByPoll(pollId);

  if (!poll) return null;

  const totalVotes = votes.length;
  const optionVotes = {};

  poll.options.forEach(option => {
    optionVotes[option.id] = 0;
  });

  votes.forEach(vote => {
    if (Array.isArray(vote.optionIds)) {
      vote.optionIds.forEach(optionId => {
        if (optionVotes.hasOwnProperty(optionId)) {
          optionVotes[optionId]++;
        }
      });
    } else if (vote.optionId && optionVotes.hasOwnProperty(vote.optionId)) {
      optionVotes[vote.optionId]++;
    }
  });

  const results = poll.options.map((option, index) => ({
    option: option,
    votes: optionVotes[option.id],
    percentage: calculatePercentage(optionVotes[option.id], totalVotes),
    gradient: `gradient-${(index % 6) + 1}`
  }));

  return {
    poll,
    totalVotes,
    results
  };
}

// Escape HTML
export function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Download CSV
export function downloadCSV(data, filename) {
  if (!data || !data.length) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Download JSON
export function downloadJSON(data, filename) {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Read JSON File
export function readJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

// Get Month Name
export function getMonthNames() {
  return [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
}

// Get Activity Icon Type
export function getActivityIconType(type) {
  const icons = {
    form_created: 'form',
    form_updated: 'form',
    form_deleted: 'form',
    poll_created: 'poll',
    poll_updated: 'poll',
    poll_deleted: 'poll',
    response_submitted: 'response',
    vote_submitted: 'vote'
  };
  return icons[type] || 'form';
}

// Generate Recent Activity
export async function getRecentActivity(limit = 10) {
  const forms = await storage.getForms();
  const polls = await storage.getPolls();
  const responses = await storage.getResponses();
  const votes = await storage.getVotes();

  const activities = [];

  // Add form activities
  forms.forEach(form => {
    activities.push({
      type: 'form_created',
      title: `Form "${form.name}" created`,
      timestamp: form.createdAt,
      icon: 'form'
    });
  });

  // Add poll activities
  polls.forEach(poll => {
    activities.push({
      type: 'poll_created',
      title: `Poll "${truncate(poll.question, 40)}" created`,
      timestamp: poll.createdAt,
      icon: 'poll'
    });
  });

  // Add response activities
  responses.slice(-5).forEach(response => {
    const form = forms.find(f => f.id === response.formId);
    activities.push({
      type: 'response_submitted',
      title: `Response submitted for "${form?.name || 'Unknown'}"`,
      timestamp: response.submittedAt,
      icon: 'response'
    });
  });

  // Add vote activities
  votes.slice(-5).forEach(vote => {
    const poll = polls.find(p => p.id === vote.pollId);
    activities.push({
      type: 'vote_submitted',
      title: `Vote submitted for "${truncate(poll?.question || 'Unknown', 40)}"`,
      timestamp: vote.votedAt,
      icon: 'vote'
    });
  });

  // Sort by timestamp and limit
  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
}

// Reorder Array (for drag and drop)
export function reorderArray(array, fromIndex, toIndex) {
  const result = [...array];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
}

// Check if element is in viewport
export function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

// Smooth scroll to element
export function scrollToElement(element, offset = 100) {
  const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

// Copy to clipboard
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}
