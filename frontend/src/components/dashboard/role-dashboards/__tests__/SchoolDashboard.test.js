import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../../../localization/i18n';
import SchoolDashboard from '../SchoolDashboard';
import * as schoolService from '../../../../services/schoolService';

// Mock the school service
jest.mock('../../../../services/schoolService');

// Mock data
const mockSchoolStats = {
  data: {
    totalTeachers: 12,
    totalStudents: 248,
    totalCourses: 15,
    monthlyRevenue: 8500,
    activeEnrollments: 180,
    completionRate: 85
  }
};

const mockTeachers = {
  data: [
    {
      id: 1,
      name: "Sarah Johnson",
      avatar: "https://picsum.photos/seed/teacher1/100",
      department: "Web Development",
      courses: 4,
      students: 87,
      rating: 4.8,
      status: "active"
    }
  ]
};

const mockRecentActivity = {
  data: [
    {
      id: 1,
      student: { name: "John Doe" },
      course: { name: "React Fundamentals" },
      enrolledAt: new Date().toISOString(),
      status: "active"
    }
  ]
};

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    <I18nextProvider i18n={i18n}>
      {children}
    </I18nextProvider>
  </BrowserRouter>
);

describe('SchoolDashboard', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Setup default mock implementations
    schoolService.getSchoolStats.mockResolvedValue(mockSchoolStats);
    schoolService.getTeachers.mockResolvedValue(mockTeachers);
    schoolService.getRecentActivity.mockResolvedValue(mockRecentActivity);
  });

  it('renders school dashboard with loading state initially', () => {
    render(
      <TestWrapper>
        <SchoolDashboard />
      </TestWrapper>
    );

    expect(screen.getByTestId('loading-spinner') || screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays school statistics after loading', async () => {
    render(
      <TestWrapper>
        <SchoolDashboard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('248')).toBeInTheDocument(); // Total students
      expect(screen.getByText('12')).toBeInTheDocument(); // Total teachers
      expect(screen.getByText('15')).toBeInTheDocument(); // Total courses
    });
  });

  it('displays teacher information', async () => {
    render(
      <TestWrapper>
        <SchoolDashboard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Sarah Johnson')).toBeInTheDocument();
      expect(screen.getByText('Web Development')).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    // Mock API failure
    schoolService.getSchoolStats.mockRejectedValue(new Error('API Error'));
    schoolService.getTeachers.mockRejectedValue(new Error('API Error'));
    schoolService.getRecentActivity.mockRejectedValue(new Error('API Error'));

    render(
      <TestWrapper>
        <SchoolDashboard />
      </TestWrapper>
    );

    // Should still render with fallback data
    await waitFor(() => {
      expect(screen.getByText(/school dashboard/i)).toBeInTheDocument();
    });
  });

  it('renders invite teacher link', async () => {
    render(
      <TestWrapper>
        <SchoolDashboard />
      </TestWrapper>
    );

    await waitFor(() => {
      const inviteLink = screen.getByRole('link', { name: /invite new teacher/i });
      expect(inviteLink).toBeInTheDocument();
      expect(inviteLink).toHaveAttribute('href', '/school/teachers/invite');
    });
  });
});