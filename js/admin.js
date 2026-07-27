// Admin Dashboard Application
import { storage } from './storage.js';
import {
  STATUS,
  DEFAULT_CATEGORIES,
  FIELD_TYPES,
  FIELD_TYPE_LABELS,
  SUBMISSION_TYPES,
  VOTING_TYPES,
  TOAST_TYPES
} from './constants.js';
import {
  generateId,
  formatDate,
  getRelativeTime,
  getStats,
  sortItems,
  filterItems,
  truncate,
  downloadJSON,
  downloadCSV,
  getPollResults
} from './utils.js';
import {
  showToast,
  createConfirmDialog,
  createIcon,
  createEmptyState
} from './components.js';

// State
let currentPage = 'dashboard';
let currentForm = null;
let currentPoll = null;
let currentFieldIndex = null;
let formFields = [];
let pollOptions = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  initializeNavigation();
  initializeModals();
  initializeTheme();

  storage.init().then(() => {
    loadDashboard();
  }).catch(console.error);

  lucide.createIcons();
});

// Initialize Application
function initializeApp() {
  // Populate category options
  const formCategoryOptions = document.getElementById('formCategoryOptions');
  const pollCategoryOptions = document.getElementById('pollCategoryOptions');
  const formsCategoryFilter = document.getElementById('formsCategoryFilter');
  const pollsCategoryFilter = document.getElementById('pollsCategoryFilter');

  DEFAULT_CATEGORIES.forEach(category => {
    formCategoryOptions.innerHTML += `<option value="${category}">${category}</option>`;
    pollCategoryOptions.innerHTML += `<option value="${category}">${category}</option>`;
    formsCategoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
    pollsCategoryFilter.innerHTML += `<option value="${category}">${category}</option>`;
  });

  // Initialize field types grid
  initializeFieldTypesGrid();

  // Event Listeners
  document.getElementById('createFormBtn')?.addEventListener('click', () => openFormBuilder());
  document.getElementById('createPollBtn')?.addEventListener('click', () => openPollBuilder());
  document.getElementById('quickCreateForm')?.addEventListener('click', () => openFormBuilder());
  document.getElementById('quickCreatePoll')?.addEventListener('click', () => openPollBuilder());
  document.getElementById('globalSearch')?.addEventListener('input', handleGlobalSearch);
  document.getElementById('formsStatusFilter')?.addEventListener('change', loadForms);
  document.getElementById('formsCategoryFilter')?.addEventListener('change', loadForms);
  document.getElementById('pollsStatusFilter')?.addEventListener('change', loadPolls);
  document.getElementById('pollsCategoryFilter')?.addEventListener('change', loadPolls);
  document.getElementById('saveFormBtn')?.addEventListener('click', saveForm);
  document.getElementById('savePollBtn')?.addEventListener('click', savePoll);
  document.getElementById('saveFieldBtn')?.addEventListener('click', saveField);
  document.getElementById('addFieldBtn')?.addEventListener('click', () => openFieldEditor());
  document.getElementById('addFieldOption')?.addEventListener('click', addFieldOption);
  document.getElementById('addPollOption')?.addEventListener('click', addPollOption);
  document.getElementById('exportData')?.addEventListener('click', exportAllData);
  document.getElementById('exportAllBtn')?.addEventListener('click', exportAllData);
  document.getElementById('clearDataBtn')?.addEventListener('click', clearAllData);
  document.getElementById('refreshBtn')?.addEventListener('click', () => loadDashboard());
  document.getElementById('exportResponses')?.addEventListener('click', exportResponses);
  document.getElementById('exportVotes')?.addEventListener('click', exportVotes);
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
    dashboard: 'Dashboard',
    forms: 'Forms',
    polls: 'Polls',
    responses: 'Responses',
    votes: 'Votes',
    settings: 'Settings'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  // Show/hide pages
  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.add('hidden');
  });
  document.getElementById(`${page}Page`)?.classList.remove('hidden');

  currentPage = page;

  // Load page data
  switch (page) {
    case 'dashboard':
      loadDashboard();
      break;
    case 'forms':
      loadForms();
      break;
    case 'polls':
      loadPolls();
      break;
    case 'responses':
      loadResponses();
      break;
    case 'votes':
      loadVotes();
      break;
  }

  lucide.createIcons();
}

