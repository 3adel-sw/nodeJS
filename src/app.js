require('dotenv/config');

const express = require('express');
const helmet = require('helmet');
const path = require('path');
const session = require('./session');
const authRoutes = require('./routes/auth.routes');

const app = express();

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(session);
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

app.get('/', (req, res) => {
    res.render('home');
});

app.use(authRoutes);
app.use(require('./routes/events.routes'));

module.exports = app;
