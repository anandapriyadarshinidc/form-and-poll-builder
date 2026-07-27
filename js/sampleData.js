// Sample Data Generator
import { storage } from './storage.js';
import { STATUS, FIELD_TYPES, SUBMISSION_TYPES, VOTING_TYPES } from './constants.js';

export async function createSampleData() {
  // Sample Forms
  const forms = [
    {
      id: storage.generateId(),
      name: 'Event Registration',
      description: 'Register for our upcoming community event',
      category: 'Event',
      status: STATUS.ACTIVE,
      submissionType: SUBMISSION_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      fields: [
        {
          id: storage.generateId(),
          label: 'Full Name',
          placeholder: 'Enter your full name',
          type: FIELD_TYPES.TEXT,
          required: true,
          helpText: 'Please enter your legal name',
          order: 0
        },
        {
          id: storage.generateId(),
          label: 'Email Address',
          placeholder: 'you@example.com',
          type: FIELD_TYPES.EMAIL,
          required: true,
          helpText: 'We will send confirmation to this email',
          order: 1
        },
        {
          id: storage.generateId(),
          label: 'Phone Number',
          placeholder: '+1 (555) 000-0000',
          type: FIELD_TYPES.PHONE,
          required: false,
          helpText: 'Optional - for event updates',
          order: 2
        },
        {
          id: storage.generateId(),
          label: 'Food Preference',
          placeholder: 'Select your preference',
          type: FIELD_TYPES.DROPDOWN,
          required: true,
          options: [
            { id: storage.generateId(), text: 'Vegetarian', value: 'veg' },
            { id: storage.generateId(), text: 'Non-Vegetarian', value: 'non-veg' },
            { id: storage.generateId(), text: 'Vegan', value: 'vegan' },
            { id: storage.generateId(), text: 'No Preference', value: 'none' }
          ],
          order: 3
        },
        {
          id: storage.generateId(),
          label: 'Number of Attendees',
          placeholder: '1',
          type: FIELD_TYPES.NUMBER,
          required: true,
          minValue: 1,
          maxValue: 10,
          helpText: 'Including yourself',
          order: 4
        },
        {
          id: storage.generateId(),
          label: 'Special Requirements',
          placeholder: 'Any dietary restrictions or accessibility needs?',
          type: FIELD_TYPES.TEXTAREA,
          required: false,
          order: 5
        }
      ]
    },
    {
      id: storage.generateId(),
      name: 'Customer Feedback Survey',
      description: 'Help us improve our services with your valuable feedback',
      category: 'Feedback',
      status: STATUS.ACTIVE,
      submissionType: SUBMISSION_TYPES.MULTIPLE,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      fields: [
        {
          id: storage.generateId(),
          label: 'Overall Satisfaction',
          placeholder: '',
          type: FIELD_TYPES.RADIO,
          required: true,
          options: [
            { id: storage.generateId(), text: 'Very Satisfied', value: '5' },
            { id: storage.generateId(), text: 'Satisfied', value: '4' },
            { id: storage.generateId(), text: 'Neutral', value: '3' },
            { id: storage.generateId(), text: 'Dissatisfied', value: '2' },
            { id: storage.generateId(), text: 'Very Dissatisfied', value: '1' }
          ],
          order: 0
        },
        {
          id: storage.generateId(),
          label: 'Would you recommend us?',
          placeholder: '',
          type: FIELD_TYPES.CHECKBOX,
          required: false,
          order: 1
        },
        {
          id: storage.generateId(),
          label: 'Your Email',
          placeholder: 'you@example.com',
          type: FIELD_TYPES.EMAIL,
          required: false,
          order: 2
        },
        {
          id: storage.generateId(),
          label: 'Additional Comments',
          placeholder: 'Tell us more about your experience...',
          type: FIELD_TYPES.TEXTAREA,
          required: false,
          order: 3
        }
      ]
    },
    {
      id: storage.generateId(),
      name: 'Job Application',
      description: 'Apply for open positions at our company',
      category: 'HR',
      status: STATUS.ACTIVE,
      submissionType: SUBMISSION_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      fields: [
        {
          id: storage.generateId(),
          label: 'Full Name',
          placeholder: 'Enter your full name',
          type: FIELD_TYPES.TEXT,
          required: true,
          order: 0
        },
        {
          id: storage.generateId(),
          label: 'Email',
          placeholder: 'you@example.com',
          type: FIELD_TYPES.EMAIL,
          required: true,
          order: 1
        },
        {
          id: storage.generateId(),
          label: 'Phone',
          placeholder: '+1 (555) 000-0000',
          type: FIELD_TYPES.PHONE,
          required: true,
          order: 2
        },
        {
          id: storage.generateId(),
          label: 'Position Applied For',
          placeholder: 'Select position',
          type: FIELD_TYPES.DROPDOWN,
          required: true,
          options: [
            { id: storage.generateId(), text: 'Software Engineer', value: 'eng' },
            { id: storage.generateId(), text: 'Product Manager', value: 'pm' },
            { id: storage.generateId(), text: 'Designer', value: 'design' },
            { id: storage.generateId(), text: 'Marketing', value: 'marketing' }
          ],
          order: 3
        },
        {
          id: storage.generateId(),
          label: 'Years of Experience',
          placeholder: '0',
          type: FIELD_TYPES.NUMBER,
          required: true,
          minValue: 0,
          maxValue: 50,
          order: 4
        },
        {
          id: storage.generateId(),
          label: 'Available Start Date',
          placeholder: '',
          type: FIELD_TYPES.DATE,
          required: true,
          order: 5
        },
        {
          id: storage.generateId(),
          label: 'Portfolio URL',
          placeholder: 'https://your-portfolio.com',
          type: FIELD_TYPES.URL,
          required: false,
          order: 6
        },
        {
          id: storage.generateId(),
          label: 'Cover Letter',
          placeholder: 'Tell us about yourself...',
          type: FIELD_TYPES.TEXTAREA,
          required: false,
          order: 7
        }
      ]
    },
    {
      id: storage.generateId(),
      name: 'Newsletter Signup',
      description: 'Subscribe to our weekly newsletter',
      category: 'Marketing',
      status: STATUS.INACTIVE,
      submissionType: SUBMISSION_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      fields: [
        {
          id: storage.generateId(),
          label: 'Email Address',
          placeholder: 'you@example.com',
          type: FIELD_TYPES.EMAIL,
          required: true,
          order: 0
        },
        {
          id: storage.generateId(),
          label: 'Interests',
          placeholder: '',
          type: FIELD_TYPES.CHECKBOX,
          required: false,
          options: [
            { id: storage.generateId(), text: 'Technology', value: 'tech' },
            { id: storage.generateId(), text: 'Business', value: 'business' },
            { id: storage.generateId(), text: 'Design', value: 'design' },
            { id: storage.generateId(), text: 'Marketing', value: 'marketing' }
          ],
          order: 1
        }
      ]
    }
  ];

  // Sample Polls
  const polls = [
    {
      id: storage.generateId(),
      question: 'Which feature should we prioritize next?',
      description: 'Help us decide what to build next for our platform',
      category: 'Product',
      status: STATUS.ACTIVE,
      votingType: VOTING_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      options: [
        { id: storage.generateId(), text: 'Dark Mode', value: 'dark_mode' },
        { id: storage.generateId(), text: 'Mobile App', value: 'mobile_app' },
        { id: storage.generateId(), text: 'Dashboard Improvements', value: 'dashboard' },
        { id: storage.generateId(), text: 'API Integrations', value: 'api' },
        { id: storage.generateId(), text: 'Export Features', value: 'export' }
      ]
    },
    {
      id: storage.generateId(),
      question: 'What topics would you like covered in our next webinar series?',
      description: 'Select all topics that interest you',
      category: 'Event',
      status: STATUS.ACTIVE,
      votingType: VOTING_TYPES.MULTIPLE,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      options: [
        { id: storage.generateId(), text: 'Web Development', value: 'web_dev' },
        { id: storage.generateId(), text: 'Mobile Development', value: 'mobile_dev' },
        { id: storage.generateId(), text: 'Cloud & DevOps', value: 'cloud' },
        { id: storage.generateId(), text: 'AI & Machine Learning', value: 'ai_ml' },
        { id: storage.generateId(), text: 'Security Best Practices', value: 'security' },
        { id: storage.generateId(), text: 'Product Design', value: 'design' }
      ]
    },
    {
      id: storage.generateId(),
      question: 'How often would you like to receive our newsletter?',
      description: 'Help us optimize our communication frequency',
      category: 'Marketing',
      status: STATUS.ACTIVE,
      votingType: VOTING_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      options: [
        { id: storage.generateId(), text: 'Daily', value: 'daily' },
        { id: storage.generateId(), text: 'Weekly', value: 'weekly' },
        { id: storage.generateId(), text: 'Bi-weekly', value: 'biweekly' },
        { id: storage.generateId(), text: 'Monthly', value: 'monthly' }
      ]
    },
    {
      id: storage.generateId(),
      question: 'Best day for our team meeting?',
      description: 'Vote for your preferred day for our weekly standup',
      category: 'General',
      status: STATUS.INACTIVE,
      votingType: VOTING_TYPES.SINGLE,
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      options: [
        { id: storage.generateId(), text: 'Monday', value: 'monday' },
        { id: storage.generateId(), text: 'Tuesday', value: 'tuesday' },
        { id: storage.generateId(), text: 'Wednesday', value: 'wednesday' },
        { id: storage.generateId(), text: 'Thursday', value: 'thursday' },
        { id: storage.generateId(), text: 'Friday', value: 'friday' }
      ]
    }
  ];

  // Sample Responses
  const responses = [
    {
      id: storage.generateId(),
      formId: forms[0].id,
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      data: {
        [forms[0].fields[0].id]: 'John Doe',
        [forms[0].fields[1].id]: 'john@example.com',
        [forms[0].fields[2].id]: '+1 555-123-4567',
        [forms[0].fields[3].id]: 'veg',
        [forms[0].fields[4].id]: '2',
        [forms[0].fields[5].id]: 'Wheelchair access needed'
      }
    },
    {
      id: storage.generateId(),
      formId: forms[0].id,
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      data: {
        [forms[0].fields[0].id]: 'Jane Smith',
        [forms[0].fields[1].id]: 'jane@example.com',
        [forms[0].fields[2].id]: '',
        [forms[0].fields[3].id]: 'non-veg',
        [forms[0].fields[4].id]: '1',
        [forms[0].fields[5].id]: ''
      }
    },
    {
      id: storage.generateId(),
      formId: forms[1].id,
      submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      data: {
        [forms[1].fields[0].id]: '5',
        [forms[1].fields[1].id]: true,
        [forms[1].fields[2].id]: 'happy@example.com',
        [forms[1].fields[3].id]: 'Great service!'
      }
    },
    {
      id: storage.generateId(),
      formId: forms[2].id,
      submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      data: {
        [forms[2].fields[0].id]: 'Applicant One',
        [forms[2].fields[1].id]: 'applicant@example.com',
        [forms[2].fields[2].id]: '+1 555-999-8888',
        [forms[2].fields[3].id]: 'eng',
        [forms[2].fields[4].id]: '5',
        [forms[2].fields[5].id]: '2024-02-01',
        [forms[2].fields[6].id]: 'https://portfolio.example.com',
        [forms[2].fields[7].id]: 'I am passionate about building great software'
      }
    }
  ];

  // Sample Votes
  const votes = [
    {
      id: storage.generateId(),
      pollId: polls[0].id,
      optionId: polls[0].options[0].id,
      votedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[0].id,
      optionId: polls[0].options[1].id,
      votedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[0].id,
      optionId: polls[0].options[0].id,
      votedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[0].id,
      optionId: polls[0].options[2].id,
      votedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[0].id,
      optionId: polls[0].options[1].id,
      votedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[1].id,
      optionIds: [polls[1].options[0].id, polls[1].options[3].id],
      votedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[1].id,
      optionIds: [polls[1].options[0].id, polls[1].options[2].id, polls[1].options[3].id],
      votedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[1].id,
      optionIds: [polls[1].options[1].id, polls[1].options[4].id],
      votedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[2].id,
      optionId: polls[2].options[1].id,
      votedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[2].id,
      optionId: polls[2].options[1].id,
      votedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: storage.generateId(),
      pollId: polls[2].id,
      optionId: polls[2].options[2].id,
      votedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  // Save to storage
  await storage.saveForms(forms);
  await storage.savePolls(polls);
  await storage.saveResponses(responses);
  await storage.saveVotes(votes);

  console.log('Sample data created successfully');
}
