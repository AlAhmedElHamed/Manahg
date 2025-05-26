import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import './TreeView.css';
import { ChevronRightIcon, ChevronDownIcon } from '../icons';

/**
 * TreeView component for displaying hierarchical data
 * @param {array} data - Array of tree node objects
 * @param {string} labelKey - Key in the data object to use as the node label
 * @param {string} childrenKey - Key in the data object that contains child nodes
 * @param {string} idKey - Key in the data object to use as the unique identifier
 * @param {function} onNodeSelect - Callback function when a node is selected
 * @param {array} expandedIds - Array of node IDs that should be expanded by default
 * @param {array} selectedIds - Array of node IDs that should be selected by default
 * @param {boolean} multiSelect - Whether multiple nodes can be selected
 * @param {function} renderLabel - Custom function to render node label
 * @param {function} renderIcon - Custom function to render node icon
 * @param {boolean} showCheckbox - Whether to show checkboxes for selection
 * @param {string} className - Additional CSS class for the tree view
 */
const TreeView = ({
  data,
  labelKey = 'label',
  childrenKey = 'children',
  idKey = 'id',
  onNodeSelect,
  expandedIds = [],
  selectedIds = [],
  multiSelect = false,
  renderLabel,
  renderIcon,
  showCheckbox = false,
  className = ''
}) => {
  const [expanded, setExpanded] = useState(expandedIds || []);
  const [selected, setSelected] = useState(selectedIds || []);

  // Toggle node expansion
  const toggleExpand = (nodeId, e) => {
    e.stopPropagation();
    setExpanded(prevExpanded => {
      if (prevExpanded.includes(nodeId)) {
        return prevExpanded.filter(id => id !== nodeId);
      } else {
        return [...prevExpanded, nodeId];
      }
    });
  };

  // Handle node selection
  const handleSelect = (node, e) => {
    if (showCheckbox && e.target.type === 'checkbox') {
      // Let the checkbox handler handle this
      return;
    }
    
    const nodeId = node[idKey];
    
    setSelected(prevSelected => {
      let newSelected;
      
      if (multiSelect) {
        if (prevSelected.includes(nodeId)) {
          newSelected = prevSelected.filter(id => id !== nodeId);
        } else {
          newSelected = [...prevSelected, nodeId];
        }
      } else {
        newSelected = [nodeId];
      }
      
      if (onNodeSelect) {
        if (multiSelect) {
          onNodeSelect(newSelected.map(id => findNodeById(data, id, idKey, childrenKey)));
        } else {
          onNodeSelect(node);
        }
      }
      
      return newSelected;
    });
  };

  // Handle checkbox change
  const handleCheckboxChange = (node, e) => {
    e.stopPropagation();
    const nodeId = node[idKey];
    const isChecked = e.target.checked;
    
    setSelected(prevSelected => {
      let newSelected;
      
      if (isChecked) {
        newSelected = multiSelect ? [...prevSelected, nodeId] : [nodeId];
      } else {
        newSelected = prevSelected.filter(id => id !== nodeId);
      }
      
      if (onNodeSelect) {
        if (multiSelect) {
          onNodeSelect(newSelected.map(id => findNodeById(data, id, idKey, childrenKey)));
        } else {
          onNodeSelect(isChecked ? node : null);
        }
      }
      
      return newSelected;
    });
  };

  // Recursively render tree nodes
  const renderTreeNodes = (nodes) => {
    if (!nodes || nodes.length === 0) return null;

    return (
      <ul className="tree-node-list">
        {nodes.map(node => {
          const nodeId = node[idKey];
          const hasChildren = node[childrenKey] && node[childrenKey].length > 0;
          const isExpanded = expanded.includes(nodeId);
          const isSelected = selected.includes(nodeId);
          
          return (
            <li 
              key={nodeId} 
              className={`tree-node ${isSelected ? 'selected' : ''}`}
            >
              <div 
                className="tree-node-content"
                onClick={(e) => handleSelect(node, e)}
              >
                {hasChildren && (
                  <button
                    type="button"
                    className="tree-toggle-button"
                    onClick={(e) => toggleExpand(nodeId, e)}
                    aria-label={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                  </button>
                )}
                
                {!hasChildren && <span className="tree-node-spacer"></span>}
                
                {showCheckbox && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => handleCheckboxChange(node, e)}
                    onClick={(e) => e.stopPropagation()}
                    className="tree-node-checkbox"
                    aria-label={`Select ${node[labelKey]}`}
                  />
                )}
                
                {renderIcon ? (
                  renderIcon(node)
                ) : (
                  <span className="tree-node-icon"></span>
                )}
                
                <span className="tree-node-label">
                  {renderLabel ? renderLabel(node) : node[labelKey]}
                </span>
              </div>
              
              {hasChildren && isExpanded && renderTreeNodes(node[childrenKey])}
            </li>
          );
        })}
      </ul>
    );
  };

  // Helper function to find a node by ID
  const findNodeById = (nodes, id, idKey, childrenKey) => {
    for (const node of nodes) {
      if (node[idKey] === id) {
        return node;
      }
      
      if (node[childrenKey] && node[childrenKey].length > 0) {
        const found = findNodeById(node[childrenKey], id, idKey, childrenKey);
        if (found) {
          return found;
        }
      }
    }
    
    return null;
  };

  return (
    <div className={`tree-view ${className}`}>
      {renderTreeNodes(data)}
    </div>
  );
};

TreeView.propTypes = {
  data: PropTypes.array.isRequired,
  labelKey: PropTypes.string,
  childrenKey: PropTypes.string,
  idKey: PropTypes.string,
  onNodeSelect: PropTypes.func,
  expandedIds: PropTypes.array,
  selectedIds: PropTypes.array,
  multiSelect: PropTypes.bool,
  renderLabel: PropTypes.func,
  renderIcon: PropTypes.func,
  showCheckbox: PropTypes.bool,
  className: PropTypes.string
};

export default TreeView;
