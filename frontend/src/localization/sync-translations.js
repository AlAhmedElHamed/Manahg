const fs = require('fs');
const path = require('path');

// Load translation files
const enTranslation = require('./locales/en/translation.json');
const arTranslation = require('./locales/ar/translation.json');

// Function to extract all keys from a nested object
function extractKeys(obj, prefix = '') {
  let keys = [];
  
  for (const key in obj) {
    const newPrefix = prefix ? `${prefix}.${key}` : key;
    
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      keys = [...keys, ...extractKeys(obj[key], newPrefix)];
    } else {
      keys.push(newPrefix);
    }
  }
  
  return keys;
}

// Function to get value from object using dot notation path
function getValueByPath(obj, path) {
  const parts = path.split('.');
  let current = obj;
  
  for (const part of parts) {
    if (current[part] === undefined) {
      return undefined;
    }
    current = current[part];
  }
  
  return current;
}

// Function to set value in object using dot notation path
function setValueByPath(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!current[part] || typeof current[part] !== 'object') {
      current[part] = {};
    }
    current = current[part];
  }
  
  current[parts[parts.length - 1]] = value;
}

// Get all keys from both translation files
const enKeys = extractKeys(enTranslation);
const arKeys = extractKeys(arTranslation);

// Find keys that are in English but not in Arabic
const missingInArabic = enKeys.filter(key => !arKeys.includes(key));

// Find keys that are in Arabic but not in English
const missingInEnglish = arKeys.filter(key => !enKeys.includes(key));

console.log(`Adding ${missingInArabic.length} missing keys to Arabic translation...`);
// Add missing keys to Arabic translation
missingInArabic.forEach(key => {
  const value = getValueByPath(enTranslation, key);
  // For Arabic, we'll use the English value as a placeholder
  setValueByPath(arTranslation, key, `[${value}]`);
});

console.log(`Adding ${missingInEnglish.length} missing keys to English translation...`);
// Add missing keys to English translation
missingInEnglish.forEach(key => {
  const value = getValueByPath(arTranslation, key);
  // For English, we'll use the Arabic value as a placeholder, but remove Arabic characters
  const placeholder = typeof value === 'string' ? 
    value.replace(/[\u0600-\u06FF]/g, '') || key.split('.').pop() : 
    key.split('.').pop();
  setValueByPath(enTranslation, key, placeholder);
});

// Save updated translation files
fs.writeFileSync(
  path.join(__dirname, 'locales/en/translation.json'),
  JSON.stringify(enTranslation, null, 2)
);

fs.writeFileSync(
  path.join(__dirname, 'locales/ar/translation.json'),
  JSON.stringify(arTranslation, null, 2)
);

console.log('Translation files synchronized successfully!');
console.log('Note: Placeholders have been added for missing translations. Please review and update them with proper translations.');
