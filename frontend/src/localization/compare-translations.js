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

// Get all keys from both translation files
const enKeys = extractKeys(enTranslation);
const arKeys = extractKeys(arTranslation);

// Find keys that are in English but not in Arabic
const missingInArabic = enKeys.filter(key => !arKeys.includes(key));

// Find keys that are in Arabic but not in English
const missingInEnglish = arKeys.filter(key => !enKeys.includes(key));

// Print results
console.log('=== Translation Comparison Results ===');
console.log(`Total keys in English: ${enKeys.length}`);
console.log(`Total keys in Arabic: ${arKeys.length}`);
console.log('\n=== Missing in Arabic ===');
console.log(missingInArabic.length > 0 ? missingInArabic.join('\n') : 'None');
console.log('\n=== Missing in English ===');
console.log(missingInEnglish.length > 0 ? missingInEnglish.join('\n') : 'None');

// Save results to file
const results = {
  totalEnglishKeys: enKeys.length,
  totalArabicKeys: arKeys.length,
  missingInArabic,
  missingInEnglish
};

fs.writeFileSync(
  path.join(__dirname, 'translation-comparison-results.json'),
  JSON.stringify(results, null, 2)
);

console.log('\nResults saved to translation-comparison-results.json');
