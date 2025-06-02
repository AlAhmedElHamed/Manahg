const webpack = require('webpack');
const path = require('path');

module.exports = function override(config) {
  // Add fallbacks for Node.js core modules
  config.resolve.fallback = {
    ...config.resolve.fallback,
    "process": path.resolve(__dirname, 'src/patches/process-browser.js'),
    "stream": require.resolve("stream-browserify"),
    "util": require.resolve("util/"),
    "crypto": require.resolve("crypto-browserify"),
    "buffer": require.resolve("buffer/"),
    "path": false,
    "fs": false,
    "os": false,
    "http": false,
    "https": false,
    "zlib": false,
    "vm": false, // Add vm fallback as empty module
  };

  // Add direct aliases for each problematic module - including the fully specified paths
  config.resolve.alias = {
    ...config.resolve.alias,
    'process/browser': path.resolve(__dirname, 'src/patches/process-browser.js'),
    'process/browser.js': path.resolve(__dirname, 'src/patches/process-browser.js'),
    '@react-dnd/invariant': path.resolve(__dirname, 'src/patches/react-dnd-invariant-patch.js'),
    '@react-dnd/invariant/dist/index.js': path.resolve(__dirname, 'src/patches/react-dnd-invariant-patch.js'),
    '@react-dnd/invariant/dist/index': path.resolve(__dirname, 'src/patches/react-dnd-invariant-patch.js'),
    'axios/lib/utils.js': path.resolve(__dirname, 'src/patches/axios-utils-patch.js'),
    'axios/lib/utils': path.resolve(__dirname, 'src/patches/axios-utils-patch.js'),
    'canvg/lib/index.es.js': path.resolve(__dirname, 'src/patches/canvg-patch.js'),
    'canvg/lib/index.es': path.resolve(__dirname, 'src/patches/canvg-patch.js'),
    'canvg': path.resolve(__dirname, 'src/patches/canvg-patch.js'),
  };
  
  // Add more aliases for React DnD modules
  config.resolve.alias['dnd-core'] = path.resolve(__dirname, 'src/patches/dnd-core-patch.js');
  config.resolve.alias['dnd-core/dist/esm/index.js'] = path.resolve(__dirname, 'src/patches/dnd-core-patch.js');
  config.resolve.alias['dnd-core/dist/cjs/index.js'] = path.resolve(__dirname, 'src/patches/dnd-core-patch.js');
  config.resolve.alias['dnd-core/dist/index.js'] = path.resolve(__dirname, 'src/patches/dnd-core-patch.js');

  // Add module rules to handle ESM modules and prevent fully specified requirement
  config.module.rules.push({
    test: /\.m?js$/,
    resolve: {
      fullySpecified: false
    }
  });

  // Handle specific problematic modules with more aggressive replacements
  config.module.rules.push({
    test: /[\/]node_modules[\/](@react-dnd[\/]invariant|axios[\/]lib[\/]utils|canvg[\/]lib)[\/]/,
    use: {
      loader: 'babel-loader',
      options: {
        plugins: [
          ['module-resolver', {
            alias: {
              'process/browser': path.resolve(__dirname, 'src/patches/process-browser.js')
            }
          }]
        ]
      }
    }
  });

  // Add NormalModuleReplacementPlugin to replace problematic modules
  config.plugins.push(
    // Process browser replacements - use a function to ensure exact path replacement
    new webpack.NormalModuleReplacementPlugin(
      /process\/browser(\.js)?$/,
      function(resource) {
        resource.request = path.resolve(__dirname, 'src/patches/process-browser.js');
      }
    ),
    
    // React DnD invariant replacements - use a function for more reliable replacement
    new webpack.NormalModuleReplacementPlugin(
      /@react-dnd\/invariant/,
      function(resource) {
        resource.request = path.resolve(__dirname, 'src/patches/react-dnd-invariant-patch.js');
      }
    ),
    
    // dnd-core replacements
    new webpack.NormalModuleReplacementPlugin(
      /dnd-core/,
      function(resource) {
        resource.request = path.resolve(__dirname, 'src/patches/dnd-core-patch.js');
      }
    ),
    
    // Axios utils replacements
    new webpack.NormalModuleReplacementPlugin(
      /axios\/lib\/utils/,
      function(resource) {
        resource.request = path.resolve(__dirname, 'src/patches/axios-utils-patch.js');
      }
    ),
    
    // Canvg replacements
    new webpack.NormalModuleReplacementPlugin(
      /canvg/,
      function(resource) {
        resource.request = path.resolve(__dirname, 'src/patches/canvg-patch.js');
      }
    )
  );

  // Provide global variables
  config.plugins.push(
    new webpack.ProvidePlugin({
      process: path.resolve(__dirname, 'src/patches/process-browser.js'),
      Buffer: ['buffer', 'Buffer'],
    })
  );

  // Define specific process.env variables instead of the whole object
  // This avoids conflicts with other plugins that might define process.env
  config.plugins.push(
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
    })
  );

  // We already have a NormalModuleReplacementPlugin for process/browser above

  // Ignore specific warnings
  config.ignoreWarnings = [
    { message: /Can't resolve 'process\/browser'/ },
    { message: /Module not found: Error: Can't resolve 'process\/browser'/ },
    { message: /BREAKING CHANGE: The request 'process\/browser' failed to resolve only because it was resolved as fully specified/ },
  ];

  return config;
};
