import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Form, Modal, ProgressBar } from 'react-bootstrap';
import { FaStar, FaThumbsUp, FaThumbsDown, FaReply, FaFlag, FaEdit, FaTrash, FaFilter, FaSort } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './ReviewsRatings.css';

/**
 * Reviews and Ratings Component
 * 
 * Displays and manages reviews for marketplace items:
 * - View all reviews with ratings
 * - Add new reviews and ratings
 * - Edit/delete own reviews
 * - Like/dislike reviews
 * - Filter and sort reviews
 * - Report inappropriate reviews
 * - Reply to reviews (vendor feature)
 */
const ReviewsRatings = ({ itemId: propItemId, showAddReview = true }) => {
  const { itemId: paramItemId } = useParams();
  const { user } = useAuth();
  const itemId = propItemId || paramItemId;
  
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [likingReviews, setLikingReviews] = useState(new Set());
  
  // Review form state
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    content: '',
    pros: '',
    cons: ''
  });
  
  // Rating statistics
  const [ratingStats, setRatingStats] = useState({
    average: 0,
    total: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });

  useEffect(() => {
    if (itemId) {
      fetchReviews();
    }
  }, [itemId, filterRating, sortBy]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock data for development - replace with actual API call
      const mockReviews = [
        {
          id: 1,
          userId: 'user1',
          userName: 'John Doe',
          userAvatar: '/api/placeholder/40/40',
          rating: 5,
          title: 'Excellent course with great content!',
          content: 'This course exceeded my expectations. The instructor explains complex concepts in a very clear and understandable way. The practical examples are really helpful.',
          pros: 'Clear explanations, practical examples, good pacing',
          cons: 'Could use more advanced topics',
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T10:30:00Z',
          likes: 15,
          dislikes: 2,
          userLiked: false,
          userDisliked: false,
          verified: true,
          replies: [
            {
              id: 101,
              userId: 'vendor1',
              userName: 'Tech Academy',
              userAvatar: '/api/placeholder/40/40',
              content: 'Thank you for the wonderful review! We\'re glad you found the course helpful.',
              createdAt: '2024-01-16T09:00:00Z',
              isVendor: true
            }
          ]
        },
        {
          id: 2,
          userId: 'user2',
          userName: 'Jane Smith',
          userAvatar: '/api/placeholder/40/40',
          rating: 4,
          title: 'Good course but could be improved',
          content: 'Overall a solid course with good content. The instructor knows the subject well, but the audio quality could be better in some sections.',
          pros: 'Knowledgeable instructor, comprehensive content',
          cons: 'Audio quality issues, some sections too fast',
          createdAt: '2024-01-10T15:45:00Z',
          updatedAt: '2024-01-10T15:45:00Z',
          likes: 8,
          dislikes: 1,
          userLiked: true,
          userDisliked: false,
          verified: false,
          replies: []
        },
        {
          id: 3,
          userId: 'user3',
          userName: 'Mike Johnson',
          userAvatar: '/api/placeholder/40/40',
          rating: 3,
          title: 'Average course, nothing special',
          content: 'The course covers the basics but doesn\'t go into much depth. It\'s okay for beginners but experienced developers might find it too basic.',
          pros: 'Good for beginners, covers basics well',
          cons: 'Too basic for experienced developers, lacks depth',
          createdAt: '2024-01-05T09:20:00Z',
          updatedAt: '2024-01-05T09:20:00Z',
          likes: 3,
          dislikes: 5,
          userLiked: false,
          userDisliked: false,
          verified: true,
          replies: []
        }
      ];
      
      // Calculate rating statistics
      const stats = {
        total: mockReviews.length,
        average: mockReviews.reduce((sum, review) => sum + review.rating, 0) / mockReviews.length,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
      
      mockReviews.forEach(review => {
        stats.distribution[review.rating]++;
      });
      
      // Filter reviews
      let filteredReviews = mockReviews;
      if (filterRating !== 'all') {
        filteredReviews = mockReviews.filter(review => review.rating === parseInt(filterRating));
      }
      
      // Sort reviews
      filteredReviews.sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return new Date(b.createdAt) - new Date(a.createdAt);
          case 'oldest':
            return new Date(a.createdAt) - new Date(b.createdAt);
          case 'highest':
            return b.rating - a.rating;
          case 'lowest':
            return a.rating - b.rating;
          case 'helpful':
            return (b.likes - b.dislikes) - (a.likes - a.dislikes);
          default:
            return 0;
        }
      });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setReviews(filteredReviews);
      setRatingStats(stats);
      
    } catch (err) {
      setError('Failed to load reviews. Please try again.');
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    try {
      setSubmittingReview(true);
      setError('');
      
      // TODO: Replace with actual API call
      // const response = await api.post(`/marketplace/items/${itemId}/reviews`, reviewForm);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Reset form and close modal
      setReviewForm({
        rating: 5,
        title: '',
        content: '',
        pros: '',
        cons: ''
      });
      setShowReviewModal(false);
      setEditingReview(null);
      
      // Refresh reviews
      await fetchReviews();
      
    } catch (err) {
      setError('Failed to submit review. Please try again.');
      console.error('Error submitting review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleLikeReview = async (reviewId, isLike) => {
    try {
      setLikingReviews(prev => new Set([...prev, reviewId]));
      
      // TODO: Replace with actual API call
      // await api.post(`/marketplace/reviews/${reviewId}/${isLike ? 'like' : 'dislike'}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update review in state
      setReviews(prev => prev.map(review => {
        if (review.id === reviewId) {
          const updated = { ...review };
          if (isLike) {
            updated.likes += updated.userLiked ? -1 : 1;
            updated.userLiked = !updated.userLiked;
            if (updated.userDisliked) {
              updated.dislikes -= 1;
              updated.userDisliked = false;
            }
          } else {
            updated.dislikes += updated.userDisliked ? -1 : 1;
            updated.userDisliked = !updated.userDisliked;
            if (updated.userLiked) {
              updated.likes -= 1;
              updated.userLiked = false;
            }
          }
          return updated;
        }
        return review;
      }));
      
    } catch (err) {
      setError('Failed to update review reaction. Please try again.');
      console.error('Error updating review reaction:', err);
    } finally {
      setLikingReviews(prev => {
        const newSet = new Set(prev);
        newSet.delete(reviewId);
        return newSet;
      });
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      rating: review.rating,
      title: review.title,
      content: review.content,
      pros: review.pros || '',
      cons: review.cons || ''
    });
    setShowReviewModal(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    
    try {
      // TODO: Replace with actual API call
      // await api.delete(`/marketplace/reviews/${reviewId}`);
      
      // Remove review from state
      setReviews(prev => prev.filter(review => review.id !== reviewId));
      
    } catch (err) {
      setError('Failed to delete review. Please try again.');
      console.error('Error deleting review:', err);
    }
  };

  const renderStars = (rating, interactive = false, onRatingChange = null) => {
    return (
      <div className={`rating-stars ${interactive ? 'interactive' : ''}`}>
        {[1, 2, 3, 4, 5].map(star => (
          <FaStar
            key={star}
            className={star <= rating ? 'text-warning' : 'text-muted'}
            onClick={interactive ? () => onRatingChange(star) : undefined}
            style={interactive ? { cursor: 'pointer' } : {}}
          />
        ))}
      </div>
    );
  };

  const renderRatingDistribution = () => {
    return (
      <div className="rating-distribution">
        {[5, 4, 3, 2, 1].map(rating => {
          const count = ratingStats.distribution[rating] || 0;
          const percentage = ratingStats.total > 0 ? (count / ratingStats.total) * 100 : 0;
          
          return (
            <div key={rating} className="rating-bar-row">
              <span className="rating-label">{rating}</span>
              <FaStar className="text-warning me-1" />
              <ProgressBar 
                now={percentage} 
                className="rating-progress flex-grow-1 mx-2"
                variant={rating >= 4 ? 'success' : rating >= 3 ? 'warning' : 'danger'}
              />
              <span className="rating-count">{count}</span>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <Container className="reviews-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading reviews...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="reviews-container py-4">
      <Row>
        <Col>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Rating Summary */}
          <Card className="rating-summary-card mb-4">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={4} className="text-center">
                  <div className="overall-rating">
                    <div className="rating-number">{ratingStats.average.toFixed(1)}</div>
                    <div className="rating-stars-large">
                      {renderStars(Math.round(ratingStats.average))}
                    </div>
                    <div className="rating-text text-muted">
                      Based on {ratingStats.total} review{ratingStats.total !== 1 ? 's' : ''}
                    </div>
                  </div>
                </Col>
                <Col md={5}>
                  {renderRatingDistribution()}
                </Col>
                <Col md={3} className="text-center">
                  {showAddReview && user && (
                    <Button 
                      variant="primary" 
                      onClick={() => setShowReviewModal(true)}
                      className="add-review-btn"
                    >
                      Write a Review
                    </Button>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Filters and Sort */}
          <Card className="filters-card mb-4">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={6}>
                  <div className="d-flex align-items-center gap-3">
                    <div className="filter-group">
                      <FaFilter className="me-2" />
                      <Form.Select
                        size="sm"
                        value={filterRating}
                        onChange={(e) => setFilterRating(e.target.value)}
                        style={{ width: 'auto', display: 'inline-block' }}
                      >
                        <option value="all">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                      </Form.Select>
                    </div>
                    
                    <div className="sort-group">
                      <FaSort className="me-2" />
                      <Form.Select
                        size="sm"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ width: 'auto', display: 'inline-block' }}
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="highest">Highest Rating</option>
                        <option value="lowest">Lowest Rating</option>
                        <option value="helpful">Most Helpful</option>
                      </Form.Select>
                    </div>
                  </div>
                </Col>
                <Col md={6} className="text-end">
                  <span className="text-muted">
                    Showing {reviews.length} of {ratingStats.total} reviews
                  </span>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Reviews List */}
          <div className="reviews-list">
            {reviews.length === 0 ? (
              <Card className="empty-reviews-card text-center py-5">
                <Card.Body>
                  <FaStar size={64} className="text-muted mb-3" />
                  <h4>No reviews yet</h4>
                  <p className="text-muted mb-4">
                    Be the first to review this item and help others make informed decisions.
                  </p>
                  {showAddReview && user && (
                    <Button 
                      variant="primary" 
                      onClick={() => setShowReviewModal(true)}
                    >
                      Write the First Review
                    </Button>
                  )}
                </Card.Body>
              </Card>
            ) : (
              reviews.map((review) => (
                <Card key={review.id} className="review-card mb-3">
                  <Card.Body>
                    <div className="review-header">
                      <div className="reviewer-info">
                        <img 
                          src={review.userAvatar} 
                          alt={review.userName}
                          className="reviewer-avatar"
                        />
                        <div className="reviewer-details">
                          <div className="reviewer-name">
                            {review.userName}
                            {review.verified && (
                              <Badge bg="success" className="ms-2">Verified Purchase</Badge>
                            )}
                          </div>
                          <div className="review-meta">
                            {renderStars(review.rating)}
                            <span className="review-date text-muted ms-2">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="review-actions">
                        {user && user.id === review.userId && (
                          <>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleEditReview(review)}
                              className="me-1"
                            >
                              <FaEdit />
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeleteReview(review.id)}
                              className="me-1"
                            >
                              <FaTrash />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="outline-secondary"
                          size="sm"
                        >
                          <FaFlag />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="review-content">
                      <h6 className="review-title">{review.title}</h6>
                      <p className="review-text">{review.content}</p>
                      
                      {(review.pros || review.cons) && (
                        <div className="review-pros-cons">
                          {review.pros && (
                            <div className="pros">
                              <strong className="text-success">Pros:</strong> {review.pros}
                            </div>
                          )}
                          {review.cons && (
                            <div className="cons">
                              <strong className="text-danger">Cons:</strong> {review.cons}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="review-footer">
                      <div className="review-reactions">
                        <Button
                          variant={review.userLiked ? 'success' : 'outline-success'}
                          size="sm"
                          onClick={() => handleLikeReview(review.id, true)}
                          disabled={likingReviews.has(review.id)}
                          className="me-2"
                        >
                          <FaThumbsUp className="me-1" />
                          {review.likes}
                        </Button>
                        <Button
                          variant={review.userDisliked ? 'danger' : 'outline-danger'}
                          size="sm"
                          onClick={() => handleLikeReview(review.id, false)}
                          disabled={likingReviews.has(review.id)}
                        >
                          <FaThumbsDown className="me-1" />
                          {review.dislikes}
                        </Button>
                      </div>
                      
                      {review.replies && review.replies.length > 0 && (
                        <div className="review-replies mt-3">
                          {review.replies.map(reply => (
                            <div key={reply.id} className="reply">
                              <div className="reply-header">
                                <img 
                                  src={reply.userAvatar} 
                                  alt={reply.userName}
                                  className="reply-avatar"
                                />
                                <div className="reply-info">
                                  <span className="reply-author">
                                    {reply.userName}
                                    {reply.isVendor && (
                                      <Badge bg="primary" className="ms-1">Vendor</Badge>
                                    )}
                                  </span>
                                  <span className="reply-date text-muted ms-2">
                                    {new Date(reply.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <p className="reply-content">{reply.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              ))
            )}
          </div>
        </Col>
      </Row>

      {/* Review Modal */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingReview ? 'Edit Review' : 'Write a Review'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitReview}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Rating *</Form.Label>
                  <div className="rating-input">
                    {renderStars(reviewForm.rating, true, (rating) => 
                      setReviewForm(prev => ({ ...prev, rating }))
                    )}
                  </div>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Review Title *</Form.Label>
              <Form.Control
                type="text"
                value={reviewForm.title}
                onChange={(e) => setReviewForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Summarize your experience"
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Review Content *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={reviewForm.content}
                onChange={(e) => setReviewForm(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Share your detailed experience with this item"
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>What did you like? (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={reviewForm.pros}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, pros: e.target.value }))}
                    placeholder="List the positive aspects"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>What could be improved? (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={reviewForm.cons}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, cons: e.target.value }))}
                    placeholder="List areas for improvement"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => setShowReviewModal(false)}
              disabled={submittingReview}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={submittingReview || !reviewForm.title.trim() || !reviewForm.content.trim()}
            >
              {submittingReview ? (
                <><Spinner size="sm" animation="border" className="me-2" />Submitting...</>
              ) : (
                editingReview ? 'Update Review' : 'Submit Review'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ReviewsRatings;