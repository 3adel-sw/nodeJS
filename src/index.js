const express = require('express');
const path = require('path');
require('dotenv/config');
const session = require('./session');
const authRoutes = require('./routes/auth.routes');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(session);

app.get('/', (req, res) => {
  res.send(req.session.user ? `Hello ${req.session.user.name}` : 'Hello World!');
})

app.use(authRoutes);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
})