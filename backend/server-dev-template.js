const express = require('express'); 
const cors = require('cors'); 
const helmet = require('helmet'); 
const rateLimit = require('express-rate-limit'); 
 
// Define port 
const PORT = process.env.PORT || 5000; 
 
// Initialize Express app 
const app = express(); 
 
// Security middleware 
app.use(helmet()); 
 
// Rate limiting 
const limiter = rateLimit({ 
  windowMs: 15 * 60 * 1000, // 15 minutes 
  max: 100, // limit each IP to 100 requests per windowMs 
  message: 'Too many requests from this IP, please try again after 15 minutes' 
}); 
app.use(limiter); 
 
// CORS middleware 
app.use(cors({ 
  origin: 'http://localhost:3000', 
  credentials: true 
})); 
app.use(express.json()); 
 
// Define routes 
app.get('/', function(req, res) { 
  res.json({ message: 'Welcome to CourseFunnels API (Development Mode)' }); 
}); 
 
// Mock API endpoints for frontend development 
app.get('/api/affiliate/stats', function(req, res) { 
  res.json({ 
    availableBalance: 250.75, 
    pendingCommissions: 125.50, 
    totalEarnings: 876.25, 
    referrals: [ 
      { id: 'ref123', date: '2025-05-01', amount: 45.00, status: 'Approved' }, 
      { id: 'ref124', date: '2025-05-03', amount: 65.25, status: 'Approved' }, 
      { id: 'ref125', date: '2025-05-07', amount: 30.50, status: 'Pending' } 
    ] 
  }); 
}); 
 
app.get('/api/affiliate/payments', function(req, res) { 
  res.json({ 
    payments: [ 
      { id: 'pay123', date: '2025-04-01', amount: 250.00, method: 'PayPal', status: 'Completed' }, 
      { id: 'pay124', date: '2025-03-01', amount: 175.50, method: 'Bank Transfer', status: 'Completed' } 
    ], 
    paymentMethods: [ 
      { id: 'pm1', type: 'paypal', email: 'user@example.com', isDefault: true }, 
      { id: 'pm2', type: 'bank', accountName: 'John Doe', accountNumber: '****1234', bankName: 'Example Bank', isDefault: false } 
    ] 
  }); 
}); 

// Authentication endpoint
app.get('/api/auth/me', function(req, res) {
  res.json({
    user: {
      _id: 'user123',
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'admin',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-05-01T00:00:00.000Z'
    }
  });
});

// Landing pages endpoints
app.get('/api/landing-pages', function(req, res) {
  res.json({
    landingPages: [
      { 
        _id: 'lp1', 
        title: 'Main Sales Page', 
        slug: 'main-sales', 
        status: 'published',
        createdAt: '2025-04-01T00:00:00.000Z',
        updatedAt: '2025-05-01T00:00:00.000Z'
      },
      { 
        _id: 'lp2', 
        title: 'Webinar Registration', 
        slug: 'webinar-reg', 
        status: 'draft',
        createdAt: '2025-04-15T00:00:00.000Z',
        updatedAt: '2025-04-20T00:00:00.000Z'
      },
      { 
        _id: 'lp3', 
        title: 'Free Course Offer', 
        slug: 'free-course', 
        status: 'published',
        createdAt: '2025-03-10T00:00:00.000Z',
        updatedAt: '2025-04-05T00:00:00.000Z'
      }
    ]
  });
});

app.get('/api/landing-pages/:id', function(req, res) {
  const id = req.params.id;
  const landingPage = {
    _id: id,
    title: 'Sample Landing Page',
    slug: 'sample-landing-page',
    status: 'published',
    content: '<div><h1>Welcome to our Landing Page</h1><p>This is sample content.</p></div>',
    settings: {
      theme: 'default',
      fonts: { heading: 'Roboto', body: 'Open Sans' },
      colors: { primary: '#4A90E2', secondary: '#50E3C2', background: '#FFFFFF' }
    },
    createdAt: '2025-04-01T00:00:00.000Z',
    updatedAt: '2025-05-01T00:00:00.000Z'
  };
  res.json({ landingPage });
});