// Theme
function initializeTheme() {
  const savedTheme = storage.getTheme();
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
  document.getElementById('lightThemeBtn')?.addEventListener('click', () => setTheme('light'));
  document.getElementById('darkThemeBtn')?.addEventListener('click', () => setTheme('dark'));
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = current === 'light' ? 'dark' : 'light';
  setTheme(newTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  storage.setTheme(theme);
  updateThemeIcon(theme);
}

function updateThemeIcon(theme) {
  const icon = theme === 'dark' ? 'sun' : 'moon';
  document.getElementById('themeToggle').innerHTML = `<i data-lucide="${icon}" style="width: 18px; height: 18px;"></i>`;
  lucide.createIcons();
}

// Modals
function initializeModals() {
  // Close modals
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.classList.remove('active');
      });
    });
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    lucide.createIcons();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

// Dashboard
async function loadDashboard() {
  const stats = await getStats();

  // Update stats
  document.getElementById('statTotalForms').textContent = stats.totalForms;
  document.getElementById('statTotalPolls').textContent = stats.totalPolls;
  document.getElementById('statActiveForms').textContent = stats.activeForms;
  document.getElementById('statTotalResponses').textContent = stats.totalResponses;

  // Update counts
  document.getElementById('formsCount').textContent = stats.totalForms;
  document.getElementById('pollsCount').textContent = stats.totalPolls;
  document.getElementById('responsesCount').textContent = stats.totalResponses;
  document.getElementById('votesCount').textContent = stats.totalVotes;

  // Top performers
  document.getElementById('topForm').textContent = stats.mostSubmittedForm || '-';
  document.getElementById('topPoll').textContent = stats.highestVotedPoll ? truncate(stats.highestVotedPoll, 40) : '-';
  document.getElementById('topCategory').textContent = stats.mostActiveCategory || '-';

  // Recent activity
  const activityContainer = document.getElementById('recentActivity');
  const activities = await getRecentActivity(10);

  if (activities.length > 0) {
    activityContainer.innerHTML = activities.map(activity => `
      <div class="activity-item">
        <div class="activity-icon ${activity.icon}">
          ${createIcon(getActivityIcon(activity.icon), 18)}
        </div>
        <div class="activity-content">
          <div class="activity-text">${activity.title}</div>
          <div class="activity-time">${getRelativeTime(activity.timestamp)}</div>
        </div>
      </div>
    `).join('');
  } else {
    activityContainer.innerHTML = createEmptyState({
      icon: 'activity',
      title: 'No recent activity',
      message: 'Activity will appear here as you create forms and polls.'
    });
  }

  lucide.createIcons();
}

function getActivityIcon(type) {
  const icons = {
    form: 'file-text',
    poll: 'vote',
    response: 'inbox',
    vote: 'bar-chart-2'
  };
  return icons[type] || 'circle';
}

