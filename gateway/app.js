const express = require('express');
const expressProxy = require('express-http-proxy');
const cors = require('cors');
const http = require('http');
const { initializeSocket } = require('./socket');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors());

// Map plural endpoints
app.use('/users', expressProxy('http://localhost:3001'));
app.use('/captains', expressProxy('http://localhost:3002'));
app.use('/rides', expressProxy('http://localhost:3003'));
app.use('/maps', expressProxy('http://localhost:3004'));

// Keep original singular endpoints for backward compatibility
app.use('/user', expressProxy('http://localhost:3001'));
app.use('/captain', expressProxy('http://localhost:3002'));
app.use('/ride', expressProxy('http://localhost:3003'));

const server = http.createServer(app);
initializeSocket(server);

server.listen(3000, () => {
    console.log('Gateway server listening on port 3000');
});