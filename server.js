const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;
const LINE_TO_ID = process.env.LINE_TO_ID;

app.get('/', (req, res) => {
  res.send('EVLUX Booking Server is running');
});

app.post('/booking', async (req, res) => {
  try {
    if (!LINE_CHANNEL_ACCESS_TOKEN || !LINE_TO_ID) {
      return res.status(500).json({
        success: false,
        error: 'Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_TO_ID environment variable'
      });
    }

    const data = req.body || {};

    const message =
`EVLUX BOOKING REQUEST

SERVICE: ${data.serviceType || '-'}
DATE: ${data.date || '-'}
TIME: ${data.time || '-'}

CUSTOMER: ${data.customerName || '-'}
PHONE: ${data.phone || '-'}
LINE ID: ${data.lineId || '-'}

PICK UP: ${data.pickup || '-'}
DROP OFF: ${data.dropoff || '-'}
PASSENGER: ${data.passenger || '-'}
LUGGAGE: ${data.luggage || '-'}

NOTE:
${data.note || '-'}

Please confirm availability and quotation.`;

    const lineResponse = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`
      },
      body: JSON.stringify({
        to: LINE_TO_ID,
        messages: [
          {
            type: 'text',
            text: message
          }
        ]
      })
    });

    const resultText = await lineResponse.text();

    if (!lineResponse.ok) {
      return res.status(500).json({
        success: false,
        lineStatus: lineResponse.status,
        lineResponse: resultText
      });
    }

    res.json({
      success: true,
      message: 'Booking sent to LINE'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`EVLUX server running on port ${PORT}`);
});
