// Application Constants

export const APP_NAME = 'Form & Poll Builder';
export const VERSION = '1.0.0';

// Storage Keys
export const STORAGE_KEYS = {
  FORMS: 'formpoll_forms',
  POLLS: 'formpoll_polls',
  RESPONSES: 'formpoll_responses',
  VOTES: 'formpoll_votes',
  SETTINGS: 'formpoll_settings',
  USER_ROLE: 'formpoll_user_role',
  THEME: 'formpoll_theme'
};

// Field Types
export const FIELD_TYPES = {
  TEXT: 'text',
  EMAIL: 'email',
  NUMBER: 'number',
  DATE: 'date',
  PASSWORD: 'password',
  PHONE: 'phone',
  URL: 'url',
  DROPDOWN: 'dropdown',
  RADIO: 'radio',
  CHECKBOX: 'checkbox',
  TEXTAREA: 'textarea'
};

export const FIELD_TYPE_LABELS = {
  [FIELD_TYPES.TEXT]: 'Text',
  [FIELD_TYPES.EMAIL]: 'Email',
  [FIELD_TYPES.NUMBER]: 'Number',
  [FIELD_TYPES.DATE]: 'Date',
  [FIELD_TYPES.PASSWORD]: 'Password',
  [FIELD_TYPES.PHONE]: 'Phone',
  [FIELD_TYPES.URL]: 'URL',
  [FIELD_TYPES.DROPDOWN]: 'Dropdown',
  [FIELD_TYPES.RADIO]: 'Radio Button',
  [FIELD_TYPES.CHECKBOX]: 'Checkbox',
  [FIELD_TYPES.TEXTAREA]: 'Text Area'
};

export const FIELD_TYPE_ICONS = {
  [FIELD_TYPES.TEXT]: 'type',
  [FIELD_TYPES.EMAIL]: 'mail',
  [FIELD_TYPES.NUMBER]: 'hash',
  [FIELD_TYPES.DATE]: 'calendar',
  [FIELD_TYPES.PASSWORD]: 'lock',
  [FIELD_TYPES.PHONE]: 'phone',
  [FIELD_TYPES.URL]: 'link',
  [FIELD_TYPES.DROPDOWN]: 'chevron-down',
  [FIELD_TYPES.RADIO]: 'circle-dot',
  [FIELD_TYPES.CHECKBOX]: 'check-square',
  [FIELD_TYPES.TEXTAREA]: 'align-left'
};

// Submission Types
export const SUBMISSION_TYPES = {
  SINGLE: 'single',
  MULTIPLE: 'multiple'
};

export const SUBMISSION_TYPE_LABELS = {
  [SUBMISSION_TYPES.SINGLE]: 'Single Submission',
  [SUBMISSION_TYPES.MULTIPLE]: 'Multiple Submissions'
};

// Voting Types
export const VOTING_TYPES = {
  SINGLE: 'single',
  MULTIPLE: 'multiple'
};

export const VOTING_TYPE_LABELS = {
  [VOTING_TYPES.SINGLE]: 'Single Choice',
  [VOTING_TYPES.MULTIPLE]: 'Multiple Choice'
};

// Status
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

export const STATUS_LABELS = {
  [STATUS.ACTIVE]: 'Active',
  [STATUS.INACTIVE]: 'Inactive'
};

// Categories
export const DEFAULT_CATEGORIES = [
  'General',
  'Feedback',
  'Survey',
  'Registration',
  'Event',
  'Product',
  'Support',
  'HR',
  'Marketing',
  'Other'
];

// Validation Rules
export const VALIDATION_RULES = {
  REQUIRED: 'required',
  MIN_LENGTH: 'minLength',
  MAX_LENGTH: 'maxLength',
  MIN_VALUE: 'minValue',
  MAX_VALUE: 'maxValue',
  PATTERN: 'pattern',
  EMAIL: 'email',
  URL: 'url',
  PHONE: 'phone'
};

// Error Messages
export const ERROR_MESSAGES = {
  REQUIRED: 'This field is required',
  EMAIL: 'Please enter a valid email address',
  URL: 'Please enter a valid URL',
  PHONE: 'Please enter a valid phone number',
  MIN_LENGTH: 'Must be at least {min} characters',
  MAX_LENGTH: 'Must be no more than {max} characters',
  MIN_VALUE: 'Must be at least {min}',
  MAX_VALUE: 'Must be no more than {max}',
  INVALID_DATE: 'Please enter a valid date',
  SINGLE_SUBMISSION: 'You have already submitted this form',
  SINGLE_VOTE: 'You have already voted on this poll'
};

// Sort Options
export const SORT_OPTIONS = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
  MOST_RESPONSES: 'most_responses',
  ALPHABETICAL: 'alphabetical'
};

export const SORT_OPTION_LABELS = {
  [SORT_OPTIONS.NEWEST]: 'Newest First',
  [SORT_OPTIONS.OLDEST]: 'Oldest First',
  [SORT_OPTIONS.MOST_RESPONSES]: 'Most Responses',
  [SORT_OPTIONS.ALPHABETICAL]: 'Alphabetical'
};

// Navigation Items
export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  { id: 'forms', label: 'Forms', icon: 'file-text' },
  { id: 'polls', label: 'Polls', icon: 'vote' },
  { id: 'responses', label: 'Responses', icon: 'inbox' },
  { id: 'settings', label: 'Settings', icon: 'settings' }
];

export const USER_NAV_ITEMS = [
  { id: 'forms', label: 'Forms', icon: 'file-text' },
  { id: 'polls', label: 'Polls', icon: 'vote' }
];

// Chart Colors
export const CHART_COLORS = {
  primary: '#8b5cf6',
  blue: '#3b82f6',
  cyan: '#06b6d4',
  pink: '#ec4899',
  emerald: '#10b981',
  orange: '#f97316',
  red: '#ef4444',
  gray: '#6b7280'
};

export const CHART_GRADIENTS = {
  primary: ['#a78bfa', '#8b5cf6'],
  blue: ['#60a5fa', '#3b82f6'],
  cyan: ['#22d3ee', '#06b6d4'],
  pink: ['#f472b6', '#ec4899'],
  emerald: ['#34d399', '#10b981'],
  orange: ['#fb923c', '#f97316']
};

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 150,
  BASE: 200,
  SLOW: 300,
  VERY_SLOW: 500
};

// Toast Types
export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Local Storage Keys for Sample Data
export const SAMPLE_DATA_LOADED = 'formpoll_sample_loaded';
