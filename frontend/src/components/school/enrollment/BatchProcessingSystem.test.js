import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import BatchProcessingSystem from './BatchProcessingSystem';
import { getBatchJobs, getBatchJobDetails, retryBatchJob, deleteBatchJob, downloadBatchJobResults } from '../../../services/schoolService';

// Mock the API service functions
jest.mock('../../../services/schoolService', () => ({
  getBatchJobs: jest.fn(),
  getBatchJobDetails: jest.fn(),
  retryBatchJob: jest.fn(),
  deleteBatchJob: jest.fn(),
  downloadBatchJobResults: jest.fn()
}));

// Mock react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, options) => {
      if (options) {
        // Handle interpolation for simple cases
        let text = key;
        Object.keys(options).forEach(optionKey => {
          if (optionKey !== 'count') {
            text = text.replace(`{{${optionKey}}}`, options[optionKey]);
          }
        });
        return text;
      }
      return key;
    },
    i18n: { changeLanguage: jest.fn() }
  })
}));

// Sample batch job data for testing
const mockBatchJobs = [
  {
    id: '1',
    name: 'Student Import',
    type: 'import',
    status: 'completed',
    createdAt: '2023-06-10T10:00:00Z',
    completedAt: '2023-06-10T10:05:00Z',
    processedItems: 100,
    totalItems: 100,
    failedItems: 0
  },
  {
    id: '2',
    name: 'Course Enrollment',
    type: 'enrollment',
    status: 'processing',
    createdAt: '2023-06-11T09:00:00Z',
    completedAt: null,
    processedItems: 50,
    totalItems: 100,
    failedItems: 0
  },
  {
    id: '3',
    name: 'Grade Export',
    type: 'export',
    status: 'failed',
    createdAt: '2023-06-09T14:00:00Z',
    completedAt: '2023-06-09T14:02:00Z',
    processedItems: 75,
    totalItems: 100,
    failedItems: 25
  }
];

// Sample job details for testing
const mockJobDetails = {
  id: '1',
  name: 'Student Import',
  type: 'import',
  status: 'completed',
  createdAt: '2023-06-10T10:00:00Z',
  completedAt: '2023-06-10T10:05:00Z',
  processedItems: 100,
  totalItems: 100,
  failedItems: 0,
  logs: [
    { timestamp: '2023-06-10T10:00:00Z', level: 'info', message: 'Starting import' },
    { timestamp: '2023-06-10T10:02:30Z', level: 'info', message: 'Processed 50 items' },
    { timestamp: '2023-06-10T10:05:00Z', level: 'info', message: 'Import completed successfully' }
  ]
};