app.post('/api/landing-pages', function(req, res) {
  res.json({
    landingPage: {
      _id: 'new-lp-' + Date.now(),
      title: req.body.title || 'New Landing Page',
      slug: req.body.slug || 'new-landing-page',
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  });
});

app.put('/api/landing-pages/:id', function(req, res) {
  const id = req.params.id;
  res.json({
    landingPage: {
      _id: id,
      title: req.body.title || 'Updated Landing Page',
      slug: req.body.slug || 'updated-landing-page',
      status: req.body.status || 'draft',
      updatedAt: new Date().toISOString()
    }
  });
});

app.put('/api/landing-pages/:id/publish', function(req, res) {
  const id = req.params.id;
  res.json({
    landingPage: {
      _id: id,
      status: 'published',
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  });
});

app.put('/api/landing-pages/:id/unpublish', function(req, res) {
  const id = req.params.id;
  res.json({
    landingPage: {
      _id: id,
      status: 'draft',
      updatedAt: new Date().toISOString()
    }
  });
});

app.delete('/api/landing-pages/:id', function(req, res) {
  res.json({ success: true, message: 'Landing page deleted successfully' });
});

// Funnels endpoints
app.get('/api/funnels', function(req, res) {
  res.json({
    funnels: [
      {
        _id: 'funnel1',
        name: 'Main Sales Funnel',
        slug: 'main-sales-funnel',
        status: 'published',
        steps: 4,
        conversions: 125,
        revenue: 12500,
        createdAt: '2025-03-15T00:00:00.000Z',
        updatedAt: '2025-05-01T00:00:00.000Z'
      },
      {
        _id: 'funnel2',
        name: 'Webinar Funnel',
        slug: 'webinar-funnel',
        status: 'draft',
        steps: 3,
        conversions: 0,
        revenue: 0,
        createdAt: '2025-04-10T00:00:00.000Z',
        updatedAt: '2025-04-12T00:00:00.000Z'
      },
      {
        _id: 'funnel3',
        name: 'Free Course Funnel',
        slug: 'free-course-funnel',
        status: 'published',
        steps: 5,
        conversions: 87,
        revenue: 4350,
        createdAt: '2025-02-20T00:00:00.000Z',
        updatedAt: '2025-04-25T00:00:00.000Z'
      }
    ]
  });
});

app.delete('/api/funnels/:id', function(req, res) {
  res.json({ success: true, message: 'Funnel deleted successfully' });
});

app.post('/api/funnels/:id/duplicate', function(req, res) {
  const id = req.params.id;
  res.json({
    funnel: {
      _id: 'copy-' + id,
      name: 'Copy of Funnel',
      slug: 'copy-of-funnel',
      status: 'draft',
      steps: 4,
      conversions: 0,
      revenue: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  });
});

// Templates endpoints
app.get('/api/templates', function(req, res) {
  res.json({
    templates: [
      {
        _id: 'template1',
        name: 'Sales Page Template',
        category: 'sales',
        thumbnail: 'https://example.com/thumbnails/sales-template.jpg',
        createdAt: '2025-01-15T00:00:00.000Z'
      },
      {
        _id: 'template2',
        name: 'Webinar Registration Template',
        category: 'webinar',
        thumbnail: 'https://example.com/thumbnails/webinar-template.jpg',
        createdAt: '2025-02-10T00:00:00.000Z'
      },
      {
        _id: 'template3',
        name: 'Thank You Page Template',
        category: 'thank-you',
        thumbnail: 'https://example.com/thumbnails/thank-you-template.jpg',
        createdAt: '2025-03-05T00:00:00.000Z'
      }
    ]
  });
});

app.get('/api/templates/:id', function(req, res) {
  const id = req.params.id;
  res.json({
    template: {
      _id: id,
      name: 'Sample Template',
      category: 'sales',
      content: '<div><h1>Template Content</h1><p>This is sample template content.</p></div>',
      settings: {
        theme: 'default',
        fonts: { heading: 'Roboto', body: 'Open Sans' },
        colors: { primary: '#4A90E2', secondary: '#50E3C2', background: '#FFFFFF' }
      },
      createdAt: '2025-01-15T00:00:00.000Z',
      updatedAt: '2025-04-01T00:00:00.000Z'
    }
  });
});

// Courses endpoints
app.get('/api/courses', function(req, res) {
  res.json({
    courses: [
      {
        _id: 'course1',
        title: 'Digital Marketing Mastery',
        slug: 'digital-marketing-mastery',
        status: 'published',
        enrollments: 245,
        revenue: 24500,
        createdAt: '2025-02-15T00:00:00.000Z',
        updatedAt: '2025-05-01T00:00:00.000Z'
      },
      {
        _id: 'course2',
        title: 'Web Development Bootcamp',
        slug: 'web-development-bootcamp',
        status: 'draft',
        enrollments: 0,
        revenue: 0,
        createdAt: '2025-04-10T00:00:00.000Z',
        updatedAt: '2025-04-15T00:00:00.000Z'
      },
      {
        _id: 'course3',
        title: 'Business Growth Strategies',
        slug: 'business-growth-strategies',
        status: 'published',
        enrollments: 178,
        revenue: 17800,
        createdAt: '2025-01-20T00:00:00.000Z',
        updatedAt: '2025-04-25T00:00:00.000Z'
      }
    ]
  });
});

// Payment methods endpoints
app.get('/api/payment-methods', function(req, res) {
  res.json({
    paymentMethods: [
      {
        _id: 'pm1',
        type: 'credit_card',
        brand: 'visa',
        last4: '4242',
        expMonth: 12,
        expYear: 2025,
        isDefault: true,
        createdAt: '2025-03-15T00:00:00.000Z'
      },
      {
        _id: 'pm2',
        type: 'credit_card',
        brand: 'mastercard',
        last4: '5555',
        expMonth: 10,
        expYear: 2026,
        isDefault: false,
        createdAt: '2025-04-10T00:00:00.000Z'
      },
      {
        _id: 'pm3',
        type: 'paypal',
        email: 'user@example.com',
        isDefault: false,
        createdAt: '2025-02-20T00:00:00.000Z'
      }
    ]
  });
});

app.delete('/api/payment-methods/:id', function(req, res) {
  res.json({ success: true, message: 'Payment method deleted successfully' });
});

app.put('/api/payment-methods/:id/default', function(req, res) {
  const id = req.params.id;
  res.json({
    paymentMethod: {
      _id: id,
      isDefault: true,
      updatedAt: new Date().toISOString()
    }
  });
});
 
// Start the server 
app.listen(PORT, function() { 
  console.log('Server running in development mode on port ' + PORT); 
}); 
