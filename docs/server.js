const express = require('express');
const path = require('path');
const fs = require('fs');
const marked = require('marked');

const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Function to generate navigation sidebar based on directory structure
function generateNavigation() {
  const sections = [
    { path: 'getting-started', title: 'Getting Started' },
    { path: 'user-guides', title: 'User Guides' },
    { path: 'admin-guides', title: 'Admin Guides' },
    { path: 'developer-docs', title: 'Developer Docs' },
    { path: 'design', title: 'Design' },
    { path: 'deployment', title: 'Deployment' },
    { path: 'project', title: 'Project' }
  ];
  
  let navHtml = '<ul class="nav-list">';
  
  // Add home link
  navHtml += '<li><a href="/">Home</a></li>';
  
  // Add section links
  sections.forEach(section => {
    navHtml += `<li><a href="/${section.path}/">${section.title}</a></li>`;
  });
  
  navHtml += '</ul>';
  return navHtml;
}

// Generate HTML template
function generateHtml(title, content, breadcrumbs = []) {
  let breadcrumbsHtml = '';
  if (breadcrumbs.length > 0) {
    breadcrumbsHtml = '<div class="breadcrumbs">';
    breadcrumbsHtml += '<a href="/">Home</a>';
    breadcrumbs.forEach(crumb => {
      breadcrumbsHtml += ` &gt; <a href="${crumb.url}">${crumb.title}</a>`;
    });
    breadcrumbsHtml += '</div>';
  }
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title} - CourseFunnels Documentation</title>
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <div class="container">
          <div class="sidebar">
            <div class="sidebar-header">
              <h2>CourseFunnels Docs</h2>
            </div>
            <nav class="sidebar-nav">
              ${generateNavigation()}
            </nav>
          </div>
          <div class="content">
            ${breadcrumbsHtml}
            ${content}
          </div>
        </div>
      </body>
    </html>
  `;
}

// Home page route
app.get('/', (req, res) => {
  const readmePath = path.join(__dirname, 'README.md');
  fs.readFile(readmePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).send('Error loading README.md');
    }
    
    const content = marked.parse(data);
    const html = generateHtml('Home', content);
    res.send(html);
  });
});

// Section routes (e.g., /getting-started/, /user-guides/, etc.)
app.get('/:section/', (req, res, next) => {
  const section = req.params.section;
  const validSections = ['getting-started', 'user-guides', 'admin-guides', 'developer-docs', 'design', 'deployment', 'project'];
  
  if (!validSections.includes(section)) {
    return next();
  }
  
  const readmePath = path.join(__dirname, section, 'README.md');
  fs.readFile(readmePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(404).send(`Section ${section} README not found`);
    }
    
    const content = marked.parse(data);
    const breadcrumbs = [
      { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
    ];
    const html = generateHtml(section, content, breadcrumbs);
    res.send(html);
  });
});

// Document routes (e.g., /getting-started/installation.md)
app.get('/:section/:document', (req, res, next) => {
  const { section, document } = req.params;
  const validSections = ['getting-started', 'user-guides', 'admin-guides', 'developer-docs', 'design', 'deployment', 'project'];
  
  if (!validSections.includes(section)) {
    return next();
  }
  
  // Handle nested paths for developer-docs
  if (section === 'developer-docs' && document.includes('/')) {
    const [subsection, docname] = document.split('/');
    const docPath = path.join(__dirname, section, subsection, docname);
    
    fs.readFile(docPath, 'utf8', (err, data) => {
      if (err) {
        return res.status(404).send(`Document ${section}/${document} not found`);
      }
      
      // Special handling for YAML files
      if (docPath.endsWith('.yaml')) {
        res.type('text/plain');
        return res.send(data);
      }
      
      const content = marked.parse(data);
      const breadcrumbs = [
        { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') },
        { url: `/${section}/${subsection}/`, title: subsection.charAt(0).toUpperCase() + subsection.slice(1).replace(/-/g, ' ') }
      ];
      const html = generateHtml(docname, content, breadcrumbs);
      res.send(html);
    });
    return;
  }
  
  const docPath = path.join(__dirname, section, document);
  fs.readFile(docPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(404).send(`Document ${section}/${document} not found`);
    }
    
    // Special handling for YAML files
    if (docPath.endsWith('.yaml')) {
      res.type('text/plain');
      return res.send(data);
    }
    
    const content = marked.parse(data);
    const breadcrumbs = [
      { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
    ];
    const html = generateHtml(document, content, breadcrumbs);
    res.send(html);
  });
});

// Fallback route
app.use((req, res) => {
  res.status(404).send('Not found');
});

app.listen(port, () => {
  console.log(`Documentation server running at http://localhost:${port}`);
});
