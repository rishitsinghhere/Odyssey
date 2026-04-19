require('dotenv').config();
const { sendBookingConfirmation } = require('./utils/emailService');

sendBookingConfirmation({
  to:          'rishit.singh@somaiya.edu',
  userName:    'Rishit',
  listing:     { title: 'Test Villa', city: 'Goa', country: 'India' },
  checkIn:     new Date(),
  checkOut:    new Date(),
  guests:      2,
  total:       5000,
  bookingType: 'dates',
}).then(() => {
  console.log('✅ Email sent successfully!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Email failed:', err.message);
  process.exit(1);
});