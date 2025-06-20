import React, {useState, useCallback} from 'react';
import TreeView from './TreeView';
import { FolderIcon, FileIcon, DocumentIcon, ImageIcon, VideoIcon } from '../icons';
import './TreeViewDemo.css';

const TreeViewDemo = () => {
  // Sample hierarchical data for the tree view
  const fileSystemData = mockData.TreeViewDemo_fileSystemData;

  const courseStructureData = mockData.TreeViewDemo_courseStructureData;

  // State for selected nodes
  const [selectedFileNode, setSelectedFileNode] = useState(null);
  const [selectedCourseNodes, setSelectedCourseNodes] = useState([]);
  const [activeTab, setActiveTab] = useState('file-system');

  // Custom render functions for file system tree
  const renderFileIcon = (node) => {
    let icon;
    
    if (node.type === 'folder') {
      icon = <FolderIcon className="tree-file-icon folder" />;
    } else if (node.type === 'file') {
      switch (node.fileType) {
        case 'js':
        case 'json':
          icon = <FileIcon className="tree-file-icon js" />;
          break;
        case 'css':
          icon = <FileIcon className="tree-file-icon css" />;
          break;
        case 'html':
          icon = <FileIcon className="tree-file-icon html" />;
          break;
        case 'md':
          icon = <DocumentIcon className="tree-file-icon document" />;
          break;
        default:
          icon = <FileIcon className="tree-file-icon" />;
      }
    }
    
    return <span className="tree-node-icon">{icon}</span>;
  };

  // Custom render functions for course structure tree
  const renderCourseIcon = (node) => {
    let icon;
    
    switch (node.type) {
      case 'course':
        icon = <FolderIcon className="tree-course-icon course" />;
        break;
      case 'module':
        icon = <FolderIcon className="tree-course-icon module" />;
        break;
      case 'lesson':
        if (node.contentType === 'video') {
          icon = <VideoIcon className="tree-course-icon video" />;
        } else {
          icon = <DocumentIcon className="tree-course-icon document" />;
        }
        break;
      case 'quiz':
        icon = <DocumentIcon className="tree-course-icon quiz" />;
        break;
      default:
        icon = <DocumentIcon className="tree-course-icon" />;
    }
    
    return <span className="tree-node-icon">{icon}</span>;
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="tree-view-demo">
      <h1>TreeView Component</h1>
      <p className="description">
        The TreeView component is designed for displaying and interacting with hierarchical data structures.
        It supports features like selection, expansion, custom rendering, and more.
      </p>

      <div className="demo-tabs">
        <button 
          className={`demo-tab ${activeTab === 'file-system' ? 'active' : ''}`}
          onClick={() => handleTabChange('file-system')}
        >
          File System Example
        </button>
        <button 
          className={`demo-tab ${activeTab === 'course-structure' ? 'active' : ''}`}
          onClick={() => handleTabChange('course-structure')}
        >
          Course Structure Example
        </button>
      </div>

      <div className="demo-content">
        {activeTab === 'file-system' && (
          <div className="demo-section">
            <h2>File System Example</h2>
            <p>A tree view representing a file system structure with custom icons based on file types.</p>
            
            <div className="demo-example">
              <div className="file-explorer">
                <div className="file-explorer-tree">
                  <TreeView 
                    data={fileSystemData}
                    labelKey="label"
                    childrenKey="children"
                    idKey="id"
                    onNodeSelect={setSelectedFileNode}
                    expandedIds={['root-1', 'folder-1']}
                    renderIcon={renderFileIcon}
                  />
                </div>
                <div className="file-explorer-preview">
                  {selectedFileNode ? (
                    <div className="file-preview">
                      <h3>{selectedFileNode.label}</h3>
                      <p>Type: {selectedFileNode.type}</p>
                      {selectedFileNode.fileType && <p>File Extension: {selectedFileNode.fileType}</p>}
                      <p>Path: {getNodePath(selectedFileNode, fileSystemData)}</p>
                    </div>
                  ) : (
                    <div className="no-selection">
                      <p>Select a file or folder to view details</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { TreeView } from '../common/trees';

const fileSystemData = mockData.TreeViewDemo_fileSystemData;

const renderFileIcon = (node) => {
  // Custom icon rendering logic
};

<TreeView 
  data={fileSystemData}
  labelKey="label"
  childrenKey="children"
  idKey="id"
  onNodeSelect={handleNodeSelect}
  expandedIds={['root-1', 'folder-1']}
  renderIcon={renderFileIcon}
/>`}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'course-structure' && (
          <div className="demo-section">
            <h2>Course Structure Example</h2>
            <p>A tree view representing a course structure with multi-selection and checkboxes.</p>
            
            <div className="demo-example">
              <div className="course-explorer">
                <div className="course-explorer-tree">
                  <TreeView 
                    data={courseStructureData}
                    labelKey="label"
                    childrenKey="children"
                    idKey="id"
                    onNodeSelect={setSelectedCourseNodes}
                    expandedIds={['course-1', 'module-1']}
                    renderIcon={renderCourseIcon}
                    showCheckbox={true}
                    multiSelect={true}
                  />
                </div>
                <div className="course-explorer-preview">
                  <h3>Selected Items</h3>
                  {selectedCourseNodes.length > 0 ? (
                    <ul className="selected-items-list">
                      {selectedCourseNodes.map(node => (
                        <li key={node.id}>
                          {node.label} <span className="item-type">({node.type})</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="no-selection">
                      <p>Select one or more items from the course structure</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { TreeView } from '../common/trees';
imconst courseStructureData = mockData.TreeViewDemo_courseStructureData;
      // ... nested structure
    ]
  }
];

const renderCourseIcon = (node) => {
  // Custom icon rendering logic
};

<TreeView 
  data={courseStructureData}
  labelKey="label"
  childrenKey="children"
  idKey="id"
  onNodeSelect={handleMultiSelect}
  expandedIds={['course-1', 'module-1']}
  renderIcon={renderCourseIcon}
  showCheckbox={true}
  multiSelect={true}
/>`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to get the path of a node
const getNodePath = (node, data, path = '') => {
  if (!node) return '';
  
  // Simple implementation for demo purposes
  // In a real app, you would need to traverse the tree to find the path
  if (node.type === 'folder') {
    return `/${node.label}`;
  } else {
    return `/src/${node.label}`;
  }
};

export default TreeViewDemo;
