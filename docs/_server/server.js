const express = require('express');
const path = require('path');
const fs = require('fs');
const marked = require('marked');

const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname, '..')));

// Function to generate navigation sidebar based on directory structure
function generateNavigation() {
  const sections = [
    { path: 'getting-started', title: 'Getting Started' },
    { path: 'user-guides', title: 'User Guides' },
    { path: 'admin-guides', title: 'Admin Guides' },
    { path: 'developer-docs', title: 'Developer Docs' },
    { path: 'marketplace', title: 'Marketplace' },
    { path: 'mobile', title: 'Mobile Apps' },
    { path: 'design', title: 'Design' },
    { path: 'deployment', title: 'Deployment' },
    { path: 'api', title: 'API' },
    { path: 'architecture', title: 'Architecture' },
    { path: 'database', title: 'Database' },
    { path: 'components', title: 'Components' },
    { path: 'guides', title: 'Guides' },
    { path: 'implementation', title: 'Implementation' }
  ];
  
  let navHtml = '<ul class="nav-list">';
  
  // Add home link
  navHtml += '<li><a href="/">Home</a></li>';
  
  // Add section links
  sections.forEach(section => {
    // Check if directory exists before adding to navigation
    const sectionPath = path.join(__dirname, section.path);
    if (fs.existsSync(sectionPath) && fs.statSync(sectionPath).isDirectory()) {
      navHtml += `<li><a href="/${section.path}/">${section.title}</a></li>`;
    }
  });
  
  navHtml += '</ul>';
  return navHtml;
}

