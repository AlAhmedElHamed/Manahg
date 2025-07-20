const fs = require('fs');
const path = require('path');

// Path to app.js
const appJsPath = path.join(__dirname, 'backend', 'app.js');

// Read the current content of app.js
fs.readFile(appJsPath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading app.js:', err);
    return;
  }

  // Replace the duplicate import and route registration
  const updatedContent = data.replace(
    `const adminDashboardRoutes = require('./routes/adminDashboard.routes');`,
    `// adminDashboardRoutes already imported above`
  ).replace(
    `app.use('/api/admin/dashboard', adminDashboardRoutes);`,
    `// app.use('/api/admin/dashboard', adminDashboardRoutes); // Already registered above`
  );

  // Write the updated content back to app.js
  fs.writeFile(appJsPath, updatedContent, 'utf8', (err) => {
    if (err) {
      console.error('Error writing to app.js:', err);
      return;
    }
    console.log('Successfully removed duplicate route registrations in app.js');
  });
});
