const paypal = require('paypal-rest-sdk');

paypal.configure({
  mode: 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_SECRET
});

exports.sendPayout = async (userId, amount, email) => {
  // Demo: Simulate DB update (real update in Bubble)
  const db = require('./db.js');
  db.updateUser(userId, { balance: 0 }); // Reset for demo

  const sender_batch_id = Math.random().toString(36).substring(9);

  const payload = {
    sender_batch_header: {
      email_subject: "You got paid!",
      sender_batch_id
    },
    items: [{
      recipient_type: "EMAIL",
      amount: { value: amount.toFixed(2), currency: "USD" },
      receiver: email,
      note: "Thanks for sharing bandwidth!"
    }]
  };

  return new Promise((resolve, reject) => {
    paypal.payout.create(payload, (error, payout) => {
      if (error) reject(error);
      else resolve(payout);
    });
  });
};