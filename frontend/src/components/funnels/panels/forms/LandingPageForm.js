import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { FaExternalLinkAlt, FaCopy, FaCheck } from 'react-icons/fa';

const LandingPageForm = ({ node, onUpdate, availablePages }) => {
  const { t } = useTranslation('courses');
  const [formData, setFormData] = useState({
    label: '',
    slug: '',
    status: 'draft',
    seoTitle: '',
    seoDescription: ''
  });
  const [copied, setCopied] = useState(false);
  const [pageData, setPageData] = useState(null);

  // Initialize form data from node
  useEffect(() => {
    if (node && node.data) {
      setFormData({
        label: node.data.label || '',
        slug: node.data.slug || '',
        status: node.data.status || 'draft',
        seoTitle: node.data.seoTitle || '',
        seoDescription: node.data.seoDescription || ''
      });

      // Find full page data from availablePages
      if (availablePages && availablePages.length > 0) {
        const fullPageData = availablePages.find(page => page._id === node.id);
        if (fullPageData) {
          setPageData(fullPageData);
        }
      }
    }
  }, [node, availablePages]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Update node data in real-time
    onUpdate(node.id, { [name]: value });
  };

  const handleStatusChange = (e) => {
    const status = e.target.value;
    setFormData(prev => ({
      ...prev,
      status
    }));
    onUpdate(node.id, { status });
  };

  const copyToClipboard = () => {
    const url = `${window.location.origin}/p/${formData.slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const openPreview = () => {
    window.open(`/p/${formData.slug}`, '_blank');
  };

  return (
    <div className="landing-page-form">
      <div className="form-group">
        <label htmlFor="label">{t('funnels.pageTitle')}</label>
        <input
          type="text"
          id="label"
          name="label"
          className="form-control"
          value={formData.label}
          onChange={handleChange}
          placeholder={t('funnels.enterPageTitle')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="slug">{t('funnels.pageSlug')}</label>
        <div className="input-group">
          <input
            type="text"
            id="slug"
            name="slug"
            className="form-control"
            value={formData.slug}
            onChange={handleChange}
            placeholder={t('funnels.enterPageSlug')}
          />
          <div className="input-group-append">
            <button 
              className="btn btn-outline-secondary" 
              type="button"
              onClick={copyToClipboard}
              title={t('common.copyToClipboard')}
            >
              {copied ? <FaCheck /> : <FaCopy />}
            </button>
          </div>
        </div>
        <small className="text-muted">
          {window.location.origin}/p/{formData.slug}
        </small>
      </div>

      <div className="form-group">
        <label htmlFor="status">{t('funnels.pageStatus')}</label>
        <select
          id="status"
          name="status"
          className="form-select"
          value={formData.status}
          onChange={handleStatusChange}
        >
          <option value="draft">{t('funnels.statusDraft')}</option>
          <option value="published">{t('funnels.statusPublished')}</option>
          <option value="archived">{t('funnels.statusArchived')}</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="seoTitle">{t('funnels.seoTitle')}</label>
        <input
          type="text"
          id="seoTitle"
          name="seoTitle"
          className="form-control"
          value={formData.seoTitle}
          onChange={handleChange}
          placeholder={t('funnels.enterSeoTitle')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="seoDescription">{t('funnels.seoDescription')}</label>
        <textarea
          id="seoDescription"
          name="seoDescription"
          className="form-control"
          value={formData.seoDescription}
          onChange={handleChange}
          placeholder={t('funnels.enterSeoDescription')}
          rows={3}
        />
      </div>

      {pageData && (
        <div className="page-stats-section">
          <h4>{t('funnels.pageStatistics')}</h4>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">{t('funnels.views')}</div>
              <div className="stat-value">{pageData.analytics?.views || 0}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('funnels.conversions')}</div>
              <div className="stat-value">{pageData.analytics?.conversions || 0}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('funnels.conversionRate')}</div>
              <div className="stat-value">{pageData.analytics?.conversionRate || '0%'}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">{t('funnels.avgTimeOnPage')}</div>
              <div className="stat-value">{pageData.analytics?.avgTimeOnPage || '0s'}</div>
            </div>
          </div>
        </div>
      )}

      <div className="form-actions">
        <button
          className="btn btn-outline-secondary"
          onClick={openPreview}
        >
          <FaExternalLinkAlt className="me-2" />
          {t('funnels.preview')}
        </button>
        <button
          className="btn btn-primary"
          onClick={() => node.data.onEdit && node.data.onEdit()}
        >
          {t('funnels.editPage')}
        </button>
      </div>
    </div>
  );
};

LandingPageForm.propTypes = {
  node: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired,
  availablePages: PropTypes.array
};

export default LandingPageForm;
