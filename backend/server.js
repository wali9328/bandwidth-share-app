require('dotenv').config();
const express = require('express');
const { sendPayout } = require('./payout.js');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => res.send('Proxy Server Live'));

app.post('/payout', async (req, res) => {
  const { userId, amount, paypalEmail } = req.body;
  try {
    const payout = await sendPayout(userId, amount, paypalEmail);
    res.json({ success: true, batchId: payout.batch_header.payout_batch_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`API running on :${port}`);
  require('./proxy.js');
});