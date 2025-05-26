const express = require('express');
const path = require('path');
const fs = require('fs');
const marked = require('marked');

const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Convert markdown to HTML
app.get('/', (req, res) => {
  const readmePath = path.join(__dirname, 'README.md');
  fs.readFile(readmePath, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).send('Error loading README.md');
    }
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>CourseFunnels Documentation</title>
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <div class="container">
          <div class="content">
            ${marked.parse(data)}
          </div>
        </div>
      </body>
      </html>
    `;
    
    res.send(html);
  });
});

app.get('/:folder', (req, res, next) => {
  const folder = req.params.folder;
  
  // Handle folder routes
  const folderPath = path.join(__dirname, folder);
  const indexPath = path.join(folderPath, 'index.md');
  const readmePath = path.join(folderPath, 'README.md');
  
  // Try index.md first
  fs.readFile(indexPath, 'utf8', (err, data) => {
    if (err) {
      // If index.md doesn't exist, try README.md
      fs.readFile(readmePath, 'utf8', (err, data) => {
        if (err) {
          // If neither exists, list the directory contents
          fs.readdir(folderPath, (err, files) => {
            if (err) {
              return next();
            }
            
            const mdFiles = files.filter(f => f.endsWith('.md') || f.endsWith('.yaml'));
            const fileLinks = mdFiles.map(f => `<li><a href="/${folder}/${f}">${f}</a></li>`).join('');
            
            const html = `
              <!DOCTYPE html>
              <html>
              <head>
                <title>${folder} - CourseFunnels Documentation</title>
                <link rel="stylesheet" href="/styles.css">
              </head>
              <body>
                <div class="container">
                  <div class="content">
                    <h1>${folder}</h1>
                    <ul>${fileLinks}</ul>
                    <p><a href="/">Back to home</a></p>
                  </div>
                </div>
              </body>
              </html>
            `;
            
            res.send(html);
          });
          return;
        }
        
        const html = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>${folder} - CourseFunnels Documentation</title>
            <link rel="stylesheet" href="/styles.css">
          </head>
          <body>
            <div class="container">
              <div class="content">
                ${marked.parse(data)}
                <p><a href="/">Back to home</a></p>
              </div>
            </div>
          </body>
          </html>
        `;
        
        res.send(html);
      });
      return;
    }
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${folder} - CourseFunnels Documentation</title>
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <div class="container">
          <div class="content">
            ${marked.parse(data)}
            <p><a href="/">Back to home</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    res.send(html);
  });
});

// Handle file routes
app.get('/:folder/:file', (req, res, next) => {
  const folder = req.params.folder;
  const file = req.params.file;
  
  const filePath = path.join(__dirname, folder, file);
  
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      return next();
    }
    
    // Handle YAML files differently
    if (file.endsWith('.yaml')) {
      res.set('Content-Type', 'text/plain');
      res.send(data);
      return;
    }
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${file} - CourseFunnels Documentation</title>
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <div class="container">
          <div class="content">
            ${marked.parse(data)}
            <p><a href="/${folder}">Back to ${folder}</a> | <a href="/">Back to home</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
    
    res.send(html);
  });
  

  
  next();
});

// Fallback to static file serving
app.use((req, res) => {
  res.status(404).send('Not found');
});

app.listen(port, () => {
  console.log(`Documentation server running at http://localhost:${port}`);
});
