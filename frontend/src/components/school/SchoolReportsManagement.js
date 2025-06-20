import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaFileAlt,
  FaDownload,
  FaCalendarAlt,
  FaFilter,
  FaPlus,
  FaEye,
  FaTrash,
  FaSpinner,
  FaExclamationTriangle,
  FaSearch,
  FaChartLine,
  FaUsers,
  FaBook,
  FaDollarSign,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf
} from 'react-icons/fa';
import { getReports, generateReport, deleteReport, downloadReport } from '../../services/schoolService';

const SchoolReportsManagement = () => {
  const { t } = useTranslation('reports');
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [newReport, setNewReport] = useState({
    type: 'student_analytics',
    title: '',
    description: '',
    dateRange: {
      start: '',
      end: ''
    },
    filters: {
      departments: [],
      courses: [],
      instructors: []
    }
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const reportsData = await getReports();
      
      setReports(reportsData.data || [
        {
          id: 1,
          title: 'Monthly Student Analytics Report',
          type: 'student_analytics',
          status: 'completed',
          createdAt: '2024-01-20T10:30:00Z',
          completedAt: '2024-01-20T10:35:00Z',
          createdBy: 'Admin User',
          fileSize: '2.5 MB',
          downloadCount: 12,
          description: 'Comprehensive analysis of student enrollment, progress, and completion rates for January 2024.'
        },
        {
          id: 2,
          title: 'Course Performance Report',
          type: 'course_analytics',
          status: 'completed',
          createdAt: '2024-01-19T14:20:00Z',
          completedAt: '2024-01-19T14:28:00Z',
          createdBy: 'Admin User',
          fileSize: '1.8 MB',
          downloadCount: 8,
          description: 'Analysis of course enrollment rates, completion rates, and student satisfaction scores.'
        },
        {
          id: 3,
          title: 'Instructor Performance Review',
          type: 'instructor_analytics',
          status: 'processing',
          createdAt: '2024-01-21T09:15:00Z',
          completedAt: null,
          createdBy: 'Admin User',
          fileSize: null,
          downloadCount: 0,
          description: 'Quarterly review of instructor performance metrics and student feedback.'
        },
        {
          id: 4,
          title: 'Financial Summary Report',
          type: 'financial',
          status: 'completed',
          createdAt: '2024-01-18T16:45:00Z',
          completedAt: '2024-01-18T16:52:00Z',
          createdBy: 'Finance Manager',
          fileSize: '3.2 MB',
          downloadCount: 15,
          description: 'Monthly financial summary including revenue, expenses, and profit analysis.'
        },
        {
          id: 5,
          title: 'Enrollment Trends Report',
          type: 'enrollment',
          status: 'failed',
          createdAt: '2024-01-17T11:30:00Z',
          completedAt: null,
          createdBy: 'Admin User',
          fileSize: null,
          downloadCount: 0,
          description: 'Analysis of enrollment trends and patterns over the past quarter.'
        },
        {
          id: 6,
          title: 'Custom Analytics Report',
          type: 'custom',
          status: 'completed',
          createdAt: '2024-01-16T13:20:00Z',
          completedAt: '2024-01-16T13:35:00Z',
          createdBy: 'Data Analyst',
          fileSize: '4.1 MB',
          downloadCount: 6,
          description: 'Custom report focusing on specific metrics requested by the management team.'
        }
      ]);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const reportData = await generateReport(newReport);
      setReports(prev => [reportData.data, ...prev]);
      setShowGenerateModal(false);
      setNewReport({
        type: 'student_analytics',
        title: '',
        description: '',
        dateRange: { start: '', end: '' },
        filters: { departments: [], courses: [], instructors: [] }
      });
      alert(t('generate.success', 'Report generation started successfully'));
    } catch (err) {
      console.error('Error generating report:', err);
      alert(t('generate.error', 'Error generating report'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadReport = async (reportId) => {
    try {
      await downloadReport(reportId);
      // Update download count
      setReports(prev => prev.map(report => 
        report.id === reportId 
          ? { ...report, downloadCount: report.downloadCount + 1 }
          : report
      ));
    } catch (err) {
      console.error('Error downloading report:', err);
      alert(t('download.error', 'Error downloading report'));
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm(t('delete.confirm', 'Are you sure you want to delete this report?'))) {
      return;
    }

    try {
      await deleteReport(reportId);
      setReports(prev => prev.filter(report => report.id !== reportId));
      alert(t('delete.success', 'Report deleted successfully'));
    } catch (err) {
      console.error('Error deleting report:', err);
      alert(t('delete.error', 'Error deleting report'));
    }
  };

  const getReportTypeIcon = (type) => {
    const icons = {
      student_analytics: FaUsers,
      course_analytics: FaBook,
      instructor_analytics: FaChalkboardTeacher,
      financial: FaDollarSign,
      enrollment: FaGraduationCap,
      custom: FaChartLine
    };
    const IconComponent = icons[type] || FaFileAlt;
    return <IconComponent className="h-5 w-5" />;
  };

  const getReportTypeName = (type) => {
    const names = {
      student_analytics: t('types.studentAnalytics', 'Student Analytics'),
      course_analytics: t('types.courseAnalytics', 'Course Analytics'),
      instructor_analytics: t('types.instructorAnalytics', 'Instructor Analytics'),
      financial: t('types.financial', 'Financial'),
      enrollment: t('types.enrollment', 'Enrollment'),
      custom: t('types.custom', 'Custom')
    };
    return names[type] || type;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { color: 'green', text: t('status.completed', 'Completed'), icon: FaCheckCircle },
      processing: { color: 'yellow', text: t('status.processing', 'Processing'), icon: FaHourglassHalf },
      failed: { color: 'red', text: t('status.failed', 'Failed'), icon: FaTimesCircle }
    };

    const config = statusConfig[status] || statusConfig.processing;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-800`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || report.type === selectedType;
    const matchesStatus = selectedStatus === 'all' || report.status === selectedStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-2">{t('loading', 'Loading reports...')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaExclamationTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('error.title', 'Error')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchReports}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="school-reports-management p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title', 'Reports Management')}</h1>
            <p className="text-gray-600 mt-1">{t('subtitle', 'Generate and manage school reports')}</p>
          </div>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <FaPlus className="mr-2" />
            {t('actions.generateReport', 'Generate Report')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('filters.search', 'Search reports...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('filters.allTypes', 'All Types')}</option>
            <option value="student_analytics">{t('types.studentAnalytics', 'Student Analytics')}</option>
            <option value="course_analytics">{t('types.courseAnalytics', 'Course Analytics')}</option>
            <option value="instructor_analytics">{t('types.instructorAnalytics', 'Instructor Analytics')}</option>
            <option value="financial">{t('types.financial', 'Financial')}</option>
            <option value="enrollment">{t('types.enrollment', 'Enrollment')}</option>
            <option value="custom">{t('types.custom', 'Custom')}</option>
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('filters.allStatuses', 'All Statuses')}</option>
            <option value="completed">{t('status.completed', 'Completed')}</option>
            <option value="processing">{t('status.processing', 'Processing')}</option>
            <option value="failed">{t('status.failed', 'Failed')}</option>
          </select>
          <div className="flex items-center text-sm text-gray-600">
            {t('results.showing', 'Showing')} {filteredReports.length} {t('results.of', 'of')} {reports.length} {t('results.reports', 'reports')}
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-lg shadow-md">
        {filteredReports.length === 0 ? (
          <div className="text-center py-12">
            <FaFileAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('empty.title', 'No reports found')}</h3>
            <p className="text-gray-600 mb-4">{t('empty.description', 'No reports match your current filters.')}</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedStatus('all');
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              {t('actions.clearFilters', 'Clear filters')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredReports.map((report) => (
              <div key={report.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                        {getReportTypeIcon(report.type)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900 truncate">{report.title}</h3>
                        {getStatusBadge(report.status)}
                        <span className="text-sm text-gray-500">{getReportTypeName(report.type)}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{report.description}</p>
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center">
                          <FaCalendarAlt className="h-4 w-4 mr-1" />
                          <span>{t('report.created', 'Created')}: {new Date(report.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center">
                          <FaUsers className="h-4 w-4 mr-1" />
                          <span>{t('report.createdBy', 'By')}: {report.createdBy}</span>
                        </div>
                        {report.fileSize && (
                          <div className="flex items-center">
                            <FaFileAlt className="h-4 w-4 mr-1" />
                            <span>{t('report.size', 'Size')}: {report.fileSize}</span>
                          </div>
                        )}
                        {report.downloadCount > 0 && (
                          <div className="flex items-center">
                            <FaDownload className="h-4 w-4 mr-1" />
                            <span>{report.downloadCount} {t('report.downloads', 'downloads')}</span>
                          </div>
                        )}
                        {report.completedAt && (
                          <div className="flex items-center">
                            <FaClock className="h-4 w-4 mr-1" />
                            <span>{t('report.completed', 'Completed')}: {new Date(report.completedAt).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    {report.status === 'completed' && (
                      <button
                        onClick={() => handleDownloadReport(report.id)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg"
                        title={t('actions.download', 'Download')}
                      >
                        <FaDownload className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteReport(report.id)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                      title={t('actions.delete', 'Delete')}
                    >
                      <FaTrash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Report Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">{t('generate.title', 'Generate New Report')}</h2>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FaTimesCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('generate.type', 'Report Type')}
                </label>
                <select
                  value={newReport.type}
                  onChange={(e) => setNewReport(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="student_analytics">{t('types.studentAnalytics', 'Student Analytics')}</option>
                  <option value="course_analytics">{t('types.courseAnalytics', 'Course Analytics')}</option>
                  <option value="instructor_analytics">{t('types.instructorAnalytics', 'Instructor Analytics')}</option>
                  <option value="financial">{t('types.financial', 'Financial')}</option>
                  <option value="enrollment">{t('types.enrollment', 'Enrollment')}</option>
                  <option value="custom">{t('types.custom', 'Custom')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('generate.title', 'Report Title')}
                </label>
                <input
                  type="text"
                  value={newReport.title}
                  onChange={(e) => setNewReport(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('generate.titlePlaceholder', 'Enter report title...')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('generate.description', 'Description')}
                </label>
                <textarea
                  value={newReport.description}
                  onChange={(e) => setNewReport(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('generate.descriptionPlaceholder', 'Enter report description...')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('generate.startDate', 'Start Date')}
                  </label>
                  <input
                    type="date"
                    value={newReport.dateRange.start}
                    onChange={(e) => setNewReport(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, start: e.target.value }
                    }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('generate.endDate', 'End Date')}
                  </label>
                  <input
                    type="date"
                    value={newReport.dateRange.end}
                    onChange={(e) => setNewReport(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, end: e.target.value }
                    }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowGenerateModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                {t('actions.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleGenerateReport}
                disabled={isGenerating || !newReport.title || !newReport.dateRange.start || !newReport.dateRange.end}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {isGenerating ? <FaSpinner className="animate-spin mr-2" /> : <FaPlus className="mr-2" />}
                {t('actions.generate', 'Generate Report')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolReportsManagement;