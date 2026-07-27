// Validation Engine
import { ERROR_MESSAGES } from './constants.js';

// Validation Patterns
const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
  phone: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
  password: /.{6,}/ // At least 6 characters
};

// Validation Functions
const validators = {
  required: (value) => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (Array.isArray(value)) return value.length > 0;
    return true;
  },

  email: (value) => {
    if (!value) return true; // Let required handle empty
    return PATTERNS.email.test(value);
  },

  url: (value) => {
    if (!value) return true;
    return PATTERNS.url.test(value);
  },

  phone: (value) => {
    if (!value) return true;
    return PATTERNS.phone.test(value);
  },

  minLength: (value, min) => {
    if (!value) return true;
    return value.length >= min;
  },

  maxLength: (value, max) => {
    if (!value) return true;
    return value.length <= max;
  },

  minValue: (value, min) => {
    if (value === '' || value === null || value === undefined) return true;
    return Number(value) >= min;
  },

  maxValue: (value, max) => {
    if (value === '' || value === null || value === undefined) return true;
    return Number(value) <= max;
  },

  pattern: (value, pattern) => {
    if (!value) return true;
    const regex = new RegExp(pattern);
    return regex.test(value);
  },

  date: (value) => {
    if (!value) return true;
    const date = new Date(value);
    return !isNaN(date.getTime());
  },

  checkbox: (value, required) => {
    if (!required) return true;
    return value === true;
  },

  radio: (value, required) => {
    if (!required) return true;
    return value !== null && value !== undefined && value !== '';
  },

  select: (value, required) => {
    if (!required) return true;
    return value !== null && value !== undefined && value !== '';
  },

  multipleSelect: (value, required) => {
    if (!required) return true;
    return Array.isArray(value) && value.length > 0;
  }
};

// Get Error Message
function getErrorMessage(rule, params = {}) {
  const messageKey = rule.replace(/[A-Z]/g, letter => `_${letter}`).toUpperCase();
  let message = ERROR_MESSAGES[messageKey] || ERROR_MESSAGES[rule] || 'Invalid value';

  // Replace placeholders
  Object.keys(params).forEach(key => {
    message = message.replace(`{${key}}`, params[key]);
  });

  return message;
}

// Validate Single Field
export function validateField(value, rules = {}) {
  const errors = [];
  const { type, required, minLength, maxLength, minValue, maxValue, pattern, customMessage } = rules;
  const hasRule = rule => rule !== undefined && rule !== null && rule !== '';

  // Required check
  if (required && !validators.required(value)) {
    errors.push(customMessage?.required || getErrorMessage('required'));
    return errors; // Stop on required failure
  }

  // Type-based validation
  if (type === 'email' && !validators.email(value)) {
    errors.push(customMessage?.email || getErrorMessage('email'));
  }

  if (type === 'url' && !validators.url(value)) {
    errors.push(customMessage?.url || getErrorMessage('url'));
  }

  if (type === 'phone' && !validators.phone(value)) {
    errors.push(customMessage?.phone || getErrorMessage('phone'));
  }

  // Length validation
  if (hasRule(minLength) && !validators.minLength(value, minLength)) {
    errors.push(customMessage?.minLength || getErrorMessage('minLength', { min: minLength }));
  }

  if (hasRule(maxLength) && !validators.maxLength(value, maxLength)) {
    errors.push(customMessage?.maxLength || getErrorMessage('maxLength', { max: maxLength }));
  }

  // Value range validation
  if (hasRule(minValue) && !validators.minValue(value, minValue)) {
    errors.push(customMessage?.minValue || getErrorMessage('minValue', { min: minValue }));
  }

  if (hasRule(maxValue) && !validators.maxValue(value, maxValue)) {
    errors.push(customMessage?.maxValue || getErrorMessage('maxValue', { max: maxValue }));
  }

  // Pattern validation
  if (pattern && !validators.pattern(value, pattern)) {
    errors.push(customMessage?.pattern || 'Invalid format');
  }

  // Checkbox validation
  if (type === 'checkbox' && required && !Array.isArray(value) && !validators.checkbox(value, required)) {
    errors.push(getErrorMessage('required'));
  }

  return errors;
}

// Validate Form Data
export function validateForm(formData, fields) {
  const errors = {};
  let isValid = true;

  fields.forEach(field => {
    const value = formData[field.id];
    const fieldErrors = validateField(value, {
      type: field.type,
      required: field.required,
      minLength: field.minLength,
      maxLength: field.maxLength,
      minValue: field.minValue,
      maxValue: field.maxValue,
      pattern: field.pattern,
      customMessage: field.validationMessages
    });

    if (fieldErrors.length > 0) {
      errors[field.id] = fieldErrors;
      isValid = false;
    }
  });

  return { isValid, errors };
}

// Validate Poll Vote
export function validatePollVote(selectedOptions, poll) {
  const errors = [];

  if (!selectedOptions || (Array.isArray(selectedOptions) && selectedOptions.length === 0)) {
    errors.push('Please select at least one option');
  }

  if (poll.votingType === 'single' && Array.isArray(selectedOptions) && selectedOptions.length > 1) {
    errors.push('Only one option can be selected');
  }

  return errors;
}

// Real-time Field Validation
export function createFieldValidator(field, inputElement) {
  const validateDebounced = debounce(() => {
    const value = getFieldValue(inputElement, field.type);
    const errors = validateField(value, {
      type: field.type,
      required: field.required,
      minLength: field.minLength,
      maxLength: field.maxLength,
      minValue: field.minValue,
      maxValue: field.maxValue,
      pattern: field.pattern,
      customMessage: field.validationMessages
    });

    displayFieldErrors(inputElement, errors, field);
  }, 300);

  // Add event listeners based on field type
  if (field.type === 'checkbox') {
    inputElement.addEventListener('change', validateDebounced);
  } else {
    inputElement.addEventListener('input', validateDebounced);
    inputElement.addEventListener('blur', validateDebounced);
  }

  return validateDebounced;
}

// Get Field Value from Input Element
function getFieldValue(inputElement, fieldType) {
  if (fieldType === 'checkbox') {
    return inputElement.checked;
  }
  if (fieldType === 'radio') {
    const name = inputElement.name;
    const radioGroup = document.querySelectorAll(`input[name="${name}"]`);
    for (const radio of radioGroup) {
      if (radio.checked) {
        return radio.value;
      }
    }
    return null;
  }
  if (fieldType === 'dropdown' && inputElement.multiple) {
    return Array.from(inputElement.selectedOptions).map(opt => opt.value);
  }
  return inputElement.value;
}

// Display Field Errors
function displayFieldErrors(inputElement, errors, field) {
  const container = inputElement.closest('.form-group') || inputElement.parentElement;
  const existingError = container.querySelector('.form-error');

  // Remove existing error
  if (existingError) {
    existingError.remove();
  }

  // Remove error styling
  inputElement.classList.remove('border-red-500');
  inputElement.style.borderColor = '';

  if (errors.length > 0) {
    // Add error styling
    inputElement.style.borderColor = 'var(--red-500)';

    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-error';
    errorDiv.textContent = errors[0];
    container.appendChild(errorDiv);
  }
}

// Debounce helper (duplicate from utils to avoid circular dependency)
function debounce(func, wait) {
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

// Export validators for custom use
export { validators };
