// UI Components
import { escapeHtml, formatDateTime, getRelativeTime } from './utils.js';

// Create Element Helper
export function createElement(tag, className = '', innerHTML = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}

// Icon Component
export function createIcon(iconName, size = 20) {
  return `<i data-lucide="${iconName}" class="icon" style="width:${size}px;height:${size}px;"></i>`;
}

// Badge Component
export function createBadge(text, variant = 'primary') {
  return `<span class="badge badge-${variant}">${escapeHtml(text)}</span>`;
}

// Button Component
export function createButton({
  text = '',
  icon = '',
  variant = 'primary',
  size = '',
  className = '',
  id = '',
  disabled = false,
  type = 'button'
}) {
  const classes = ['btn', `btn-${variant}`];
  if (size) classes.push(`btn-${size}`);
  if (className) classes.push(className);
  if (id) classes.push('btn-icon');

  return `
    <button type="${type}" class="${classes.join(' ')}" ${id ? `id="${id}"` : ''} ${disabled ? 'disabled' : ''}>
      ${icon ? createIcon(icon, size === 'lg' ? 24 : 18) : ''}
      ${text ? `<span>${escapeHtml(text)}</span>` : ''}
    </button>
  `;
}

// Card Component
export function createCard({
  title = '',
  subtitle = '',
  content = '',
  footer = '',
  className = '',
  gradient = ''
}) {
  const gradientClass = gradient ? `gradient-${gradient}` : '';
  return `
    <div class="glass-card ${gradientClass} ${className}">
      ${title ? `
        <div class="card-header">
          <h3 class="card-title">${escapeHtml(title)}</h3>
          ${subtitle ? `<p class="card-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
      ` : ''}
      ${content ? `<div class="card-body">${content}</div>` : ''}
      ${footer ? `<div class="card-footer">${footer}</div>` : ''}
    </div>
  `;
}

// Modal Component
export function createModal({
  id = 'modal',
  title = '',
  content = '',
  footer = '',
  size = ''
}) {
  const sizeClass = size ? `modal-${size}` : '';
  return `
    <div class="modal-overlay" id="${id}">
      <div class="modal ${sizeClass}">
        <div class="modal-header">
          <h3 class="modal-title">${escapeHtml(title)}</h3>
          <button class="modal-close" data-close-modal>
            ${createIcon('x', 20)}
          </button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>
    </div>
  `;
}

// Confirmation Dialog
export function createConfirmDialog({
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  type = 'warning',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm = null,
  onCancel = null
}) {
  const dialog = document.createElement('div');
  dialog.className = 'modal-overlay active';
  dialog.innerHTML = `
    <div class="modal">
      <div class="modal-body">
        <div class="confirm-dialog">
          <div class="confirm-icon ${type}">
            ${createIcon(type === 'danger' ? 'trash-2' : 'alert-triangle', 32)}
          </div>
          <h3 class="confirm-title">${escapeHtml(title)}</h3>
          <p class="confirm-message">${escapeHtml(message)}</p>
          <div class="confirm-actions">
            <button class="btn btn-secondary" data-action="cancel">${escapeHtml(cancelText)}</button>
            <button class="btn btn-${type === 'danger' ? 'danger' : 'primary'}" data-action="confirm">
              ${escapeHtml(confirmText)}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  dialog.querySelector('[data-action="cancel"]').addEventListener('click', () => {
    dialog.remove();
    if (onCancel) onCancel();
  });

  dialog.querySelector('[data-action="confirm"]').addEventListener('click', () => {
    dialog.remove();
    if (onConfirm) onConfirm();
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.remove();
      if (onCancel) onCancel();
    }
  });

  return dialog;
}

// Toast Notification Component
let toastContainer = null;

