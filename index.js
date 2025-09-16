require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { twiml } = require('twilio');
const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Send SMS endpoint
app.post('/send-sms', async (req, res) => {
    const { to, message } = req.body;

    try {
        const msg = await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: to
        });
        res.status(200).json({ success: true, sid: msg.sid });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Receive SMS endpoint
app.post('/receive-sms', (req, res) => {
    const incomingMsg = req.body.Body;
    const from = req.body.From;

    console.log(`Message from ${from}: ${incomingMsg}`);

    const response = new twiml.MessagingResponse();
    response.message('Thanks for your message! We received: ' + incomingMsg);

    res.set('Content-Type', 'text/xml');
    res.send(response.toString());
});

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
