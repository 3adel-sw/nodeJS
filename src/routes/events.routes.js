const express = require('express');
const eventsController = require('../controllers/events.controller');

const router = express.Router();

function requireOrganizer(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
}

router.get('/events/new', requireOrganizer, eventsController.showCreateEvent);
router.post('/events', requireOrganizer, eventsController.createEvent);
router.get('/organizer/events/:eventId/attendees', requireOrganizer, eventsController.showAttendees);
router.get('/events/:publicId', eventsController.showPublicEvent);
router.post('/events/:publicId/register', eventsController.registerAttendee);

module.exports = router;