export function showToast({
  type = 'info',
  title = '',
  message = '',
  duration = 4000
}) {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const icons = {
    success: 'check-circle',
    error: 'x-circle',
    warning: 'alert-triangle',
    info: 'info'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      ${createIcon(icons[type], 18)}
    </div>
    <div class="toast-content">
      ${title ? `<div class="toast-title">${escapeHtml(title)}</div>` : ''}
      ${message ? `<div class="toast-message">${escapeHtml(message)}</div>` : ''}
    </div>
    <div class="toast-close">
      ${createIcon('x', 16)}
    </div>
  `;

  toast.querySelector('.toast-close').addEventListener('click', () => {
    removeToast(toast);
  });

  toastContainer.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    removeToast(toast);
  }, duration);

  return toast;
}

function removeToast(toast) {
  toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
  setTimeout(() => toast.remove(), 300);
}

// Empty State Component
export function createEmptyState({
  icon = 'inbox',
  title = 'No Data',
  message = 'There is nothing to display here.',
  action = null
}) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">
        ${createIcon(icon, 64)}
      </div>
      <h3 class="empty-state-title">${escapeHtml(title)}</h3>
      <p class="empty-state-text">${escapeHtml(message)}</p>
      ${action ? `<div class="empty-state-action">${action}</div>` : ''}
    </div>
  `;
}

// Loading Spinner
export function createLoadingSpinner(size = 40) {
  return `
    <div class="loading-spinner flex items-center justify-center">
      <svg class="animate-spin" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="32" stroke-linecap="round"/>
      </svg>
    </div>
  `;
}

// Skeleton Loading
export function createSkeleton({ width = '100%', height = '20px', borderRadius = 'md' }) {
  const radius = {
    sm: 'var(--radius-sm)',
    md: 'var(--radius-md)',
    lg: 'var(--radius-lg)',
    full: 'var(--radius-full)'
  }[borderRadius] || borderRadius;

  return `<div class="skeleton" style="width:${width};height:${height};border-radius:${radius};"></div>`;
}

// Dropdown Select Component
export function createSelect({
  id = '',
  name = '',
  options = [],
  value = '',
  placeholder = 'Select...',
  required = false,
  multiple = false,
  className = ''
}) {
  const selectOptions = options.map(opt =>
    `<option value="${escapeHtml(opt.value)}" ${opt.value === value ? 'selected' : ''}>
      ${escapeHtml(opt.label)}
    </option>`
  ).join('');

  return `
    <select
      id="${id}"
      name="${name}"
      class="${className}"
      ${required ? 'required' : ''}
      ${multiple ? 'multiple' : ''}
    >
      ${!multiple && placeholder ? `<option value="">${escapeHtml(placeholder)}</option>` : ''}
      ${selectOptions}
    </select>
  `;
}

// Input Field Component
export function createInput({
  type = 'text',
  id = '',
  name = '',
  value = '',
  placeholder = '',
  required = false,
  disabled = false,
  className = '',
  helpText = '',
  label = '',
  min = '',
  max = ''
}) {
  return `
    <div class="form-group">
      ${label ? `<label for="${id}" class="form-label">${escapeHtml(label)}${required ? '<span class="required">*</span>' : ''}</label>` : ''}
      <input
        type="${type}"
        id="${id}"
        name="${name}"
        value="${escapeHtml(value)}"
        placeholder="${escapeHtml(placeholder)}"
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
        ${min ? `min="${min}"` : ''}
        ${max ? `max="${max}"` : ''}
        class="${className}"
      />
      ${helpText ? `<p class="form-hint">${escapeHtml(helpText)}</p>` : ''}
    </div>
  `;
}

// Textarea Component
export function createTextarea({
  id = '',
  name = '',
  value = '',
  placeholder = '',
  required = false,
  disabled = false,
  rows = 4,
  className = '',
  helpText = '',
  label = ''
}) {
  return `
    <div class="form-group">
      ${label ? `<label for="${id}" class="form-label">${escapeHtml(label)}${required ? '<span class="required">*</span>' : ''}</label>` : ''}
      <textarea
        id="${id}"
        name="${name}"
        placeholder="${escapeHtml(placeholder)}"
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
        rows="${rows}"
        class="${className}"
      >${escapeHtml(value)}</textarea>
      ${helpText ? `<p class="form-hint">${escapeHtml(helpText)}</p>` : ''}
    </div>
  `;
}

// Checkbox Component
export function createCheckbox({
  id = '',
  name = '',
  value = '',
  checked = false,
  required = false,
  disabled = false,
  label = '',
  className = ''
}) {
  return `
    <label class="checkbox-wrapper ${className}">
      <input
        type="checkbox"
        id="${id}"
        name="${name}"
        value="${escapeHtml(value)}"
        ${checked ? 'checked' : ''}
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
      />
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

// Radio Button Component
export function createRadio({
  id = '',
  name = '',
  value = '',
  checked = false,
  required = false,
  disabled = false,
  label = '',
  className = ''
}) {
  return `
    <label class="radio-wrapper ${className}">
      <input
        type="radio"
        id="${id}"
        name="${name}"
        value="${escapeHtml(value)}"
        ${checked ? 'checked' : ''}
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
      />
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

// Switch Toggle Component
export function createSwitch({
  id = '',
  name = '',
  checked = false,
  disabled = false,
  label = '',
  className = ''
}) {
  return `
    <div class="flex items-center gap-3 ${className}">
      ${label ? `<span class="switch-label">${escapeHtml(label)}</span>` : ''}
      <label class="switch">
        <input
          type="checkbox"
          id="${id}"
          name="${name}"
          ${checked ? 'checked' : ''}
          ${disabled ? 'disabled' : ''}
        />
        <span class="switch-slider"></span>
      </label>
    </div>
  `;
}

// Activity Item Component
export function createActivityItem({
  icon = 'form',
  title = '',
  timestamp = null,
  type = 'form'
}) {
  return `
    <div class="activity-item">
      <div class="activity-icon ${type}">
        ${createIcon(icon, 18)}
      </div>
      <div class="activity-content">
        <div class="activity-text">${escapeHtml(title)}</div>
        <div class="activity-time">${timestamp ? getRelativeTime(timestamp) : ''}</div>
      </div>
    </div>
  `;
}

// Pagination Component
export function createPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange = null
}) {
  const pagination = document.createElement('div');
  pagination.className = 'pagination';

  // Previous button
  const prevBtn = document.createElement('button');
  prevBtn.className = 'pagination-btn';
  prevBtn.disabled = currentPage === 1;
  prevBtn.innerHTML = createIcon('chevron-left', 18);
  pagination.appendChild(prevBtn);

  // Page buttons
  const maxVisible = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  if (startPage > 1) {
    const firstBtn = document.createElement('button');
    firstBtn.className = 'pagination-btn';
    firstBtn.textContent = '1';
    pagination.appendChild(firstBtn);

    if (startPage > 2) {
      const dots = document.createElement('span');
      dots.className = 'pagination-dots';
      dots.textContent = '...';
      pagination.appendChild(dots);
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
    pageBtn.textContent = i;
    pagination.appendChild(pageBtn);
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const dots = document.createElement('span');
      dots.className = 'pagination-dots';
      dots.textContent = '...';
      pagination.appendChild(dots);
    }

    const lastBtn = document.createElement('button');
    lastBtn.className = 'pagination-btn';
    lastBtn.textContent = totalPages;
    pagination.appendChild(lastBtn);
  }

  // Next button
  const nextBtn = document.createElement('button');
  nextBtn.className = 'pagination-btn';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.innerHTML = createIcon('chevron-right', 18);
  pagination.appendChild(nextBtn);

  // Add click handlers
  pagination.addEventListener('click', (e) => {
    const btn = e.target.closest('.pagination-btn');
    if (!btn || btn.disabled) return;

    if (btn === prevBtn) {
      onPageChange?.(currentPage - 1);
    } else if (btn === nextBtn) {
      onPageChange?.(currentPage + 1);
    } else {
      onPageChange?.(parseInt(btn.textContent));
    }
  });

  return pagination;
}

// Tab Component
export function createTabNavigation({
  tabs = [],
  activeTab = '',
  onTabChange = null
}) {
  const tabNav = document.createElement('div');
  tabNav.className = 'tab-navigation';

  tabs.forEach(tab => {
    const tabBtn = document.createElement('button');
    tabBtn.className = `tab-btn ${tab.id === activeTab ? 'active' : ''}`;
    tabBtn.dataset.tab = tab.id;
    tabBtn.innerHTML = `${tab.icon ? createIcon(tab.icon, 16) : ''} ${escapeHtml(tab.label)}`;

    tabBtn.addEventListener('click', () => {
      tabNav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');
      onTabChange?.(tab.id);
    });

    tabNav.appendChild(tabBtn);
  });

  return tabNav;
}

// Close modal on click
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-modal]')) {
    const modal = e.target.closest('.modal-overlay');
    if (modal) modal.classList.remove('active');
  }
});

// Close modal on escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const activeModal = document.querySelector('.modal-overlay.active');
    if (activeModal) activeModal.classList.remove('active');
  }
});
