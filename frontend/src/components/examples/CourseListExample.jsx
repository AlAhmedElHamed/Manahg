import React, {useState, useEffect, useCallback} from 'react';
import apiService from '../../services/api/apiService';
import useMockData from '../../hooks/useMockData';
import './CourseListExample.css';

/**
 * Example component that demonstrates using the mock data system
 * with a real API call to fetch courses
 */
const CourseListExample = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    sort: 'newest'
  });
  
  // Use the mock data hook for the 'courses' feature
  const { isEnabled, toggle, isResponseMocked, withMockDataIndicator } = useMockData('courses');
  
  // Fetch courses when page or filters change
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const response = await apiService.getCourses({
          page,
          limit: 10,
          filters
        });
        
        setCourses(response.data);
        setError(null);
        
        // Log whether the response is from mock data
        console.log('Using mock data:', isResponseMocked(response));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch courses');
        setCourses({ courses: [], pagination: { total: 0, page: 1, limit: 10, pages: 0 } });
      } finally {
        setLoading(false);
      }
    };
    
    fetchCourses();
  }, [page, filters, isResponseMocked]);
  
  // Handle search input change
  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
    setPage(1); // Reset to first page when search changes
  };
  
  // Handle category filter change
  const handleCategoryChange = (e) => {
    setFilters(prev => ({ ...prev, category: e.target.value }));
    setPage(1); // Reset to first page when category changes
  };
  
  // Handle sort order change
  const handleSortChange = (e) => {
    setFilters(prev => ({ ...prev, sort: e.target.value }));
  };
  
  // Handle pagination
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= courses.pagination?.pages) {
      setPage(newPage);
    }
  };
  
  return (
    <div className="course-list-example">
      <div className="course-list-header">
        <h1>Courses</h1>
        <div className="mock-data-toggle">
          <label>
            <input 
              type="checkbox" 
              checked={isEnabled} 
              onChange={(e) => toggle(e.target.checked)}
            />
            Use Mock Data
          </label>
        </div>
      </div>
      
      <div className="course-filters">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Search courses..."
            value={filters.search}
            onChange={handleSearchChange}
          />
        </div>
        
        <div className="category-filter">
          <select value={filters.category} onChange={handleCategoryChange}>
            <option value="">All Categories</option>
            <option value="Web Development">Web Development</option>
            <option value="Data Science">Data Science</option>
            <option value="Business">Business</option>
            <option value="Design">Design</option>
            <option value="Personal Development">Personal Development</option>
          </select>
        </div>
        
        <div className="sort-filter">
          <select value={filters.sort} onChange={handleSortChange}>
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>
      
      {loading ? (
        <div className="course-loading">Loading courses...</div>
      ) : error ? (
        <div className="course-error">{error}</div>
      ) : (
        // Wrap the course list with the mock data indicator
        withMockDataIndicator(
          <div className="course-list">
            {courses.courses?.length > 0 ? (
              <>
                <div className="course-grid">
                  {courses.courses.map(course => (
                    <div className="course-card" key={course.id}>
                      <div className="course-thumbnail">
                        <img src={course.thumbnail} alt={course.title} />
                        {course.isFeatured && <span className="featured-badge">Featured</span>}
                      </div>
                      <div className="course-info">
                        <h3>{course.title}</h3>
                        <p className="course-instructor">By {course.instructorName}</p>
                        <p className="course-description">{course.shortDescription}</p>
                        <div className="course-meta">
                          <span className="course-rating">
                            {course.rating ? `★ ${course.rating}` : 'No ratings'}
                          </span>
                          <span className="course-students">
                            {course.enrollmentCount} students
                          </span>
                        </div>
                        <div className="course-price">
                          {course.discountPercentage > 0 ? (
                            <>
                              <span className="original-price">${course.price}</span>
                              <span className="discounted-price">${course.discountedPrice}</span>
                            </>
                          ) : (
                            <span className="regular-price">
                              {course.price === 0 ? 'Free' : `$${course.price}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="course-pagination">
                  <button 
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                  >
                    Previous
                  </button>
                  
                  <div className="pagination-info">
                    Page {page} of {courses.pagination?.pages}
                  </div>
                  
                  <button 
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === courses.pagination?.pages}
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <div className="no-courses">
                <p>No courses found matching your criteria.</p>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

export default CourseListExample;
