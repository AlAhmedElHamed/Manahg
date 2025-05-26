import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import Table from './Table';
import { SearchIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons';
import './DataGrid.css';

/**
 * DataGrid component for displaying and interacting with tabular data
 * @param {array} columns - Array of column definitions
 * @param {array} data - Array of data objects
 * @param {boolean} pagination - Whether to enable pagination
 * @param {number} pageSize - Number of rows per page
 * @param {array} pageSizeOptions - Available page size options
 * @param {boolean} search - Whether to enable search functionality
 * @param {boolean} selectable - Whether rows can be selected
 * @param {boolean} sortable - Whether columns are sortable
 * @param {string} variant - Visual variant of the table
 * @param {function} onRowClick - Callback function when a row is clicked
 * @param {function} onSelectionChange - Callback function when row selection changes
 * @param {function} onPageChange - Callback function when page changes
 * @param {function} onPageSizeChange - Callback function when page size changes
 */
const DataGrid = ({
  columns,
  data,
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 25, 50, 100],
  search = true,
  selectable = false,
  sortable = true,
  variant = 'default',
  onRowClick,
  onSelectionChange,
  onPageChange,
  onPageSizeChange
}) => {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState(data);

  
const handlePageChange = useCallback((page) => { {
    const newPage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(newPage);
    if (onPageChange) {
      onPageChange(newPage);
    }
  }, []);// Update filtered data when data or search term changes
  useEffect(() => {
    if (!searchTerm) {
      setFilteredData(data);
      return;
    }

    const searchTermLower = searchTerm.toLowerCase();
    const filtered = data.filter(item => {
      return columns.some(column => {
        const value = item[column.key];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(searchTermLower);
      });
    });

    setFilteredData(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [data, searchTerm, columns]);

  // Calculate pagination values
  const totalItems = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const currentData = pagination ? filteredData.slice(startIndex, endIndex) : filteredData;

  // Handle page change
  

  // Handle page size change
  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    }
  };

  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="data-grid">
      {(search || pagination) && (
        <div className="data-grid-toolbar">
          {search && (
            <div className="data-grid-search">
              <div className="search-input-wrapper">
                <SearchIcon className="search-icon" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="search-input"
                  aria-label="Search data"
                />
              </div>
            </div>
          )}
          {pagination && (
            <div className="data-grid-page-size">
              <label htmlFor="page-size-select">Rows per page:</label>
              <select
                id="page-size-select"
                value={pageSize}
                onChange={handlePageSizeChange}
                className="page-size-select"
              >
                {pageSizeOptions.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      <Table
        columns={columns}
        data={currentData}
        variant={variant}
        sortable={sortable}
        selectable={selectable}
        onRowClick={onRowClick}
        onSelectionChange={onSelectionChange}
      />

      {pagination && totalItems > 0 && (
        <div className="data-grid-pagination">
          <div className="pagination-info">
            Showing {startIndex + 1} to {endIndex} of {totalItems} entries
          </div>
          <div className="pagination-controls">
            <button
              className="pagination-button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeftIcon />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) {
                pageNumber = i + 1;
              } else if (currentPage <= 3) {
                pageNumber = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + i;
              } else {
                pageNumber = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNumber}
                  className={`pagination-button ${currentPage === pageNumber ? 'active' : ''}`}
                  onClick={() => handlePageChange(pageNumber)}
                  aria-label={`Page ${pageNumber}`}
                  aria-current={currentPage === pageNumber ? 'page' : undefined}
                >
                  {pageNumber}
                </button>
              );
            }, [handlePageChange])}
            <button
              className="pagination-button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

DataGrid.propTypes = {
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
  pagination: PropTypes.bool,
  pageSize: PropTypes.number,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  search: PropTypes.bool,
  selectable: PropTypes.bool,
  sortable: PropTypes.bool,
  variant: PropTypes.oneOf(['default', 'striped', 'bordered', 'compact']),
  onRowClick: PropTypes.func,
  onSelectionChange: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func
};

export default DataGrid;
