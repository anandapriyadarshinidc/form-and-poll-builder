// User Portal Application
import { storage } from './storage.js';
import { STATUS, DEFAULT_CATEGORIES, TOAST_TYPES, FIELD_TYPES } from './constants.js';
import {
  formatDate,
  truncate,
  filterItems,
  getPollResults,
  calculatePercentage
} from './utils.js';
import {
  showToast,
  createIcon,
  createEmptyState
} from './components.js';
import { validateForm, validatePollVote } from './validation.js';

// State
let currentPage = 'forms';
let currentForm = null;
let currentPoll = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  initializeNavigation();
  initializeTheme();

  storage.init().then(() => {
    loadForms();
  }).catch(console.error);

  lucide.createIcons();
});

// Initialize Application
function initializeApp() {
  // Populate category filters
  const formsCategoryFilter = document.getElementById('formsCategoryFilter');
  const pollsCategoryFilter = document.getElementById('pollsCategoryFilter');

  DEFAULT_CATEGORIES.forEach(category => {
    formsCategoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
    pollsCategoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
  });

  // Event Listeners
  document.getElementById('formsSearch')?.addEventListener('input', debounce(loadForms, 300));
  document.getElementById('pollsSearch')?.addEventListener('input', debounce(loadPolls, 300));
  document.getElementById('formsCategoryFilter')?.addEventListener('change', loadForms);
  document.getElementById('pollsCategoryFilter')?.addEventListener('change', loadPolls);
  document.getElementById('backToForms')?.addEventListener('click', () => navigateTo('forms'));
  document.getElementById('backToPolls')?.addEventListener('click', () => navigateTo('polls'));
}

// Navigation
function initializeNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      navigateTo(page);
    });
  });

  // Sidebar toggle for mobile
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  sidebarToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    sidebarOverlay.classList.toggle('active');
  });

  sidebarOverlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
  });
}

function navigateTo(page) {
  // Update nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  // Update page title
  const titles = {
    forms: 'Forms',
    polls: 'Polls'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  // Show/hide pages
  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.add('hidden');
  });

  if (page === 'forms' || page === 'polls') {
    document.getElementById(`${page}Page`)?.classList.remove('hidden');
  } else if (page === 'formDetail') {
    document.getElementById('formDetailPage')?.classList.remove('hidden');
  } else if (page === 'pollDetail') {
    document.getElementById('pollDetailPage')?.classList.remove('hidden');
  }

  currentPage = page;

  // Load data
  if (page === 'forms') loadForms();
  else if (page === 'polls') loadPolls();

  lucide.createIcons();
}

