const crypto = require('crypto');
const { z } = require('zod');
const Event = require('../models/event.model');

const createEventSchema = z.object({
    title: z.string().trim().min(1).max(150),
    capacity: z.coerce.number().int().min(1).max(2147483647),
});

const attendeeSchema = z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255).transform((email) => email.toLowerCase()),
});

function showCreateEvent(req, res) {
    res.render('events/new', { error: null, title: '', capacity: '' });
}

async function createEvent(req, res) {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).render('events/new', {
            error: 'Enter an event title and a positive whole-number capacity.',
            title: req.body.title || '',
            capacity: req.body.capacity || '',
        });
    }

    const event = await Event.createEvent({
        ...parsed.data,
        organizerId: Number(req.session.user.id),
        publicId: crypto.randomBytes(16).toString('hex'),
    });

    res.redirect(`/organizer/events/${event.id}/attendees`);
}

async function showPublicEvent(req, res) {
    const event = await Event.findByPublicId(req.params.publicId);
    if (!event) {
        return res.status(404).send('Event not found.');
    }

    res.render('events/public', {
        event,
        error: null,
        registered: req.query.registered === '1',
    });
}

async function registerAttendee(req, res) {
    const parsed = attendeeSchema.safeParse(req.body);
    if (!parsed.success) {
        const event = await Event.findByPublicId(req.params.publicId);
        if (!event) {
            return res.status(404).send('Event not found.');
        }
        return res.status(400).render('events/public', {
            event,
            error: 'Enter a valid name and email address.',
            registered: false,
        });
    }

    const result = await Event.registerAttendee(req.params.publicId, parsed.data);
    if (result.status === 'not-found') {
        return res.status(404).send('Event not found.');
    }
    if (result.status === 'duplicate') {
        const event = await Event.findByPublicId(req.params.publicId);
        return res.status(409).render('events/public', {
            event,
            error: 'This email is already registered for the event.',
            registered: false,
        });
    }
    if (result.status === 'full') {
        const event = await Event.findByPublicId(req.params.publicId);
        return res.status(409).render('events/public', {
            event,
            error: 'This event has reached its capacity.',
            registered: false,
        });
    }

    res.redirect(303, `/events/${req.params.publicId}?registered=1`);
}

async function showAttendees(req, res) {
    const eventId = Number(req.params.eventId);
    if (!Number.isSafeInteger(eventId) || eventId < 1) {
        return res.status(404).send('Event not found.');
    }

    const event = await Event.findOwnedEvent(eventId, Number(req.session.user.id));
    if (!event) {
        return res.status(404).send('Event not found.');
    }

    const publicUrl = `${req.protocol}://${req.get('host')}/events/${event.publicId}`;
    res.render('events/attendees', { event, publicUrl });
}

module.exports = {
    showCreateEvent,
    createEvent,
    showPublicEvent,
    registerAttendee,
    showAttendees,
};
