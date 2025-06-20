import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import useTranslationManager from '../../localization/useTranslationManager';
import './TranslationImportExport.css';

const TranslationImportExport = ({ languages, namespaces }) => {
  const { t } = useTranslation('admin');
  const translationManager = useTranslationManager();
  
  const [exportLanguage, setExportLanguage] = useState('en');
  const [exportNamespace, setExportNamespace] = useState('all');
  const [exportFormat, setExportFormat] = useState('json');
  
  const [importLanguage, setImportLanguage] = useState('');
  const [importFile, setImportFile] = useState(null);
  const [importStatus, setImportStatus] = useState('');
  
  // Handle export language change
  const handleExportLanguageChange = (e) => {
    setExportLanguage(e.target.value);
  };
  
  // Handle export namespace change
  const handleExportNamespaceChange = (e) => {
    setExportNamespace(e.target.value);
  };
  
  // Handle export format change
  const handleExportFormatChange = (e) => {
    setExportFormat(e.target.value);
  };
  
  // Handle import language change
  const handleImportLanguageChange = (e) => {
    setImportLanguage(e.target.value);
  };
  
  // Handle file selection for import
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImportFile(file);
    setImportStatus('');
  };
  
  // Export translations
  const handleExport = () => {
    try {
      let exportData;
      
      if (exportNamespace === 'all') {
        // Export all namespaces
        exportData = translationManager.getTranslations(exportLanguage);
      } else {
        // Export specific namespace
        const allTranslations = translationManager.getTranslations(exportLanguage);
        exportData = { [exportNamespace]: allTranslations[exportNamespace] || {} };
      }
      
      // Convert to string based on format
      let dataString;
      let fileExtension;
      
      if (exportFormat === 'json') {
        dataString = JSON.stringify(exportData, null, 2);
        fileExtension = 'json';
      } else if (exportFormat === 'yaml') {
        // Simple YAML conversion (for demo purposes)
        // In a real app, use a proper YAML library
        dataString = jsonToYaml(exportData);
        fileExtension = 'yaml';
      }
      
      // Create filename
      const filename = exportNamespace === 'all' 
        ? `translations_${exportLanguage}.${fileExtension}`
        : `${exportNamespace}_${exportLanguage}.${fileExtension}`;
      
      // Create download link
      const blob = new Blob([dataString], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting translations:', error);
      alert(t('admin.exportError'));
    }
  };
  
  // Import translations
  const handleImport = () => {
    if (!importLanguage || !importFile) {
      setImportStatus('error');
      return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const fileContent = e.target.result;
        let importData;
        
        // Parse file content based on file type
        if (importFile.name.endsWith('.json')) {
          importData = JSON.parse(fileContent);
        } else if (importFile.name.endsWith('.yaml') || importFile.name.endsWith('.yml')) {
          // In a real app, use a proper YAML library
          alert(t('admin.yamlImportNotSupported'));
          setImportStatus('error');
          return;
        } else {
          alert(t('admin.unsupportedFileFormat'));
          setImportStatus('error');
          return;
        }
        
        // In a real application, this would send the data to the backend
        // For now, we'll just show a success message
        setImportStatus('success');
        
        // Reset file input
        setImportFile(null);
        document.getElementById('import-file').value = '';
      } catch (error) {
        console.error('Error importing translations:', error);
        setImportStatus('error');
      }
    };
    
    reader.onerror = () => {
      setImportStatus('error');
    };
    
    reader.readAsText(importFile);
  };
  
  // Simple JSON to YAML conversion (for demo purposes)
  const jsonToYaml = (json, indent = 0) => {
    let yaml = '';
    const spaces = ' '.repeat(indent);
    
    if (typeof json !== 'object' || json === null) {
      // Handle primitive values
      if (typeof json === 'string') {
        // Escape special characters and wrap in quotes if needed
        if (json.includes('\n') || json.includes('"') || json.includes("'")) {
          yaml += `${spaces}|\\n${json.split('\n').map(line => `${spaces}  ${line}`).join('\n')}`;
        } else if (json === '' || /^[0-9]/.test(json) || json.includes(' ')) {
          yaml += `${spaces}"${json}"`;
        } else {
          yaml += `${spaces}${json}`;
        }
      } else {
        yaml += `${spaces}${json}`;
      }
    } else if (Array.isArray(json)) {
      // Handle arrays
      for (const item of json) {
        yaml += `${spaces}- ${jsonToYaml(item, indent + 2)}\n`;
      }
    } else {
      // Handle objects
      for (const key in json) {
        if (typeof json[key] === 'object' && json[key] !== null) {
          yaml += `${spaces}${key}:\n${jsonToYaml(json[key], indent + 2)}`;
        } else {
          yaml += `${spaces}${key}: ${jsonToYaml(json[key])}\n`;
        }
      }
    }
    
    return yaml;
  };
  
  return (
    <div className="translation-import-export">
      <div className="import-export-header">
        <h2>{t('admin.importExport')}</h2>
        <p className="import-export-description">
          {t('admin.importExportDescription')}
        </p>
      </div>
      
      <div className="import-export-container">
        <div className="export-section">
          <h3>{t('admin.exportTranslations')}</h3>
          <p>{t('admin.exportDescription')}</p>
          
          <div className="export-form">
            <div className="form-group">
              <label htmlFor="export-language">{t('admin.language')}</label>
              <select 
                id="export-language" 
                value={exportLanguage}
                onChange={handleExportLanguageChange}
                className="form-select"
              >
                {languages.map(language => (
                  <option key={language.code} value={language.code}>
                    {language.flag} {language.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="export-namespace">{t('admin.namespace')}</label>
              <select 
                id="export-namespace" 
                value={exportNamespace}
                onChange={handleExportNamespaceChange}
                className="form-select"
              >
                <option value="all">{t('admin.allNamespaces')}</option>
                {namespaces.map(namespace => (
                  <option key={namespace} value={namespace}>
                    {namespace}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="export-format">{t('admin.fileFormat')}</label>
              <select 
                id="export-format" 
                value={exportFormat}
                onChange={handleExportFormatChange}
                className="form-select"
              >
                <option value="json">JSON</option>
                <option value="yaml">YAML</option>
              </select>
            </div>
            
            <button 
              className="btn btn-primary export-button"
              onClick={handleExport}
            >
              {t('admin.exportTranslations')}
            </button>
          </div>
        </div>
        
        <div className="import-section">
          <h3>{t('admin.importTranslations')}</h3>
          <p>{t('admin.importDescription')}</p>
          
          <div className="import-form">
            <div className="form-group">
              <label htmlFor="import-language">{t('admin.targetLanguage')}</label>
              <select 
                id="import-language" 
                value={importLanguage}
                onChange={handleImportLanguageChange}
                className="form-select"
              >
                <option value="">{t('admin.selectLanguage')}</option>
                {languages.map(language => (
                  <option key={language.code} value={language.code}>
                    {language.flag} {language.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="import-file">{t('admin.translationFile')}</label>
              <input 
                type="file" 
                id="import-file" 
                accept=".json,.yaml,.yml"
                onChange={handleFileChange}
                className="form-control"
              />
              <div className="file-help">
                {t('admin.supportedFormats')}: .json, .yaml, .yml
              </div>
            </div>
            
            {importStatus === 'success' && (
              <div className="import-success">
                <i className="fas fa-check-circle"></i>
                {t('admin.importSuccess')}
              </div>
            )}
            
            {importStatus === 'error' && (
              <div className="import-error">
                <i className="fas fa-exclamation-circle"></i>
                {t('admin.importError')}
              </div>
            )}
            
            <button 
              className="btn btn-primary import-button"
              onClick={handleImport}
              disabled={!importLanguage || !importFile}
            >
              {t('admin.importTranslations')}
            </button>
          </div>
        </div>
      </div>
      
      <div className="import-export-note">
        <div className="note-icon">
          <i className="fas fa-info-circle"></i>
        </div>
        <div className="note-content">
          <h4>{t('admin.importExportNote')}</h4>
          <p>{t('admin.importExportNoteContent')}</p>
        </div>
      </div>
    </div>
  );
};

TranslationImportExport.propTypes = {
  languages: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      flag: PropTypes.string.isRequired
    })
  ).isRequired,
  namespaces: PropTypes.arrayOf(PropTypes.string).isRequired
};

export default TranslationImportExport;

