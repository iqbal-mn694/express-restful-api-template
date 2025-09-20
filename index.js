require('dotenv').config();
const express = require('express');
const http = require('http');

const app = express();
const server = http.createServer(app);

const cors = require('cors');

const PORT = 8000 || process.env.PORT;


app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(cors({ origin: 'http://localhost:3000' }));

/****** ROUTES ******/ 
app.use('/', require('./routes/app'));
// app.use('/auth', require('./routes/auth'));

server.listen(PORT, () => {
  console.log(`Running on port ${PORT}`)
});