// Generate HTML template
function generateHtml(title, content, breadcrumbs = []) {
  const nav = generateNavigation();
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title} - CourseFunnels Documentation</title>
      <link rel="stylesheet" href="/styles.css">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css">
    </head>
    <body class="dark-theme">
      <div class="container">
        <div class="sidebar">
          <div class="sidebar-header">
            <h2><i class="fas fa-graduation-cap"></i> CourseFunnels</h2>
            <div class="tagline">Interactive Documentation</div>
          </div>
          <nav class="sidebar-nav">
            ${nav}
          </nav>
          <div class="sidebar-footer">
            <div class="theme-toggle">
              <i class="fas fa-sun"></i>
              <span>Light Mode</span>
            </div>
          </div>
        </div>
        
        <div class="mobile-menu">
          <button id="menu-toggle"><i class="fas fa-bars"></i></button>
          <div class="mobile-title">CourseFunnels Docs</div>
        </div>
        
        <main class="content">
          <div class="breadcrumbs animate__animated animate__fadeIn">
            <a href="/"><i class="fas fa-home"></i> Home</a> ${breadcrumbs.map(b => ` / <a href="${b.url}">${b.title}</a>`).join('')}
          </div>
          <div class="content-wrapper animate__animated animate__fadeIn animate__delay-1s">
            ${content}
          </div>
          <footer>
            <div class="footer-content">
              <div class="footer-logo">
                <i class="fas fa-graduation-cap"></i> CourseFunnels
              </div>
              <div class="footer-links">
                <a href="#"><i class="fas fa-code"></i> API</a>
                <a href="#"><i class="fas fa-question-circle"></i> Support</a>
                <a href="#"><i class="fas fa-book"></i> Guides</a>
              </div>
              <div class="copyright">
                &copy; ${new Date().getFullYear()} CourseFunnels. All rights reserved.
              </div>
            </div>
          </footer>
        </main>
      </div>
      
      <script>
        // Mobile menu toggle
        document.getElementById('menu-toggle').addEventListener('click', function() {
          document.querySelector('.sidebar').classList.toggle('show-sidebar');
        });
        
        // Dark mode toggle
        document.querySelector('.theme-toggle').addEventListener('click', function() {
          document.body.classList.toggle('dark-theme');
          const themeIcon = this.querySelector('i');
          const themeText = this.querySelector('span');
          
          if (document.body.classList.contains('dark-theme')) {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
            themeText.textContent = 'Light Mode';
            localStorage.setItem('theme', 'dark');
          } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
            themeText.textContent = 'Dark Mode';
            localStorage.setItem('theme', 'light');
          }
        });
        
        // Set dark theme as default if no preference is saved
        if (localStorage.getItem('theme') !== 'light') {
          localStorage.setItem('theme', 'dark');
        } else {
          // If user previously selected light theme, switch to it
          document.body.classList.remove('dark-theme');
          const themeIcon = document.querySelector('.theme-toggle i');
          const themeText = document.querySelector('.theme-toggle span');
          themeIcon.classList.remove('fa-sun');
          themeIcon.classList.add('fa-moon');
          themeText.textContent = 'Dark Mode';
        }
        
        // Add scroll animations
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('animate__animated', 'animate__fadeInUp');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1 });
        
        // Observe headings and other important elements
        document.querySelectorAll('h1, h2, h3, table, pre').forEach(el => {
          observer.observe(el);
        });
      </script>
    </body>
    </html>
  `;
}

// Home page route
app.get('/', (req, res) => {
  const readmePath = path.join(__dirname, '..', 'README.md');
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
  const validSections = [
    'getting-started', 'user-guides', 'admin-guides', 'developer-docs',
    'marketplace', 'mobile', 'design', 'deployment', 'api', 'architecture',
    'database', 'components', 'guides', 'implementation', 'consolidated'
  ];
  
  // Dynamic section validation - check if directory exists
  const sectionPath = path.join(__dirname, section);
  if (!fs.existsSync(sectionPath) || !fs.statSync(sectionPath).isDirectory() || !validSections.includes(section)) {
    return next();
  }
  
  const readmePath = path.join(__dirname, '..', section, 'README.md');
  fs.readFile(readmePath, 'utf8', (err, data) => {
    if (err) {
      // If README.md is not found, generate a directory listing
      fs.readdir(path.join(__dirname, '..', section), (dirErr, files) => {
        if (dirErr) {
          return res.status(500).send(`Error reading directory ${section}`);
        }
        
        // Generate directory listing content
        let content = `<h1>${section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ')} Documentation</h1>`;
        content += '<p>Select a document or subdirectory from the list below:</p>';
        content += '<ul>';
        
        // Sort files and directories separately
        const dirs = [];
        const docs = [];
        
        files.forEach(file => {
          const filePath = path.join(__dirname, '..', section, file);
          const isDir = fs.existsSync(filePath) && fs.statSync(filePath).isDirectory();
          const displayName = file.replace(/\.md$/, '').replace(/-/g, ' ');
          
          // Skip hidden files and server.js
          if (file.startsWith('.') || file === 'server.js' || file === 'node_modules' || file === 'styles.css') {
            return;
          }
          
          if (isDir) {
            dirs.push({ file, displayName });
          } else {
            docs.push({ file, displayName });
          }
        });
        
        // Add directories first
        if (dirs.length > 0) {
          content += '<li><strong>Directories:</strong></li>';
          dirs.forEach(({ file, displayName }) => {
            content += `<li><a href="/${section}/${file}/">${displayName}</a></li>`;
          });
        }
        
        // Then add documents
        if (docs.length > 0) {
          content += '<li><strong>Documents:</strong></li>';
          docs.forEach(({ file, displayName }) => {
            content += `<li><a href="/${section}/${file}">${displayName}</a></li>`;
          });
        }
        
        content += '</ul>';
        
        const breadcrumbs = [
          { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
        ];
        
        const html = generateHtml(section, content, breadcrumbs);
        res.send(html);
      });
      return;
    }
    
    const content = marked.parse(data);
    const breadcrumbs = [
      { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
    ];
    const html = generateHtml(section, content, breadcrumbs);
    res.send(html);
  });
});

// Add support for deeper nested paths (e.g., /developer-docs/integrations/ai-marketplace/components.md)
app.get('/:section/:subdir/:document', (req, res, next) => {
  const { section, subdir, document } = req.params;
  
  // Check if section exists
  const sectionPath = path.join(__dirname, '..', section);
  if (!fs.existsSync(sectionPath) || !fs.statSync(sectionPath).isDirectory()) {
    return next();
  }
  
  // Check if subdirectory exists
  const subdirPath = path.join(sectionPath, subdir);
  if (!fs.existsSync(subdirPath) || !fs.statSync(subdirPath).isDirectory()) {
    return next();
  }
  
  // Construct the document path
  const docPath = path.join(subdirPath, document);
  
  fs.readFile(docPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(404).send(`Document ${section}/${subdir}/${document} not found`);
    }
    
    // Special handling for YAML files
    if (docPath.endsWith('.yaml')) {
      res.type('text/plain');
      return res.send(data);
    }
    
    const content = marked.parse(data);
    
    // Generate breadcrumbs
    const breadcrumbs = [
      { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') },
      { url: `/${section}/${subdir}/`, title: subdir.charAt(0).toUpperCase() + subdir.slice(1).replace(/-/g, ' ') }
    ];
    
    const html = generateHtml(document.replace(/\.md$/, ''), content, breadcrumbs);
    res.send(html);
  });
});

