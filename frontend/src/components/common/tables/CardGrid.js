import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import DataCard from './DataCard';
import { SearchIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons';
import './CardGrid.css';

/**
 * CardGrid component for displaying data in a grid of cards
 * @param {array} data - Array of data objects
 * @param {array} fields - Array of field definitions for each card
 * @param {boolean} pagination - Whether to enable pagination
 * @param {number} pageSize - Number of cards per page
 * @param {array} pageSizeOptions - Available page size options
 * @param {boolean} search - Whether to enable search functionality
 * @param {boolean} selectable - Whether cards can be selected
 * @param {function} renderHeader - Function to render card header
 * @param {function} renderFooter - Function to render card footer
 * @param {function} onCardClick - Callback function when a card is clicked
 * @param {function} onSelectionChange - Callback function when card selection changes
 * @param {function} onPageChange - Callback function when page changes
 * @param {function} onPageSizeChange - Callback function when page size changes
 */
const CardGrid = ({
  data,
  fields,
  pagination = true,
  pageSize: initialPageSize = 12,
  pageSizeOptions = [6, 12, 24, 48],
  search = true,
  selectable = false,
  renderHeader,
  renderFooter,
  onCardClick,
  onSelectionChange,
  onPageChange,
  onPageSizeChange
}) => {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState(data);
  const [selectedCards, setSelectedCards] = useState([]);

  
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
      return fields.some(field => {
        const value = item[field.key];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(searchTermLower);
      });
    });

    setFilteredData(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [data, searchTerm, fields]);

  // Reset selection when data changes
  useEffect(() => {
    setSelectedCards([]);
  }, [data]);

  // Notify parent component when selection changes
  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedCards);
    }
  }, [selectedCards, onSelectionChange]);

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

  // Handle card selection
  const handleCardClick = (card, isSelected) => {
    if (selectable) {
      const cardId = card.id;
      let newSelectedCards;
      
      if (isSelected !== undefined) {
        // Explicit selection state provided
        newSelectedCards = isSelected
          ? [...selectedCards, cardId]
          : selectedCards.filter(id => id !== cardId);
      } else {
        // Toggle selection
        newSelectedCards = selectedCards.includes(cardId)
          ? selectedCards.filter(id => id !== cardId)
          : [...selectedCards, cardId];
      }
      
      setSelectedCards(newSelectedCards);
    }
    
    if (onCardClick) {
      onCardClick(card);
    }
  };

  return (
    <div className="card-grid-container">
      {(search || pagination) && (
        <div className="card-grid-toolbar">
          {search && (
            <div className="card-grid-search">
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
            <div className="card-grid-page-size">
              <label htmlFor="card-page-size-select">Cards per page:</label>
              <select
                id="card-page-size-select"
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

      <div className="card-grid">
        {currentData.length > 0 ? (
          currentData.map((item) => (
            <DataCard
              key={item.id}
              data={item}
              fields={fields}
              header={renderHeader ? renderHeader(item) : null}
              footer={renderFooter ? renderFooter(item) : null}
              onClick={handleCardClick}
              hoverable={true}
              selectable={selectable}
              selected={selectedCards.includes(item.id)}
            />
          ))
        ) : (
          <div className="card-grid-empty">
            <p>No data available</p>
          </div>
        )}
      </div>

      {pagination && totalItems > 0 && (
        <div className="card-grid-pagination">
          <div className="pagination-info">
            Showing {startIndex + 1} to {endIndex} of {totalItems} items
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

CardGrid.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.node.isRequired,
      render: PropTypes.func
    })
  ).isRequired,
  pagination: PropTypes.bool,
  pageSize: PropTypes.number,
  pageSizeOptions: PropTypes.arrayOf(PropTypes.number),
  search: PropTypes.bool,
  selectable: PropTypes.bool,
  renderHeader: PropTypes.func,
  renderFooter: PropTypes.func,
  onCardClick: PropTypes.func,
  onSelectionChange: PropTypes.func,
  onPageChange: PropTypes.func,
  onPageSizeChange: PropTypes.func
};

export default CardGrid;
