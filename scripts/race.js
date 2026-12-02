const crypto = require('crypto');

const publicUrlArgument = process.argv[2];

if (!publicUrlArgument) {
    console.error('Usage: node scripts/race.js <public-event-url>');
    process.exit(1);
}

let registrationUrl;
try {
    const publicUrl = new URL(publicUrlArgument);
    if (!['localhost', '127.0.0.1', '[::1]'].includes(publicUrl.hostname)) {
        throw new Error('The race test only targets this app on localhost.');
    }
    registrationUrl = new URL(`${publicUrl.pathname.replace(/\/+$/, '')}/register`, publicUrl.origin);
} catch {
    console.error('Provide a valid localhost event URL.');
    process.exit(1);
}

async function runRace() {
    let releaseRequests;
    const startRequests = new Promise((resolve) => {
        releaseRequests = resolve;
    });

    const requests = Array.from({ length: 20 }, async (_, index) => {
        await startRequests;
        const registration = new URLSearchParams({
            name: `Race attendee ${index + 1}`,
            email: `race-${crypto.randomUUID()}@example.invalid`,
        });

        try {
            const response = await fetch(registrationUrl, {
                method: 'POST',
                headers: { 'content-type': 'application/x-www-form-urlencoded' },
                body: registration,
            });
            return response.status;
        } catch (error) {
            return error;
        }
    });

    releaseRequests();
    const results = await Promise.all(requests);
    const registered = results.filter((result) => result === 200).length;
    const rejected = results.filter((result) => result === 409).length;
    const failed = results.filter((result) => result instanceof Error);

    console.log(`Sent 20 concurrent registrations: ${registered} accepted, ${rejected} rejected (full or duplicate).`);

    if (failed.length) {
        console.error(`${failed.length} request(s) failed to reach the server.`);
        process.exitCode = 1;
    }
    if (results.some((result) => typeof result === 'number' && ![200, 409].includes(result))) {
        console.error('Unexpected HTTP status received; inspect the server output.');
        process.exitCode = 1;
    }
}

runRace().catch((error) => {
    console.error('Race test failed:', error.message);
    process.exitCode = 1;
});
