// server.js
const express = require('express');

const app = express();

// Serve config endpoint with API URL from environment variable
app.get('/config.js', (req, res) => {
    const apiUrl = process.env.API_GATEWAY_URL || 'https://YOUR_API_GATEWAY_URL.execute-api.eu-north-1.amazonaws.com';
    res.setHeader('Content-Type', 'application/javascript');
    res.send(`window.API_CONFIG = { API_URL: '${apiUrl}' };`);
});

// Serve static files from 'public' directory
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});