// Forms
async function loadForms() {
  const forms = await storage.getForms();
  const responses = await storage.getResponses();
  const tbody = document.getElementById('formsTableBody');

  const statusFilter = document.getElementById('formsStatusFilter').value;
  const categoryFilter = document.getElementById('formsCategoryFilter').value;

  let filtered = filterItems(forms, { status: statusFilter, category: categoryFilter });
  filtered = sortItems(filtered, 'newest');

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          ${createEmptyState({
            icon: 'file-text',
            title: 'No forms found',
            message: 'Create your first form to get started.',
            action: `<button class="btn btn-primary" onclick="openFormBuilder()">Create Form</button>`
          })}
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(form => {
    const formResponses = responses.filter(r => r.formId === form.id);
    const statusClass = form.status === STATUS.ACTIVE ? 'active' : 'inactive';

    return `
      <tr>
        <td>
          <div class="font-medium">${escapeHtml(form.name)}</div>
          <div class="text-sm text-muted">${escapeHtml(truncate(form.description, 40) || 'No description')}</div>
        </td>
        <td><span class="badge badge-primary">${escapeHtml(form.category)}</span></td>
        <td>${form.fields?.length || 0} fields</td>
        <td>${formResponses.length} responses</td>
        <td>
          <div class="table-status">
            <span class="table-status-dot ${statusClass}"></span>
            <span class="capitalize">${form.status}</span>
          </div>
        </td>
        <td class="text-secondary">${formatDate(form.createdAt)}</td>
        <td>
          <div class="table-actions">
            <button class="table-action-btn edit" title="Edit" onclick="editForm('${form.id}')">
              ${createIcon('pencil', 16)}
            </button>
            <button class="table-action-btn duplicate" title="Duplicate" onclick="duplicateForm('${form.id}')">
              ${createIcon('copy', 16)}
            </button>
            <button class="table-action-btn delete" title="Delete" onclick="deleteForm('${form.id}')">
              ${createIcon('trash-2', 16)}
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  lucide.createIcons();
}

// Form Builder
function openFormBuilder(form = null) {
  currentForm = form;
  formFields = form ? [...form.fields] : [];

  document.getElementById('formModalTitle').textContent = form ? 'Edit Form' : 'Create New Form';
  document.getElementById('formId').value = form?.id || '';
  document.getElementById('formName').value = form?.name || '';
  document.getElementById('formDescription').value = form?.description || '';
  document.getElementById('formCategory').value = form?.category || DEFAULT_CATEGORIES[0];
  document.getElementById('formSubmissionType').value = form?.submissionType || SUBMISSION_TYPES.SINGLE;
  document.getElementById('formStatus').value = form?.status || STATUS.ACTIVE;

  renderFormFields();
  openModal('formBuilderModal');
}

function renderFormFields() {
  const container = document.getElementById('formFieldsList');

  if (formFields.length === 0) {
    container.innerHTML = `
      <div class="empty-state p-6">
        ${createIcon('layers', 32)}
        <p class="text-secondary mt-2">No fields added yet</p>
      </div>
    `;
  } else {
    container.innerHTML = formFields.map((field, index) => `
      <div class="field-item" data-index="${index}" draggable="true">
        <div class="field-drag-handle">
          ${createIcon('grip-vertical', 16)}
        </div>
        <div class="field-info">
          <div class="field-name">${escapeHtml(field.label)}</div>
          <div class="field-type">${FIELD_TYPE_LABELS[field.type]}${field.required ? ' • Required' : ''}</div>
        </div>
        <div class="field-actions">
          <button class="table-action-btn edit" onclick="editField(${index})">
            ${createIcon('pencil', 14)}
          </button>
          <button class="table-action-btn delete" onclick="removeField(${index})">
            ${createIcon('x', 14)}
          </button>
        </div>
      </div>
    `).join('');
  }

  // Initialize drag and drop
  initializeFieldDragDrop();
  lucide.createIcons();
}

function initializeFieldDragDrop() {
  const container = document.getElementById('formFieldsList');
  const items = container.querySelectorAll('.field-item');
  let draggedItem = null;

  items.forEach(item => {
    item.addEventListener('dragstart', (e) => {
      draggedItem = item;
      item.classList.add('dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      draggedItem = null;
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (draggedItem && draggedItem !== item) {
        const rect = item.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (e.clientY < midY) {
          item.parentNode.insertBefore(draggedItem, item);
        } else {
          item.parentNode.insertBefore(draggedItem, item.nextSibling);
        }
      }
    });

    item.addEventListener('drop', () => {
      // Update formFields order based on DOM
      const newOrder = Array.from(container.querySelectorAll('.field-item')).map(el => parseInt(el.dataset.index));
      const reordered = newOrder.map(oldIndex => formFields[oldIndex]);
      formFields = reordered;
      renderFormFields();
    });
  });
}

// Field Editor
function initializeFieldTypesGrid() {
  const grid = document.getElementById('fieldTypesGrid');
  grid.innerHTML = Object.entries(FIELD_TYPE_LABELS).map(([type, label]) => `
    <button type="button" class="field-type-btn" data-type="${type}">
      <div class="field-type-icon">
        ${createIcon('type', 20)}
      </div>
      <span class="field-type-label">${label}</span>
    </button>
  `).join('');

  grid.querySelectorAll('.field-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      grid.querySelectorAll('.field-type-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      document.getElementById('selectedFieldType').value = btn.dataset.type;
      updateFieldEditorUI(btn.dataset.type);
    });
  });
}

function openFieldEditor(index = null) {
  currentFieldIndex = index;
  const field = index !== null ? formFields[index] : null;

  document.getElementById('fieldModalTitle').textContent = field ? 'Edit Field' : 'Add Field';
  document.getElementById('fieldId').value = field?.id || generateId();
  document.getElementById('fieldLabel').value = field?.label || '';
  document.getElementById('fieldPlaceholder').value = field?.placeholder || '';
  document.getElementById('fieldHelpText').value = field?.helpText || '';
  document.getElementById('fieldRequired').checked = field?.required || false;
  document.getElementById('fieldMinLength').value = field?.minLength || '';
  document.getElementById('fieldMaxLength').value = field?.maxLength || '';
  document.getElementById('selectedFieldType').value = field?.type || FIELD_TYPES.TEXT;

  // Reset selection
  document.querySelectorAll('.field-type-btn').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.type === (field?.type || FIELD_TYPES.TEXT));
  });

  // Render options if any
  const optionsContainer = document.getElementById('fieldOptionsBuilder');
  optionsContainer.innerHTML = '';
  if (field?.options) {
    field.options.forEach(opt => {
      addFieldOption(null, opt.text, opt.value);
    });
  }

  updateFieldEditorUI(field?.type || FIELD_TYPES.TEXT);
  openModal('fieldEditorModal');
}

function updateFieldEditorUI(fieldType) {
  const hasOptions = [FIELD_TYPES.DROPDOWN, FIELD_TYPES.RADIO, FIELD_TYPES.CHECKBOX].includes(fieldType);
  const hasValidation = [FIELD_TYPES.TEXT, FIELD_TYPES.EMAIL, FIELD_TYPES.TEXTAREA].includes(fieldType);

  document.getElementById('fieldOptionsSection').classList.toggle('hidden', !hasOptions);
  document.getElementById('fieldValidationSection').classList.toggle('hidden', !hasValidation);
}

function addFieldOption(e, text = '', value = '') {
  const container = document.getElementById('fieldOptionsBuilder');
  const id = generateId();
  const optionHTML = `
    <div class="option-item" data-option-id="${id}">
      <input type="text" class="option-text" value="${escapeHtml(text)}" placeholder="Option text">
      <input type="text" class="option-value" value="${escapeHtml(value || text)}" placeholder="Value">
      <button type="button" class="option-remove">
        ${createIcon('x', 16)}
      </button>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', optionHTML);

  container.querySelector(`[data-option-id="${id}"] .option-remove`)?.addEventListener('click', (e) => {
    e.target.closest('.option-item').remove();
  });

  // Auto-fill value from text
  container.querySelector(`[data-option-id="${id}"] .option-text`)?.addEventListener('input', (e) => {
    const valueInput = e.target.closest('.option-item').querySelector('.option-value');
    if (!valueInput.value) {
      valueInput.value = e.target.value.toLowerCase().replace(/\s+/g, '_');
    }
  });

  lucide.createIcons();
}

function saveField() {
  const type = document.getElementById('selectedFieldType').value || FIELD_TYPES.TEXT;
  const label = document.getElementById('fieldLabel').value.trim();

  if (!label) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'Field label is required' });
    return;
  }

  const field = {
    id: document.getElementById('fieldId').value || generateId(),
    type,
    label,
    placeholder: document.getElementById('fieldPlaceholder').value.trim(),
    helpText: document.getElementById('fieldHelpText').value.trim(),
    required: document.getElementById('fieldRequired').checked,
    minLength: document.getElementById('fieldMinLength').value ? parseInt(document.getElementById('fieldMinLength').value) : null,
    maxLength: document.getElementById('fieldMaxLength').value ? parseInt(document.getElementById('fieldMaxLength').value) : null
  };

  // Collect options if applicable
  if ([FIELD_TYPES.DROPDOWN, FIELD_TYPES.RADIO, FIELD_TYPES.CHECKBOX].includes(type)) {
    const options = [];
    document.querySelectorAll('#fieldOptionsBuilder .option-item').forEach(item => {
      const text = item.querySelector('.option-text').value.trim();
      const value = item.querySelector('.option-value').value.trim() || text;
      if (text) {
        options.push({ id: generateId(), text, value });
      }
    });

    if (options.length < 2) {
      showToast({ type: TOAST_TYPES.ERROR, message: 'At least 2 options are required' });
      return;
    }
    field.options = options;
  }

  if (currentFieldIndex !== null) {
    formFields[currentFieldIndex] = field;
  } else {
    field.order = formFields.length;
    formFields.push(field);
  }

  closeModal('fieldEditorModal');
  renderFormFields();
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Field saved' });
}

