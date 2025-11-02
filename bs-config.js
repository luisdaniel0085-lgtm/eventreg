module.exports = {
    // 1. PROXY: Point to the URL of your local PHP server
    proxy: "localhost:8000",
 
    // 2. FILES TO WATCH: Tell BrowserSync which files to watch for changes
    files: [
        "**/*.php",      // Watch all PHP files
        "css/**/*.css",  // Watch all CSS files
        "js/**/*.js"     // Watch all JS files
    ],
 
    // 3. BROWSER SYNC OPTIONS
    open: true,       // Automatically open the browser when started
    injectChanges: true, // Inject CSS changes without a full page reload
    watchOptions: {
        ignored: 'node_modules' // Don't watch the node_modules folder
    }
};