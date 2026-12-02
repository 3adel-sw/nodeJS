const prisma = require('../prisma');

async function createEvent({ title, capacity, organizerId, publicId }) {
    return prisma.event.create({
        data: { title, capacity, organizerId, publicId },
    });
}

async function findByPublicId(publicId) {
    return prisma.event.findUnique({
        where: { publicId },
    });
}

async function findOwnedEvent(eventId, organizerId) {
    return prisma.event.findFirst({
        where: { id: eventId, organizerId },
        include: {
            attendees: {
                orderBy: { createdAt: 'asc' },
            },
        },
    });
}

async function registerAttendee(publicId, { name, email }) {
    const event = await prisma.event.findUnique({
        where: { publicId },
        select: { id: true, capacity: true },
    });

    if (!event) {
        return { status: 'not-found' };
    }

    try {
        const result = await prisma.$transaction(async (transaction) => {
            const reservation = await transaction.event.updateMany({
                where: {
                    id: event.id,
                    attendeeCount: { lt: event.capacity },
                },
                data: {
                    attendeeCount: { increment: 1 },
                },
            });

            if (reservation.count === 0) {
                return { status: 'full' };
            }

            await transaction.eventAttendee.create({
                data: { eventId: event.id, name, email },
            });

            return { status: 'registered' };
        });

        return result;
    } catch (error) {
        if (error.code === 'P2002') {
            return { status: 'duplicate' };
        }
        throw error;
    }
}

module.exports = {
    createEvent,
    findByPublicId,
    findOwnedEvent,
    registerAttendee,
};