// Form Save
async function saveForm() {
  const name = document.getElementById('formName').value.trim();
  const category = document.getElementById('formCategory').value;

  if (!name) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'Form name is required' });
    return;
  }

  if (formFields.length === 0) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'At least one field is required' });
    return;
  }

  const form = {
    id: document.getElementById('formId').value || generateId(),
    name,
    description: document.getElementById('formDescription').value.trim(),
    category,
    submissionType: document.getElementById('formSubmissionType').value,
    status: document.getElementById('formStatus').value,
    fields: formFields.map((f, i) => ({ ...f, order: i })),
    createdAt: currentForm?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await storage.saveForm(form);
  closeModal('formBuilderModal');
  loadForms();
  loadDashboard();
  showToast({ type: TOAST_TYPES.SUCCESS, title: 'Success', message: 'Form saved successfully' });
}

// Polls
async function loadPolls() {
  const polls = await storage.getPolls();
  const votes = await storage.getVotes();
  const tbody = document.getElementById('pollsTableBody');

  const statusFilter = document.getElementById('pollsStatusFilter').value;
  const categoryFilter = document.getElementById('pollsCategoryFilter').value;

  let filtered = filterItems(polls, { status: statusFilter, category: categoryFilter });
  filtered = sortItems(filtered, 'newest');

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          ${createEmptyState({
            icon: 'vote',
            title: 'No polls found',
            message: 'Create your first poll to get started.',
            action: `<button class="btn btn-primary" onclick="openPollBuilder()">Create Poll</button>`
          })}
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(poll => {
    const pollVotes = votes.filter(v => v.pollId === poll.id);
    const statusClass = poll.status === STATUS.ACTIVE ? 'active' : 'inactive';

    return `
      <tr>
        <td>
          <div class="font-medium">${escapeHtml(truncate(poll.question, 50))}</div>
          <div class="text-sm text-muted">${escapeHtml(truncate(poll.description, 40) || '')}</div>
        </td>
        <td><span class="badge badge-primary">${escapeHtml(poll.category)}</span></td>
        <td>${poll.options?.length || 0} options</td>
        <td>${pollVotes.length} votes</td>
        <td>
          <div class="table-status">
            <span class="table-status-dot ${statusClass}"></span>
            <span class="capitalize">${poll.status}</span>
          </div>
        </td>
        <td class="text-secondary">${formatDate(poll.createdAt)}</td>
        <td>
          <div class="table-actions">
            <button class="table-action-btn edit" title="Edit" onclick="editPoll('${poll.id}')">
              ${createIcon('pencil', 16)}
            </button>
            <button class="table-action-btn duplicate" title="Duplicate" onclick="duplicatePoll('${poll.id}')">
              ${createIcon('copy', 16)}
            </button>
            <button class="table-action-btn delete" title="Delete" onclick="deletePoll('${poll.id}')">
              ${createIcon('trash-2', 16)}
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  lucide.createIcons();
}

// Poll Builder
function openPollBuilder(poll = null) {
  currentPoll = poll;
  pollOptions = poll ? [...poll.options] : [];

  document.getElementById('pollModalTitle').textContent = poll ? 'Edit Poll' : 'Create New Poll';
  document.getElementById('pollId').value = poll?.id || '';
  document.getElementById('pollQuestion').value = poll?.question || '';
  document.getElementById('pollDescription').value = poll?.description || '';
  document.getElementById('pollCategory').value = poll?.category || DEFAULT_CATEGORIES[0];
  document.getElementById('pollVotingType').value = poll?.votingType || VOTING_TYPES.SINGLE;
  document.getElementById('pollStatus').value = poll?.status || STATUS.ACTIVE;

  renderPollOptions();
  openModal('pollBuilderModal');
}

function renderPollOptions() {
  const container = document.getElementById('pollOptionsBuilder');

  container.innerHTML = pollOptions.map((opt, index) => `
    <div class="poll-option-builder" data-index="${index}">
      <div class="poll-option-drag">
        ${createIcon('grip-vertical', 16)}
      </div>
      <input type="text" value="${escapeHtml(opt.text)}" placeholder="Option text" data-field="text">
      <button type="button" class="poll-option-remove">
        ${createIcon('x', 14)}
      </button>
    </div>
  `).join('');

  // Add event listeners
  container.querySelectorAll('.poll-option-builder').forEach((item, index) => {
    item.querySelector('.poll-option-remove').addEventListener('click', () => {
      pollOptions.splice(index, 1);
      renderPollOptions();
    });

    item.querySelector('input[data-field="text"]').addEventListener('input', (e) => {
      pollOptions[index].text = e.target.value;
      if (!pollOptions[index].value) {
        pollOptions[index].value = e.target.value.toLowerCase().replace(/\s+/g, '_');
      }
    });
  });

  lucide.createIcons();
}

function addPollOption() {
  pollOptions.push({
    id: generateId(),
    text: '',
    value: ''
  });
  renderPollOptions();
}

async function savePoll() {
  const question = document.getElementById('pollQuestion').value.trim();

  if (!question) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'Question is required' });
    return;
  }

  // Filter empty options
  const validOptions = pollOptions.filter(opt => opt.text.trim());
  if (validOptions.length < 2) {
    showToast({ type: TOAST_TYPES.ERROR, message: 'At least 2 options are required' });
    return;
  }

  const poll = {
    id: document.getElementById('pollId').value || generateId(),
    question,
    description: document.getElementById('pollDescription').value.trim(),
    category: document.getElementById('pollCategory').value,
    votingType: document.getElementById('pollVotingType').value,
    status: document.getElementById('pollStatus').value,
    options: validOptions.map(opt => ({
      ...opt,
      value: opt.value || opt.text.toLowerCase().replace(/\s+/g, '_')
    })),
    createdAt: currentPoll?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await storage.savePoll(poll);
  closeModal('pollBuilderModal');
  loadPolls();
  loadDashboard();
  showToast({ type: TOAST_TYPES.SUCCESS, title: 'Success', message: 'Poll saved successfully' });
}

// Responses
async function loadResponses() {
  const responses = await storage.getResponses();
  const forms = await storage.getForms();
  const container = document.getElementById('responsesContainer');
  const filter = document.getElementById('responsesFormFilter');

  // Populate filter
  filter.innerHTML = '<option value="all">All Forms</option>';
  forms.forEach(form => {
    filter.innerHTML += `<option value="${form.id}">${escapeHtml(form.name)}</option>`;
  });

  filter.addEventListener('change', () => loadResponses());

  const selectedForm = filter.value;
  let filtered = selectedForm === 'all' ? responses : responses.filter(r => r.formId === selectedForm);
  filtered = sortItems(filtered, 'newest');

  if (filtered.length === 0) {
    container.innerHTML = createEmptyState({
      icon: 'inbox',
      title: 'No responses yet',
      message: 'Responses will appear here when users submit forms.'
    });
    return;
  }

  container.innerHTML = filtered.map(response => {
    const form = forms.find(f => f.id === response.formId);
    return `
      <div class="glass-card mb-4 p-4">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h4 class="font-semibold">${escapeHtml(form?.name || 'Unknown Form')}</h4>
            <span class="text-sm text-muted">${formatDate(response.submittedAt)}</span>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="deleteResponse('${response.id}')">
            ${createIcon('trash-2', 16)}
          </button>
        </div>
        <div class="grid grid-cols-2 gap-4">
          ${Object.entries(response.data).map(([fieldId, value]) => {
            const field = form?.fields?.find(f => f.id === fieldId);
            return `
              <div>
                <span class="text-sm text-muted">${escapeHtml(field?.label || fieldId)}</span>
                <div class="font-medium">${escapeHtml(String(value || '-'))}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// Votes
async function loadVotes() {
  const votes = await storage.getVotes();
  const polls = await storage.getPolls();
  const container = document.getElementById('votesContainer');
  const filter = document.getElementById('votesPollFilter');

  // Populate filter
  filter.innerHTML = '<option value="all">All Polls</option>';
  polls.forEach(poll => {
    filter.innerHTML += `<option value="${poll.id}">${escapeHtml(truncate(poll.question, 40))}</option>`;
  });

  filter.addEventListener('change', () => loadVotes());

  const selectedPoll = filter.value;
  let filtered = selectedPoll === 'all' ? votes : votes.filter(v => v.pollId === selectedPoll);
  filtered = sortItems(filtered, 'newest');

  if (filtered.length === 0) {
    container.innerHTML = createEmptyState({
      icon: 'bar-chart-2',
      title: 'No votes yet',
      message: 'Votes will appear here when users vote on polls.'
    });
    return;
  }

  container.innerHTML = filtered.map(vote => {
    const poll = polls.find(p => p.id === vote.pollId);
    const optionIds = vote.optionId ? [vote.optionId] : (vote.optionIds || []);
    const selectedOptions = poll?.options?.filter(opt => optionIds.includes(opt.id)) || [];

    return `
      <div class="glass-card mb-4 p-4">
        <div class="flex justify-between items-start mb-3">
          <div>
            <h4 class="font-semibold">${escapeHtml(truncate(poll?.question || 'Unknown Poll', 60))}</h4>
            <span class="text-sm text-muted">${formatDate(vote.votedAt)}</span>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="deleteVote('${vote.id}')">
            ${createIcon('trash-2', 16)}
          </button>
        </div>
        <div class="flex flex-wrap gap-2">
          ${selectedOptions.map(opt => `
            <span class="badge badge-success">${escapeHtml(opt.text)}</span>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

// Delete Functions
window.deleteForm = async (id) => {
  const dialog = createConfirmDialog({
    type: 'danger',
    title: 'Delete Form',
    message: 'Are you sure you want to delete this form? All responses will also be deleted.',
    confirmText: 'Delete',
    onConfirm: async () => {
      await storage.deleteForm(id);
      loadForms();
      loadDashboard();
      showToast({ type: TOAST_TYPES.SUCCESS, message: 'Form deleted' });
    }
  });
  document.body.appendChild(dialog);
};

window.duplicateForm = async (id) => {
  const form = await storage.getForm(id);
  if (form) {
    const newForm = {
      ...form,
      id: generateId(),
      name: `${form.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await storage.saveForm(newForm);
    loadForms();
    showToast({ type: TOAST_TYPES.SUCCESS, message: 'Form duplicated' });
  }
};

window.editForm = async (id) => {
  const form = await storage.getForm(id);
  if (form) {
    openFormBuilder(form);
  }
};

window.deletePoll = async (id) => {
  const dialog = createConfirmDialog({
    type: 'danger',
    title: 'Delete Poll',
    message: 'Are you sure you want to delete this poll? All votes will also be deleted.',
    confirmText: 'Delete',
    onConfirm: async () => {
      await storage.deletePoll(id);
      loadPolls();
      loadDashboard();
      showToast({ type: TOAST_TYPES.SUCCESS, message: 'Poll deleted' });
    }
  });
  document.body.appendChild(dialog);
};

window.duplicatePoll = async (id) => {
  const poll = await storage.getPoll(id);
  if (poll) {
    const newPoll = {
      ...poll,
      id: generateId(),
      question: `${poll.question} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await storage.savePoll(newPoll);
    loadPolls();
    showToast({ type: TOAST_TYPES.SUCCESS, message: 'Poll duplicated' });
  }
};

window.editPoll = async (id) => {
  const poll = await storage.getPoll(id);
  if (poll) {
    openPollBuilder(poll);
  }
};

window.editField = (index) => {
  openFieldEditor(index);
};

window.removeField = (index) => {
  formFields.splice(index, 1);
  renderFormFields();
};

window.deleteResponse = async (id) => {
  await storage.deleteResponse(id);
  loadResponses();
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Response deleted' });
};

window.deleteVote = async (id) => {
  const votes = await storage.getVotes();
  const filtered = votes.filter(v => v.id !== id);
  await storage.saveVotes(filtered);
  loadVotes();
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Vote deleted' });
};

window.openFormBuilder = () => openFormBuilder();
window.openPollBuilder = () => openPollBuilder();

// Export Functions
async function exportAllData() {
  const data = await storage.exportData();
  downloadJSON(data, 'form-poll-builder-export');
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Data exported successfully' });
}

async function exportResponses() {
  const responses = await storage.getResponses();
  downloadJSON(responses, 'responses-export');
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Responses exported' });
}

async function exportVotes() {
  const votes = await storage.getVotes();
  downloadJSON(votes, 'votes-export');
  showToast({ type: TOAST_TYPES.SUCCESS, message: 'Votes exported' });
}

async function clearAllData() {
  const dialog = createConfirmDialog({
    type: 'danger',
    title: 'Clear All Data',
    message: 'This will permanently delete all forms, polls, responses, and votes. This action cannot be undone.',
    confirmText: 'Clear All',
    onConfirm: async () => {
      await storage.clearAll();
      localStorage.removeItem('formpoll_sample_loaded');
      loadDashboard();
      showToast({ type: TOAST_TYPES.SUCCESS, message: 'All data cleared' });
    }
  });
  document.body.appendChild(dialog);
}

// Global Search
function handleGlobalSearch(e) {
  const query = e.target.value.toLowerCase();
  // Implement search logic based on current page
}

// Helper function to escape HTML
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Get recent activity (simple implementation)
async function getRecentActivity(limit = 10) {
  const forms = await storage.getForms();
  const polls = await storage.getPolls();
  const responses = await storage.getResponses();
  const votes = await storage.getVotes();

  const activities = [];

  // Add recent forms
  forms.slice(-5).forEach(form => {
    activities.push({
      type: 'form_created',
      title: `Form "${form.name}" created`,
      timestamp: form.createdAt,
      icon: 'form'
    });
  });

  // Add recent polls
  polls.slice(-5).forEach(poll => {
    activities.push({
      type: 'poll_created',
      title: `Poll created`,
      timestamp: poll.createdAt,
      icon: 'poll'
    });
  });

  // Add recent responses
  responses.slice(-3).forEach(response => {
    activities.push({
      type: 'response',
      title: `New response submitted`,
      timestamp: response.submittedAt,
      icon: 'response'
    });
  });

  // Add recent votes
  votes.slice(-3).forEach(vote => {
    activities.push({
      type: 'vote',
      title: `New vote submitted`,
      timestamp: vote.votedAt,
      icon: 'vote'
    });
  });

  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
}