// Theme
function initializeTheme() {
  const savedTheme = storage.getTheme();
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  storage.setTheme(newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const icon = theme === 'dark' ? 'sun' : 'moon';
  document.getElementById('themeToggle').innerHTML = `<i data-lucide="${icon}" style="width: 18px; height: 18px;"></i>`;
  lucide.createIcons();
}

// Forms
async function loadForms() {
  const forms = await storage.getForms();
  const responses = await storage.getResponses();
  const container = document.getElementById('formsContainer');

  // Filter active forms only
  let activeForms = forms.filter(f => f.status === STATUS.ACTIVE);

  // Apply filters
  const search = document.getElementById('formsSearch')?.value || '';
  const category = document.getElementById('formsCategoryFilter')?.value || 'all';
  activeForms = filterItems(activeForms, { search, category });

  // Update count
  document.getElementById('activeFormsCount').textContent = activeForms.length;

  if (activeForms.length === 0) {
    container.innerHTML = createEmptyState({
      icon: 'file-text',
      title: 'No forms available',
      message: 'There are no active forms at the moment. Check back later!'
    });
    return;
  }

  container.innerHTML = activeForms.map(form => {
    const formResponses = responses.filter(r => r.formId === form.id);
    return `
      <div class="glass-card p-6 cursor-pointer" onclick="openForm('${form.id}')">
        <div class="flex justify-between items-start mb-4">
          <span class="badge badge-primary">${escapeHtml(form.category)}</span>
          <span class="text-sm text-muted">${form.fields?.length || 0} fields</span>
        </div>
        <h3 class="font-semibold text-lg mb-2">${escapeHtml(form.name)}</h3>
        <p class="text-secondary text-sm mb-4">${escapeHtml(truncate(form.description, 80) || 'No description')}</p>
        <div class="flex justify-between items-center">
          <span class="text-xs text-muted">Created ${formatDate(form.createdAt)}</span>
          <span class="text-xs text-muted">${formResponses.length} responses</span>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// Polls
async function loadPolls() {
  const polls = await storage.getPolls();
  const votes = await storage.getVotes();
  const container = document.getElementById('pollsContainer');

  // Filter active polls only
  let activePolls = polls.filter(p => p.status === STATUS.ACTIVE);

  // Apply filters
  const search = document.getElementById('pollsSearch')?.value || '';
  const category = document.getElementById('pollsCategoryFilter')?.value || 'all';
  activePolls = filterItems(activePolls, { search, category });

  // Update count
  document.getElementById('activePollsCount').textContent = activePolls.length;

  if (activePolls.length === 0) {
    container.innerHTML = createEmptyState({
      icon: 'vote',
      title: 'No polls available',
      message: 'There are no active polls at the moment. Check back later!'
    });
    return;
  }

  const pollCards = await Promise.all(activePolls.map(async poll => {
    const pollVotes = votes.filter(v => v.pollId === poll.id);
    const hasVoted = await storage.hasVoted(poll.id);

    return `
      <div class="poll-card">
        <div class="poll-card-header">
          <span class="poll-category">${escapeHtml(poll.category)}</span>
        </div>
        <h3 class="poll-question">${escapeHtml(poll.question)}</h3>
        <p class="poll-description">${escapeHtml(truncate(poll.description, 80) || '')}</p>
        <div class="poll-meta">
          <span class="poll-meta-item">
            ${createIcon('users', 14)}
            ${pollVotes.length} votes
          </span>
          <span class="poll-meta-item">
            ${createIcon('calendar', 14)}
            ${formatDate(poll.createdAt)}
          </span>
        </div>
        <div class="poll-card-actions mt-4">
          <button class="btn ${hasVoted ? 'btn-secondary' : 'btn-primary'} w-full" onclick="openPoll('${poll.id}')">
            ${hasVoted ? 'View Results' : 'Vote Now'}
          </button>
        </div>
      </div>
    `;
  }));

  container.innerHTML = pollCards.join('');
  lucide.createIcons();
}

// Form Detail
window.openForm = async (id) => {
  const form = await storage.getForm(id);
  if (!form) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'Form not found' });
    return;
  }

  currentForm = form;

  // Check if user already submitted (for single submission)
  const responses = await storage.getResponsesByForm(form.id);
  const hasSubmitted = form.submissionType === 'single' && responses.length > 0;

  const container = document.getElementById('formDetailContainer');
  container.innerHTML = `
    <div class="poll-voting-header">
      <span class="badge badge-primary">${escapeHtml(form.category)}</span>
      <h2 class="poll-voting-question">${escapeHtml(form.name)}</h2>
      <p class="text-secondary">${escapeHtml(form.description || '')}</p>
      <p class="text-sm text-muted mt-2">
        ${form.submissionType === 'single' ? 'Single submission only' : 'Multiple submissions allowed'}
      </p>
    </div>
    <div class="poll-voting-body">
      <form id="dynamicForm">
        ${form.fields.map(field => renderField(field)).join('')}
      </form>
    </div>
    <div class="poll-voting-footer">
      <span class="text-sm text-muted">${form.fields.length} fields</span>
      ${hasSubmitted ? `
        <div class="alert alert-warning flex items-center gap-2">
          ${createIcon('alert-circle', 18)}
          <span>You have already submitted this form</span>
        </div>
      ` : `
        <button class="btn btn-primary btn-lg" id="submitFormBtn">
          Submit Form
        </button>
      `}
    </div>
  `;

  if (!hasSubmitted) {
    document.getElementById('submitFormBtn')?.addEventListener('click', submitForm);
  }

  navigateTo('formDetail');
  lucide.createIcons();
};

function renderField(field) {
  const required = field.required ? '<span class="required">*</span>' : '';
  const requiredAttr = field.required ? 'required' : '';

  let fieldHTML = '';

  switch (field.type) {
    case FIELD_TYPES.TEXT:
    case FIELD_TYPES.EMAIL:
    case FIELD_TYPES.PASSWORD:
    case FIELD_TYPES.PHONE:
    case FIELD_TYPES.URL:
    case FIELD_TYPES.NUMBER:
      fieldHTML = `
        <input
          type="${field.type}"
          id="${field.id}"
          name="${field.id}"
          placeholder="${escapeHtml(field.placeholder || '')}"
          ${requiredAttr}
          ${field.minValue ? `min="${field.minValue}"` : ''}
          ${field.maxValue ? `max="${field.maxValue}"` : ''}
        >
      `;
      break;

    case FIELD_TYPES.DATE:
      fieldHTML = `
        <input
          type="date"
          id="${field.id}"
          name="${field.id}"
          ${requiredAttr}
        >
      `;
      break;

    case FIELD_TYPES.TEXTAREA:
      fieldHTML = `
        <textarea
          id="${field.id}"
          name="${field.id}"
          placeholder="${escapeHtml(field.placeholder || '')}"
          rows="4"
          ${requiredAttr}
        ></textarea>
      `;
      break;

    case FIELD_TYPES.DROPDOWN:
      fieldHTML = `
        <select id="${field.id}" name="${field.id}" ${requiredAttr}>
          <option value="">Select an option</option>
          ${field.options?.map(opt => `
            <option value="${escapeHtml(opt.value)}">${escapeHtml(opt.text)}</option>
          `).join('')}
        </select>
      `;
      break;

    case FIELD_TYPES.RADIO:
      fieldHTML = `
        <div class="flex flex-col gap-2">
          ${field.options?.map(opt => `
            <label class="radio-wrapper">
              <input type="radio" name="${field.id}" value="${escapeHtml(opt.value)}" ${requiredAttr}>
              <span>${escapeHtml(opt.text)}</span>
            </label>
          `).join('')}
        </div>
      `;
      break;

    case FIELD_TYPES.CHECKBOX:
      if (field.options && field.options.length > 0) {
        fieldHTML = `
          <div class="flex flex-col gap-2">
            ${field.options?.map(opt => `
              <label class="checkbox-wrapper">
                <input type="checkbox" name="${field.id}" value="${escapeHtml(opt.value)}">
                <span>${escapeHtml(opt.text)}</span>
              </label>
            `).join('')}
          </div>
        `;
      } else {
        fieldHTML = `
          <label class="checkbox-wrapper">
            <input type="checkbox" id="${field.id}" name="${field.id}" ${requiredAttr}>
            <span>${escapeHtml(field.label)}</span>
          </label>
        `;
      }
      break;
  }

  return `
    <div class="form-group mb-4 preview-field">
      <label class="form-label" for="${field.id}">
        ${escapeHtml(field.label)}${required}
      </label>
      ${fieldHTML}
      ${field.helpText ? `<p class="form-hint">${escapeHtml(field.helpText)}</p>` : ''}
    </div>
  `;
}

async function submitForm() {
  if (currentForm.submissionType === 'single') {
    const existingResponses = await storage.getResponsesByForm(currentForm.id);
    if (existingResponses.length > 0) {
      showToast({ type: TOAST_TYPES.ERROR, message: 'You have already submitted this form' });
      await openForm(currentForm.id);
      return;
    }
  }

  const submitButton = document.getElementById('submitFormBtn');
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
  }

  const formData = new FormData(document.getElementById('dynamicForm'));
  const data = {};

  // Collect form data
  currentForm.fields.forEach(field => {
    if (field.type === FIELD_TYPES.CHECKBOX && field.options) {
      // Multiple checkboxes
      const values = formData.getAll(field.id);
      data[field.id] = values;
    } else if (field.type === FIELD_TYPES.CHECKBOX) {
      // Single checkbox
      data[field.id] = formData.has(field.id);
    } else {
      data[field.id] = formData.get(field.id);
    }
  });

  // Validate
  const { isValid, errors } = validateForm(data, currentForm.fields);

  if (!isValid) {
    const errorMessages = Object.values(errors).flat().join(', ');
    showToast({ type: TOAST_TYPES.ERROR, message: errorMessages });
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Form';
    }
    return;
  }

  // Save response
  await storage.saveResponse({
    formId: currentForm.id,
    data
  });

  showToast({ type: TOAST_TYPES.SUCCESS, title: 'Success', message: 'Form submitted successfully!' });

  // Update counts
  await loadForms();
  await openForm(currentForm.id);
}

// Poll Detail
window.openPoll = async (id) => {
  const poll = await storage.getPoll(id);
  if (!poll) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'Poll not found' });
    return;
  }

  currentPoll = poll;
  const hasVoted = await storage.hasVoted(poll.id);
  const results = await getPollResults(poll.id);

  const container = document.getElementById('pollDetailContainer');

  if (hasVoted) {
    // Show results only
    container.innerHTML = `
      <div class="poll-voting-header">
        <span class="badge badge-success">Results</span>
        <h2 class="poll-voting-question">${escapeHtml(poll.question)}</h2>
        <p class="text-secondary">${escapeHtml(poll.description || '')}</p>
      </div>
      <div class="poll-voting-body">
        <div class="poll-total-votes mb-6">
          <div class="poll-total-votes-item">
            <div class="poll-total-votes-number">${results.totalVotes}</div>
            <div class="poll-total-votes-label">Total Votes</div>
          </div>
        </div>
        <div class="poll-results">
          ${results.results.map((result, index) => `
            <div class="poll-result-option mb-4">
              <div class="poll-result-label">
                <span class="poll-result-text">
                  ${escapeHtml(result.option.text)}
                  ${result.votes === Math.max(...results.results.map(r => r.votes)) && result.votes > 0
                    ? '<span class="poll-winner-badge"><i data-lucide="trophy" style="width:12px;height:12px;"></i> Leading</span>'
                    : ''}
                </span>
                <span class="poll-result-stats">
                  ${result.votes} votes • ${result.percentage}%
                </span>
              </div>
              <div class="poll-result-bar">
                <div class="poll-result-fill ${result.gradient}" style="width: ${result.percentage}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="poll-voting-footer">
        <span class="text-sm text-muted">You have already voted</span>
      </div>
    `;
  } else {
    // Show voting form
    const inputType = poll.votingType === 'single' ? 'radio' : 'checkbox';

    container.innerHTML = `
      <div class="poll-voting-header">
        <span class="badge badge-primary">${escapeHtml(poll.category)}</span>
        <h2 class="poll-voting-question">${escapeHtml(poll.question)}</h2>
        <p class="text-secondary">${escapeHtml(poll.description || '')}</p>
        <p class="text-sm text-muted mt-2">
          ${poll.votingType === 'single' ? 'Select one option' : 'Select multiple options'}
        </p>
      </div>
      <div class="poll-voting-body">
        <form id="dynamicPollForm">
          <div class="poll-options">
            ${poll.options.map(option => `
              <div class="poll-option" onclick="selectPollOption(this, '${inputType}')">
                <div class="poll-option-input">
                  <input
                    type="${inputType}"
                    name="pollOptions"
                    value="${escapeHtml(option.id)}"
                    id="option_${option.id}"
                  >
                  <label for="option_${option.id}" class="poll-option-label">${escapeHtml(option.text)}</label>
                </div>
              </div>
            `).join('')}
          </div>
        </form>
      </div>
      <div class="poll-voting-footer">
        <span class="text-sm text-muted">${poll.options.length} options</span>
        <button class="btn btn-primary btn-lg" id="submitVoteBtn">
          Submit Vote
        </button>
      </div>
    `;

    document.getElementById('submitVoteBtn')?.addEventListener('click', submitVote);
  }

  navigateTo('pollDetail');
  lucide.createIcons();
};

window.selectPollOption = (element, inputType) => {
  const input = element.querySelector('input');

  if (inputType === 'radio') {
    // Deselect all others
    document.querySelectorAll('.poll-option').forEach(opt => {
      opt.classList.remove('selected');
    });
    element.classList.add('selected');
    input.checked = true;
  } else {
    element.classList.toggle('selected');
    input.checked = !input.checked;
  }
};

async function submitVote() {
  const formData = new FormData(document.getElementById('dynamicPollForm'));
  const selectedOptions = formData.getAll('pollOptions');

  // Validate
  const errors = validatePollVote(selectedOptions, currentPoll);
  if (errors.length > 0) {
    showToast({ type: TOAST_TYPES.ERROR, message: errors[0] });
    return;
  }

  // Save vote
  const voteData = {
    pollId: currentPoll.id,
    optionId: currentPoll.votingType === 'single' ? selectedOptions[0] : null,
    optionIds: currentPoll.votingType === 'multiple' ? selectedOptions : null
  };

  await storage.saveVote(voteData);

  showToast({ type: TOAST_TYPES.SUCCESS, title: 'Success', message: 'Vote submitted successfully!' });

  // Show results
  openPoll(currentPoll.id);

  // Update counts
  loadPolls();
}

// Utility Functions
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
