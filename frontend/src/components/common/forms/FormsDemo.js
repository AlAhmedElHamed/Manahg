import React, {useState, useCallback} from 'react';
import {
  Form,
  FormGroup,
  Input,
  Select,
  Checkbox,
  Radio,
  FileUpload
} from './index';
import './FormsDemo.css';

const FormsDemo = () => {
  const [activeTab, setActiveTab] = useState('basic-form');
  const [formValues, setFormValues] = useState({});
  const [submittedValues, setSubmittedValues] = useState(null);

  // Basic form validation schema
  const basicValidationSchema = {
    firstName: {
      required: 'First name is required',
      minLength: { value: 2, message: 'First name must be at least 2 characters' }
    },
    lastName: {
      required: 'Last name is required',
      minLength: { value: 2, message: 'Last name must be at least 2 characters' }
    },
    email: {
      required: 'Email is required',
      pattern: {
        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
        message: 'Invalid email address'
      }
    },
    password: {
      required: 'Password is required',
      minLength: { value: 8, message: 'Password must be at least 8 characters' },
      validate: (value) => {
        if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
        if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
        if (!/[0-9]/.test(value)) return 'Password must contain at least one number';
        return undefined;
      }
    },
    confirmPassword: {
      required: 'Please confirm your password',
      validate: (value, values) => {
        if (value !== values.password) return 'Passwords do not match';
        return undefined;
      }
    },
    agreeTerms: {
      required: 'You must agree to the terms and conditions'
    }
  };

  // Contact form validation schema
  const contactValidationSchema = {
    name: {
      required: 'Name is required'
    },
    email: {
      required: 'Email is required',
      pattern: {
        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
        message: 'Invalid email address'
      }
    },
    subject: {
      required: 'Subject is required'
    },
    message: {
      required: 'Message is required',
      minLength: { value: 10, message: 'Message must be at least 10 characters' }
    },
    attachments: {}
  };

  // Profile form validation schema
  const profileValidationSchema = {
    fullName: {
      required: 'Full name is required'
    },
    username: {
      required: 'Username is required',
      pattern: {
        value: /^[a-zA-Z0-9_]{3,20}$/,
        message: 'Username must be 3-20 characters and can only contain letters, numbers, and underscores'
      }
    },
    bio: {
      maxLength: { value: 200, message: 'Bio cannot exceed 200 characters' }
    },
    country: {
      required: 'Country is required'
    },
    gender: {},
    interests: {},
    notifications: {}
  };

  // Handle form submission
  const handleSubmit = (values) => {
    console.log('Form submitted:', values);
    setSubmittedValues(values);
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSubmittedValues(null);
  };

  return (
    <div className="forms-demo">
      <h1>Form Components</h1>
      <p className="description">
        This demo showcases the form components available in the CourseFunnels application.
        Each component is designed to be reusable, accessible, and includes built-in validation.
      </p>

      <div className="demo-tabs">
        <button 
          className={`demo-tab ${activeTab === 'basic-form' ? 'active' : ''}`}
          onClick={() => handleTabChange('basic-form')}
        >
          Registration Form
        </button>
        <button 
          className={`demo-tab ${activeTab === 'contact-form' ? 'active' : ''}`}
          onClick={() => handleTabChange('contact-form')}
        >
          Contact Form
        </button>
        <button 
          className={`demo-tab ${activeTab === 'profile-form' ? 'active' : ''}`}
          onClick={() => handleTabChange('profile-form')}
        >
          Profile Form
        </button>
      </div>

      <div className="demo-content">
        {activeTab === 'basic-form' && (
          <div className="demo-section">
            <h2>Registration Form</h2>
            <p>A basic registration form with validation.</p>
            
            <div className="demo-example">
              <Form
                initialValues={{
                  firstName: '',
                  lastName: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                  agreeTerms: false
                }}
                validationSchema={basicValidationSchema}
                onSubmit={handleSubmit}
                validateOnBlur={true}
                validateOnSubmit={true}
              >
                <div className="form-row">
                  <FormGroup
                    name="firstName"
                    label="First Name"
                    required
                  >
                    <Input
                      type="text"
                      placeholder="Enter your first name"
                    />
                  </FormGroup>
                  
                  <FormGroup
                    name="lastName"
                    label="Last Name"
                    required
                  >
                    <Input
                      type="text"
                      placeholder="Enter your last name"
                    />
                  </FormGroup>
                </div>
                
                <FormGroup
                  name="email"
                  label="Email"
                  required
                >
                  <Input
                    type="email"
                    placeholder="Enter your email"
                  />
                </FormGroup>
                
                <FormGroup
                  name="password"
                  label="Password"
                  required
                  helpText="Password must be at least 8 characters and include uppercase, lowercase, and numbers"
                >
                  <Input
                    type="password"
                    placeholder="Enter your password"
                  />
                </FormGroup>
                
                <FormGroup
                  name="confirmPassword"
                  label="Confirm Password"
                  required
                >
                  <Input
                    type="password"
                    placeholder="Confirm your password"
                  />
                </FormGroup>
                
                <FormGroup
                  name="agreeTerms"
                  required
                >
                  <Checkbox
                    label="I agree to the terms and conditions"
                  />
                </FormGroup>
                
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Register</button>
                </div>
              </Form>
              
              {submittedValues && (
                <div className="form-result">
                  <h3>Form Values:</h3>
                  <pre>{JSON.stringify(submittedValues, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'contact-form' && (
          <div className="demo-section">
            <h2>Contact Form</h2>
            <p>A contact form with file upload capability.</p>
            
            <div className="demo-example">
              <Form
                initialValues={{
                  name: '',
                  email: '',
                  subject: '',
                  message: '',
                  attachments: []
                }}
                validationSchema={contactValidationSchema}
                onSubmit={handleSubmit}
                validateOnBlur={true}
                validateOnSubmit={true}
              >
                <FormGroup
                  name="name"
                  label="Your Name"
                  required
                >
                  <Input
                    type="text"
                    placeholder="Enter your name"
                  />
                </FormGroup>
                
                <FormGroup
                  name="email"
                  label="Email Address"
                  required
                >
                  <Input
                    type="email"
                    placeholder="Enter your email"
                  />
                </FormGroup>
                
                <FormGroup
                  name="subject"
                  label="Subject"
                  required
                >
                  <Input
                    type="text"
                    placeholder="Enter the subject"
                  />
                </FormGroup>
                
                <FormGroup
                  name="message"
                  label="Message"
                  required
                >
                  <textarea
                    className="form-control"
                    placeholder="Enter your message"
                    rows={5}
                  ></textarea>
                </FormGroup>
                
                <FormGroup
                  name="attachments"
                  label="Attachments"
                >
                  <FileUpload
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    dragDrop
                    label="Upload Files"
                  />
                </FormGroup>
                
                <div className="form-actions">
                  <button type="reset" className="btn btn-secondary">Reset</button>
                  <button type="submit" className="btn btn-primary">Send Message</button>
                </div>
              </Form>
              
              {submittedValues && (
                <div className="form-result">
                  <h3>Form Values:</h3>
                  <pre>{JSON.stringify(submittedValues, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'profile-form' && (
          <div className="demo-section">
            <h2>Profile Form</h2>
            <p>A profile form with various input types.</p>
            
            <div className="demo-example">
              <Form
                initialValues={{
                  fullName: '',
                  username: '',
                  bio: '',
                  country: '',
                  gender: '',
                  interests: [],
                  notifications: {
                    email: true,
                    sms: false,
                    push: true
                  }
                }}
                validationSchema={profileValidationSchema}
                onSubmit={handleSubmit}
                validateOnBlur={true}
                validateOnSubmit={true}
              >
                <FormGroup
                  name="fullName"
                  label="Full Name"
                  required
                >
                  <Input
                    type="text"
                    placeholder="Enter your full name"
                  />
                </FormGroup>
                
                <FormGroup
                  name="username"
                  label="Username"
                  required
                  helpText="Username must be 3-20 characters and can only contain letters, numbers, and underscores"
                >
                  <Input
                    type="text"
                    placeholder="Choose a username"
                  />
                </FormGroup>
                
                <FormGroup
                  name="bio"
                  label="Bio"
                  helpText="Tell us about yourself (max 200 characters)"
                >
                  <textarea
                    className="form-control"
                    placeholder="Enter a short bio"
                    rows={3}
                  ></textarea>
                </FormGroup>
                
                <FormGroup
                  name="country"
                  label="Country"
                  required
                >
                  <Select
                    options={[
                      { value: '', label: 'Select your country', disabled: true },
                      { value: 'us', label: 'United States' },
                      { value: 'ca', label: 'Canada' },
                      { value: 'uk', label: 'United Kingdom' },
                      { value: 'au', label: 'Australia' },
                      { group: 'Europe', options: [
                        { value: 'fr', label: 'France' },
                        { value: 'de', label: 'Germany' },
                        { value: 'es', label: 'Spain' },
                        { value: 'it', label: 'Italy' }
                      ]},
                      { group: 'Asia', options: [
                        { value: 'jp', label: 'Japan' },
                        { value: 'cn', label: 'China' },
                        { value: 'in', label: 'India' },
                        { value: 'sg', label: 'Singapore' }
                      ]}
                    ]}
                  />
                </FormGroup>
                
                <FormGroup
                  name="gender"
                  label="Gender"
                >
                  <div className="radio-group">
                    <Radio
                      name="gender"
                      value="male"
                      label="Male"
                    />
                    <Radio
                      name="gender"
                      value="female"
                      label="Female"
                    />
                    <Radio
                      name="gender"
                      value="other"
                      label="Other"
                    />
                    <Radio
                      name="gender"
                      value="prefer-not-to-say"
                      label="Prefer not to say"
                    />
                  </div>
                </FormGroup>
                
                <FormGroup
                  name="interests"
                  label="Interests"
                >
                  <div className="checkbox-group">
                    <Checkbox
                      name="interests"
                      value="technology"
                      label="Technology"
                    />
                    <Checkbox
                      name="interests"
                      value="sports"
                      label="Sports"
                    />
                    <Checkbox
                      name="interests"
                      value="music"
                      label="Music"
                    />
                    <Checkbox
                      name="interests"
                      value="art"
                      label="Art"
                    />
                    <Checkbox
                      name="interests"
                      value="travel"
                      label="Travel"
                    />
                  </div>
                </FormGroup>
                
                <FormGroup
                  name="notifications"
                  label="Notification Preferences"
                >
                  <div className="checkbox-group">
                    <Checkbox
                      name="notifications.email"
                      label="Email notifications"
                    />
                    <Checkbox
                      name="notifications.sms"
                      label="SMS notifications"
                    />
                    <Checkbox
                      name="notifications.push"
                      label="Push notifications"
                    />
                  </div>
                </FormGroup>
                
                <div className="form-actions">
                  <button type="reset" className="btn btn-secondary">Reset</button>
                  <button type="submit" className="btn btn-primary">Save Profile</button>
                </div>
              </Form>
              
              {submittedValues && (
                <div className="form-result">
                  <h3>Form Values:</h3>
                  <pre>{JSON.stringify(submittedValues, null, 2)}</pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormsDemo;
