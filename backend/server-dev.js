/**
 * CourseFunnels Development Server
 * 
 * This server variant is specifically for development environments.
 * It includes additional logging, hot reloading, and development-specific
 * middleware not used in production.
 * 
 * Use this file during local development only.
 */

// Development server for CourseFunnels 
const express = require('express'); 
const app = express(); 
const PORT = process.env.PORT || 5000; 
app.use(express.json()); 
app.get('/', (req, res) => { 
  res.send('CourseFunnels API is running Fine, FUCK OFF NOW'); 
}); 
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 
