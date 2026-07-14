const dotenv = require('dotenv');
dotenv.config();
const connectToDb = require('./db/db');
const app = require('./app');

connectToDb();

app.listen(3004, () => {
    console.log('Maps service listening on port 3004');
});
