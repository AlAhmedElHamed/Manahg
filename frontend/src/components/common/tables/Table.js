import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { ChevronUpIcon, ChevronDownIcon } from '../icons';
import './Table.css';

/**
 * Table component for displaying structured data
 * @param {array} columns - Array of column definitions
 * @param {array} data - Array of data objects
 * @param {string} variant - Visual variant of the table (default, striped, bordered, compact)
 * @param {boolean} sortable - Whether the table columns are sortable
 * @param {boolean} hoverable - Whether rows should have hover effect
 * @param {boolean} selectable - Whether rows can be selected
 * @param {function} onRowClick - Callback function when a row is clicked
 * @param {function} onSelectionChange - Callback function when row selection changes
 * @param {boolean} responsive - Whether the table should be responsive
 */
const Table = ({
  columns,
  data,
  variant = 'default',
  sortable = false,
  hoverable = true,
  selectable = false,
  onRowClick,
  onSelectionChange,
  responsive = true
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [selectedRows, setSelectedRows] = useState([]);
  const [allSelected, setAllSelected] = useState(false);

  // Reset selection when data changes
  useEffect(() => {
    setSelectedRows([]);
    setAllSelected(false);
  }, [data]);

  // Notify parent component when selection changes
  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedRows);
    }
  }, [selectedRows, onSelectionChange]);

  // Handle sorting
  const handleSort = (key) => {
    if (!sortable) return;

    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort data if sortConfig is set
  const sortedData = React.useMemo(() => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        if (sortConfig.direction === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      }

      if (sortConfig.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [data, sortConfig]);

  // Handle row selection
  const handleSelectRow = (id, checked) => {
    if (checked) {
      setSelectedRows(prev => [...prev, id]);
    } else {
      setSelectedRows(prev => prev.filter(rowId => rowId !== id));
    }
  };

  // Handle select all rows
  const handleSelectAll = (checked) => {
    setAllSelected(checked);
    if (checked) {
      setSelectedRows(data.map(row => row.id));
    } else {
      setSelectedRows([]);
    }
  };

  // Determine table classes
  const tableClasses = [
    'table',
    `table-${variant}`,
    hoverable ? 'table-hover' : '',
    responsive ? 'table-responsive' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={responsive ? 'table-responsive-wrapper' : ''}>
      <table className={tableClasses}>
        <thead>
          <tr>
            {selectable && (
              <th className="table-checkbox-cell">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                className={`${column.className || ''} ${sortable && column.sortable !== false ? 'sortable' : ''}`}
                style={column.width ? { width: column.width } : {}}
                onClick={() => sortable && column.sortable !== false && handleSort(column.key)}
              >
                <div className="table-header-content">
                  {column.title}
                  {sortable && column.sortable !== false && (
                    <span className="sort-indicator">
                      {sortConfig.key === column.key ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUpIcon className="sort-icon" />
                        ) : (
                          <ChevronDownIcon className="sort-icon" />
                        )
                      ) : (
                        <span className="sort-icon-placeholder"></span>
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.length > 0 ? (
            sortedData.map((row, rowIndex) => (
              <tr
                key={row.id || rowIndex}
                className={selectedRows.includes(row.id) ? 'selected' : ''}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {selectable && (
                  <td className="table-checkbox-cell">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(row.id)}
                      onChange={(e) => handleSelectRow(row.id, e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select row ${rowIndex + 1}`}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.key} className={column.className || ''}>
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr className="table-empty-row">
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="table-empty-cell">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

Table.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      title: PropTypes.node.isRequired,
      render: PropTypes.func,
      sortable: PropTypes.bool,
      width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      className: PropTypes.string
    })
  ).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  variant: PropTypes.oneOf(['default', 'striped', 'bordered', 'compact']),
  sortable: PropTypes.bool,
  hoverable: PropTypes.bool,
  selectable: PropTypes.bool,
  onRowClick: PropTypes.func,
  onSelectionChange: PropTypes.func,
  responsive: PropTypes.bool
};

export default Table;