describe('BatchProcessingSystem Component', () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock successful API responses
    getBatchJobs.mockResolvedValue(mockBatchJobs);
    getBatchJobDetails.mockResolvedValue(mockJobDetails);
    retryBatchJob.mockResolvedValue({ success: true });
    deleteBatchJob.mockResolvedValue({ success: true });
    downloadBatchJobResults.mockImplementation(() => {
      // Mock the download functionality
      return Promise.resolve({ success: true });
    });
    
    // Mock timer functions
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders batch processing system with loading state', async () => {
    render(<BatchProcessingSystem />);
    
    // Check if loading state is displayed initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    
    // Wait for the data to load
    await waitFor(() => {
      expect(getBatchJobs).toHaveBeenCalledTimes(1);
    });
  });

  test('displays batch jobs after loading', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Check if job names are displayed
    expect(screen.getByText('Student Import')).toBeInTheDocument();
    expect(screen.getByText('Course Enrollment')).toBeInTheDocument();
    expect(screen.getByText('Grade Export')).toBeInTheDocument();
  });

  test('opens job details modal when view details button is clicked', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click the view details button for the first job
    const viewDetailsButtons = screen.getAllByLabelText(/view details/i);
    fireEvent.click(viewDetailsButtons[0]);
    
    // Check if the modal is displayed with job details
    await waitFor(() => {
      expect(getBatchJobDetails).toHaveBeenCalledWith('1');
      expect(screen.getByText('Job Details: Student Import')).toBeInTheDocument();
    });
    
    // Check if logs are displayed
    expect(screen.getByText('Starting import')).toBeInTheDocument();
    expect(screen.getByText('Import completed successfully')).toBeInTheDocument();
  });

  test('retries a failed job when retry button is clicked', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click the retry button for the failed job
    const retryButtons = screen.getAllByLabelText(/retry job/i);
    fireEvent.click(retryButtons[0]);
    
    // Check if the retry API was called
    await waitFor(() => {
      expect(retryBatchJob).toHaveBeenCalledWith('3');
    });
    
    // Check if success message is displayed
    expect(screen.getByText(/job has been queued for retry/i)).toBeInTheDocument();
  });

  test('shows delete confirmation when delete button is clicked', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click the delete button for a job
    const deleteButtons = screen.getAllByLabelText(/delete job/i);
    fireEvent.click(deleteButtons[0]);
    
    // Check if confirmation modal is displayed
    expect(screen.getByText(/confirm deletion/i)).toBeInTheDocument();
    expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();
  });

  test('deletes a job when confirmed in the delete modal', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click the delete button for a job
    const deleteButtons = screen.getAllByLabelText(/delete job/i);
    fireEvent.click(deleteButtons[0]);
    
    // Confirm deletion
    const confirmDeleteButton = screen.getByText(/yes, delete/i);
    fireEvent.click(confirmDeleteButton);
    
    // Check if the delete API was called
    await waitFor(() => {
      expect(deleteBatchJob).toHaveBeenCalledWith('1');
    });
    
    // Check if success message is displayed
    expect(screen.getByText(/job has been deleted/i)).toBeInTheDocument();
  });

  test('downloads job results when download button is clicked', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Find and click the download button for a completed job
    const downloadButtons = screen.getAllByLabelText(/download results/i);
    fireEvent.click(downloadButtons[0]);
    
    // Check if the download API was called
    await waitFor(() => {
      expect(downloadBatchJobResults).toHaveBeenCalledWith('1');
    });
    
    // Check if success message is displayed
    expect(screen.getByText(/download initiated/i)).toBeInTheDocument();
  });

  test('auto-refreshes batch jobs data at regular intervals', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for initial data load
    await waitFor(() => {
      expect(getBatchJobs).toHaveBeenCalledTimes(1);
    });
    
    // Fast-forward time by 30 seconds
    act(() => {
      jest.advanceTimersByTime(30000);
    });
    
    // Check if getBatchJobs was called again
    expect(getBatchJobs).toHaveBeenCalledTimes(2);
    
    // Fast-forward time by another 30 seconds
    act(() => {
      jest.advanceTimersByTime(30000);
    });
    
    // Check if getBatchJobs was called a third time
    expect(getBatchJobs).toHaveBeenCalledTimes(3);
  });

  test('handles API errors gracefully', async () => {
    // Mock API error
    getBatchJobs.mockRejectedValueOnce(new Error('Failed to fetch'));
    
    render(<BatchProcessingSystem />);
    
    // Wait for error message to be displayed
    await waitFor(() => {
      expect(screen.getByText(/failed to load batch jobs/i)).toBeInTheDocument();
    });
  });

  test('disables buttons during API operations', async () => {
    render(<BatchProcessingSystem />);
    
    // Wait for the batch jobs to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    
    // Mock a pending API call
    let resolvePromise;
    retryBatchJob.mockImplementationOnce(() => new Promise(resolve => {
      resolvePromise = resolve;
    }));
    
    // Find and click the retry button for the failed job
    const retryButtons = screen.getAllByLabelText(/retry job/i);
    fireEvent.click(retryButtons[0]);
    
    // Check if the button is disabled and shows spinner
    await waitFor(() => {
      expect(retryButtons[0]).toBeDisabled();
      expect(screen.getByLabelText(/retry job/i).querySelector('.spinner-icon')).toBeInTheDocument();
    });
    
    // Resolve the API call
    act(() => {
      resolvePromise({ success: true });
    });
    
    // Check if the button is enabled again
    await waitFor(() => {
      expect(screen.getAllByLabelText(/retry job/i)[0]).not.toBeDisabled();
    });
  });
});