// Document routes (e.g., /getting-started/installation.md)
app.get('/:section/:document', (req, res, next) => {
  const { section, document } = req.params;
  const validSections = [
    'getting-started', 'user-guides', 'admin-guides', 'developer-docs',
    'marketplace', 'mobile', 'design', 'deployment', 'api', 'architecture',
    'database', 'components', 'guides', 'implementation', 'consolidated'
  ];
  
  // Dynamic section validation - check if directory exists
  const sectionPath = path.join(__dirname, section);
  if (!fs.existsSync(sectionPath) || !fs.statSync(sectionPath).isDirectory() || !validSections.includes(section)) {
    return next();
  }
  
  // Handle nested paths for all sections
  if (document.includes('/')) {
    const pathParts = document.split('/');
    const docname = pathParts.pop(); // Get the last part as the document name
    const subPath = pathParts.join('/');
    const docPath = path.join(__dirname, section, subPath, docname);
    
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
      
      // Generate breadcrumbs for nested paths
      const breadcrumbs = [
        { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
      ];
      
      // Add intermediate path breadcrumbs
      if (pathParts.length > 0) {
        let currentPath = '';
        pathParts.forEach(part => {
          currentPath += part + '/';
          breadcrumbs.push({
            url: `/${section}/${currentPath}`,
            title: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ')
          });
        });
      }
      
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

// Nested directory listing route (e.g., /developer-docs/integrations/)
app.get('/:section/:subdir/', (req, res, next) => {
  const section = req.params.section;
  const subdir = req.params.subdir;
  
  // Construct the full directory path
  const dirPath = path.join(__dirname, '..', section, subdir);
  
  // Check if it's a valid directory
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    return next();
  }
  
  // Try to read the README.md in this directory
  const readmePath = path.join(dirPath, 'README.md');
  fs.readFile(readmePath, 'utf8', (err, data) => {
    // If no README exists, generate a directory listing
    if (err) {
      fs.readdir(dirPath, (err, files) => {
        if (err) {
          return res.status(500).send('Error reading directory');
        }
        
        // Generate directory listing content
        let content = `<h1>${subdir.charAt(0).toUpperCase() + subdir.slice(1).replace(/-/g, ' ')} Documentation</h1>`;
        content += '<p>Select a document or subdirectory from the list below:</p>';
        content += '<ul>';
        
        // Sort files and directories separately
        const dirs = [];
        const docs = [];
        
        files.forEach(file => {
          const filePath = path.join(dirPath, file);
          const isDir = fs.existsSync(filePath) && fs.statSync(filePath).isDirectory();
          const displayName = file.replace(/\.md$/, '').replace(/-/g, ' ');
          
          // Skip hidden files
          if (file.startsWith('.') || file === 'node_modules') {
            return;
          }
          
          if (isDir) {
            dirs.push({ file, displayName });
          } else {
            docs.push({ file, displayName });
          }
        });
        
        // Add directories first
        if (dirs.length > 0) {
          content += '<li><strong>Directories:</strong></li>';
          dirs.forEach(({ file, displayName }) => {
            content += `<li><a href="/${section}/${subdir}/${file}/">${displayName}</a></li>`;
          });
        }
        
        // Then add documents
        if (docs.length > 0) {
          content += '<li><strong>Documents:</strong></li>';
          docs.forEach(({ file, displayName }) => {
            content += `<li><a href="/${section}/${subdir}/${file}">${displayName}</a></li>`;
          });
        }
        
        content += '</ul>';
        
        // Generate breadcrumbs for nested paths
        const breadcrumbs = [
          { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
        ];
        
        // Add subdir to breadcrumbs
        breadcrumbs.push({
          url: `/${section}/${subdir}/`,
          title: subdir.charAt(0).toUpperCase() + subdir.slice(1).replace(/-/g, ' ')
        });
        
        const html = generateHtml(subdir, content, breadcrumbs);
        res.send(html);
      });
      return;
    }
    
    // If README exists, render it
    const content = marked.parse(data);
    
    // Generate breadcrumbs for nested paths
    const breadcrumbs = [
      { url: `/${section}/`, title: section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ') }
    ];
    
    // Add subdir to breadcrumbs
    breadcrumbs.push({
      url: `/${section}/${subdir}/`,
      title: subdir.charAt(0).toUpperCase() + subdir.slice(1).replace(/-/g, ' ')
    });
    
    const html = generateHtml(subdir, content, breadcrumbs);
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
