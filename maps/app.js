const express = require('express');
const cors = require('cors');
const mapsRoutes = require('./routes/maps.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/', mapsRoutes);

module.exports = app;
