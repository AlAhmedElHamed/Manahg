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

// Start the server
app.listen(PORT, function() {
  console.log('Server running in development mode on port ' + PORT);
});
