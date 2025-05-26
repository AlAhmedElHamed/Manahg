const express = require('express');
const router = express.Router();
const conversionTrackingController = require('../controllers/conversionTracking.controller');
const { authenticateJWT } = require('../middleware/auth');

// Funnel Routes
router.post('/funnels', authenticateJWT, conversionTrackingController.createFunnel);
router.get('/funnels', authenticateJWT, conversionTrackingController.getFunnels);
router.get('/funnels/:id', authenticateJWT, conversionTrackingController.getFunnelById);
router.put('/funnels/:id', authenticateJWT, conversionTrackingController.updateFunnel);
router.delete('/funnels/:id', authenticateJWT, conversionTrackingController.deleteFunnel);

// Funnel Event Routes
router.post('/events', conversionTrackingController.trackEvent); // No auth for tracking
router.get('/events', authenticateJWT, conversionTrackingController.getEvents);

// User Journey Routes
router.get('/journeys', authenticateJWT, conversionTrackingController.getUserJourneys);
router.get('/journeys/:id', authenticateJWT, conversionTrackingController.getUserJourneyById);

// Analytics Routes
router.get('/analytics/funnel', authenticateJWT, conversionTrackingController.getFunnelAnalytics);

// ROI Calculation Routes
router.post('/roi', authenticateJWT, conversionTrackingController.createROICalculation);
router.get('/roi', authenticateJWT, conversionTrackingController.getROICalculations);
router.get('/roi/:id', authenticateJWT, conversionTrackingController.getROICalculationById);
router.put('/roi/:id', authenticateJWT, conversionTrackingController.updateROICalculation);
router.delete('/roi/:id', authenticateJWT, conversionTrackingController.deleteROICalculation);

// Tracking script route - This will serve the JavaScript tracking code to be embedded in websites
router.get('/script/:funnelId', (req, res) => {
  const { funnelId } = req.params;
  
  // Set appropriate content type for JavaScript
  res.set('Content-Type', 'application/javascript');
  
  // Send the tracking script with the funnel ID embedded
  res.send(`
    // CourseFunnels Conversion Tracking Script
    (function() {
      // Configuration
      const funnelId = "${funnelId}";
      const apiEndpoint = "${process.env.NODE_ENV === 'production' ? 'https://api.coursefunnels.com' : 'http://localhost:5000'}/api/conversion-tracking/events";
      
      // Helper functions
      function generateId() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      }
      
      function getOrCreateVisitorId() {
        let visitorId = localStorage.getItem('cf_visitor_id');
        if (!visitorId) {
          visitorId = generateId();
          localStorage.setItem('cf_visitor_id', visitorId);
        }
        return visitorId;
      }
      
      function getOrCreateSessionId() {
        let sessionId = sessionStorage.getItem('cf_session_id');
        if (!sessionId) {
          sessionId = generateId();
          sessionStorage.setItem('cf_session_id', sessionId);
        }
        return sessionId;
      }
      
      function getUtmParams() {
        const utm = {};
        const params = new URLSearchParams(window.location.search);
        
        if (params.has('utm_source')) utm.source = params.get('utm_source');
        if (params.has('utm_medium')) utm.medium = params.get('utm_medium');
        if (params.has('utm_campaign')) utm.campaign = params.get('utm_campaign');
        if (params.has('utm_term')) utm.term = params.get('utm_term');
        if (params.has('utm_content')) utm.content = params.get('utm_content');
        
        return utm;
      }
      
      // Initialize tracking
      const visitorId = getOrCreateVisitorId();
      const sessionId = getOrCreateSessionId();
      const currentUrl = window.location.href;
      const referrer = document.referrer;
      const userAgent = navigator.userAgent;
      
      // Find the matching step in the funnel
      function findStepId() {
        // This would normally be handled server-side by matching the current URL
        // For now, we'll use a placeholder that will be replaced server-side
        return "__STEP_ID_PLACEHOLDER__";
      }
      
      // Track page view
      function trackPageView() {
        const stepId = findStepId();
        if (!stepId) return;
        
        const eventData = {
          funnelId,
          stepId,
          visitorId,
          sessionId,
          eventType: 'pageView',
          referrer,
          userAgent,
          metadata: {
            url: currentUrl,
            utm: getUtmParams()
          }
        };
        
        // Send the event data to the API
        fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventData)
        })
        .catch(error => console.error('Error tracking page view:', error));
      }
      
      // Track conversion
      function trackConversion() {
        const stepId = findStepId();
        if (!stepId) return;
        
        const eventData = {
          funnelId,
          stepId,
          visitorId,
          sessionId,
          eventType: 'conversion',
          referrer,
          userAgent,
          metadata: {
            url: currentUrl,
            utm: getUtmParams()
          }
        };
        
        // Send the event data to the API
        fetch(apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventData)
        })
        .catch(error => console.error('Error tracking conversion:', error));
      }
      
      // Track abandonment (called on page unload)
      function trackAbandonment() {
        const stepId = findStepId();
        if (!stepId) return;
        
        // Use sendBeacon for reliable tracking on page unload
        if (navigator.sendBeacon) {
          const eventData = {
            funnelId,
            stepId,
            visitorId,
            sessionId,
            eventType: 'abandonment',
            referrer,
            userAgent,
            metadata: {
              url: currentUrl,
              utm: getUtmParams()
            }
          };
          
          navigator.sendBeacon(apiEndpoint, JSON.stringify(eventData));
        }
      }
      
      // Set up event listeners
      window.addEventListener('load', trackPageView);
      window.addEventListener('beforeunload', trackAbandonment);
      
      // Expose tracking functions globally
      window.CourseFunnels = {
        trackConversion: trackConversion
      };
    })();
  `);
});

module.exports = router;
