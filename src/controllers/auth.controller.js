const bcrypt = require('bcrypt');
const User = require('../models/user.model');

function showSignup (req, res) {
    res.render('signup',{error: null});
}

function showLogin(req, res) {
    res.render('login', { error: null });
}

async function signup(req, res) {
    const name =(req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';
    const passwordConfirm = req.body.passwordConfirm || '';

    if (!name || !email || !password || !passwordConfirm) {
        return res.render('signup', { error: 'All fields are required.' });
    }

    if (password.length < 8) {
        return res
        .status(400)
        .render('signup', { error: 'Password must be at least 8 characters long.' });
    }

    if (password !== passwordConfirm) {
        return res
        .status(400)
        .render('signup', { error: 'Passwords do not match.' });
    }

    const existing = await User.findByEmail(email);
    if (existing) {
        return res
        .status(400)
        .render('signup', { error: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const id = await User.create(name, email, passwordHash);

    req.session.user = {id, name};
    req.session.save((error) => {
        if (error) {
            return res.status(500).render('signup', { error: 'Unable to start a session.' });
        }
        res.redirect('/');
    });
}

async function login(req, res) {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
        return res.status(400).render('login', { error: 'Email and password are required.' });
    }
    
    const user = await User.findByEmail(email);
    if (!user) {
        return res.status(401).render('login', { error: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
        return res.status(401).render('login', { error: 'Invalid email or password.' });
    }

    req.session.regenerate((error) => {
        if (error) {
            return res.status(500).render('login', { error: 'Unable to start a session.' });
        }

        req.session.user = { id: user.id, name: user.name };
        req.session.save((saveError) => {
            if (saveError) {
                return res.status(500).render('login', { error: 'Unable to start a session.' });
            }
            res.redirect('/');
        });
    });
}

function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send('Unable to log out.');
        }
        res.redirect('/login');
    });
}

module.exports = {
    showSignup,
    signup,
    showLogin,
    login,
    logout,
};