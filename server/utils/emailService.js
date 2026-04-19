const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── BOOKING CONFIRMATION ──────────────────────────────────────
exports.sendBookingConfirmation = async ({ to, userName, listing, checkIn, checkOut, guests, total, timeSlot, bookingType }) => {
  const formatDate = d => d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

  const dateInfo = bookingType === 'timeslot'
    ? `<p style="margin:4px 0;color:#555;font-size:15px;">📅 <strong>Date:</strong> ${formatDate(checkIn)}</p>
       <p style="margin:4px 0;color:#555;font-size:15px;">⏰ <strong>Time Slot:</strong> ${timeSlot}</p>`
    : `<p style="margin:4px 0;color:#555;font-size:15px;">📅 <strong>Check-in:</strong> ${formatDate(checkIn)}</p>
       <p style="margin:4px 0;color:#555;font-size:15px;">📅 <strong>Check-out:</strong> ${formatDate(checkOut)}</p>`;

  const html = `
    <div style="font-family:'DM Sans',Arial,sans-serif;max-width:600px;margin:0 auto;background:#F5F0E8;border-radius:20px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#2C2C2C,#4A4A4A);padding:40px 32px;text-align:center;">
        <h1 style="color:#C9A96E;font-size:2rem;margin:0;font-weight:400;letter-spacing:-0.5px;">Odyssey</h1>
        <p style="color:rgba(255,255,255,0.6);margin:6px 0 0;font-size:13px;letter-spacing:2px;text-transform:uppercase;">Travel Redefined</p>
      </div>
      <div style="padding:40px 32px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="width:70px;height:70px;background:#EDF4ED;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;">
            <span style="font-size:2rem;">✅</span>
          </div>
          <h2 style="color:#2C2C2C;font-size:1.6rem;font-weight:400;margin:0 0 8px;">Booking Confirmed!</h2>
          <p style="color:#8B7355;margin:0;font-size:15px;">Hi ${userName}, your booking is all set.</p>
        </div>

        <div style="background:#FFFFFF;border-radius:16px;padding:24px;margin-bottom:20px;border:1px solid #E8DDD0;">
          <h3 style="color:#2C2C2C;font-size:1rem;margin:0 0 16px;font-weight:600;">${listing.title}</h3>
          <p style="margin:4px 0;color:#555;font-size:15px;">📍 <strong>Location:</strong> ${listing.city}, ${listing.country}</p>
          ${dateInfo}
          <p style="margin:4px 0;color:#555;font-size:15px;">👥 <strong>Guests:</strong> ${guests}</p>
        </div>

        <div style="background:#2C2C2C;border-radius:16px;padding:20px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;">
          <span style="color:rgba(255,255,255,0.6);font-size:14px;">Total Paid</span>
          <span style="color:#C9A96E;font-size:1.5rem;font-weight:700;">₹${total?.toLocaleString()}</span>
        </div>

        <div style="background:#FDF6EC;border-radius:12px;padding:16px;margin-bottom:24px;">
          <p style="margin:0;color:#8B7355;font-size:13px;line-height:1.6;">
            🛡️ <strong>Odyssey Guarantee:</strong> Your payment is secure and protected. You can view your booking anytime in <strong>My Trips</strong>.
          </p>
        </div>

        <div style="text-align:center;">
          <a href="${process.env.CLIENT_URL}/trips" style="background:#C9A96E;color:#2C2C2C;text-decoration:none;padding:14px 32px;border-radius:100px;font-weight:700;font-size:14px;display:inline-block;">View My Trips →</a>
        </div>
      </div>
      <div style="background:#2C2C2C;padding:20px 32px;text-align:center;">
        <p style="color:rgba(255,255,255,0.4);font-size:12px;margin:0;">© 2026 Odyssey </p
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Odyssey Travel" <${process.env.EMAIL_USER}>`,
      to,
      subject: `✅ Booking Confirmed — ${listing.title}`,
      html,
    });
    console.log(`✅ Booking confirmation email sent to ${to}`);
  } catch (err) {
    console.error('❌ Email send failed:', err.message);
    // Don't throw — email failure shouldn't break the booking
  }
};

// ── GIFT CARD EMAIL ───────────────────────────────────────────
exports.sendGiftCardEmail = async ({ to, recipientName, senderName, amount, message, occasion, design, giftedListing }) => {
  const listingSection = giftedListing ? `
    <div style="background:#F5F0E8;border-radius:12px;padding:16px;margin-bottom:16px;border:1px solid #E8DDD0;">
      <p style="margin:0 0 6px;font-size:12px;color:#8B7355;text-transform:uppercase;letter-spacing:1px;font-weight:600;">Gifted Experience</p>
      <p style="margin:0;font-size:15px;color:#2C2C2C;font-weight:600;">${giftedListing.title}</p>
      <p style="margin:4px 0 0;font-size:13px;color:#8B7355;">📍 ${giftedListing.city}, ${giftedListing.country}</p>
    </div>
  ` : '';

  const html = `
    <div style="font-family:'DM Sans',Arial,sans-serif;max-width:600px;margin:0 auto;background:#F5F0E8;border-radius:20px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#2C2C2C,#C9A96E);padding:40px 32px;text-align:center;">
        <div style="font-size:3rem;margin-bottom:8px;">🎁</div>
        <h1 style="color:#FFFFFF;font-size:1.8rem;margin:0;font-weight:400;">You've received a gift!</h1>
        <p style="color:rgba(255,255,255,0.7);margin:8px 0 0;font-size:14px;">${occasion} from ${senderName}</p>
      </div>
      <div style="padding:40px 32px;">
        <p style="color:#2C2C2C;font-size:16px;margin:0 0 24px;">Hi <strong>${recipientName}</strong>,</p>

        <div style="background:linear-gradient(135deg,#2C2C2C,#4A4A4A,#C9A96E);border-radius:20px;padding:32px;margin-bottom:24px;text-align:center;">
          <p style="color:rgba(255,255,255,0.6);font-size:11px;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px;">Odyssey Gift Card</p>
          <div style="font-size:3rem;font-weight:800;color:#FFFFFF;line-height:1;">₹${Number(amount).toLocaleString()}</div>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;margin:8px 0 0;">Travel Credit · Valid 12 months</p>
        </div>

        ${listingSection}

        ${message ? `
          <div style="background:#FFFFFF;border-radius:14px;padding:20px;margin-bottom:20px;border-left:4px solid #C9A96E;">
            <p style="margin:0 0 8px;font-size:12px;color:#8B7355;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Personal Message</p>
            <p style="margin:0;color:#2C2C2C;font-size:15px;line-height:1.7;font-style:italic;">"${message}"</p>
            <p style="margin:10px 0 0;color:#8B7355;font-size:13px;">— ${senderName}</p>
          </div>
        ` : ''}

        <div style="background:#2C2C2C;border-radius:14px;padding:20px;margin-bottom:24px;">
          <p style="margin:0 0 8px;color:rgba(255,255,255,0.5);font-size:12px;text-transform:uppercase;letter-spacing:1px;">How to redeem</p>
          <p style="margin:0;color:rgba(255,255,255,0.8);font-size:14px;line-height:1.6;">Visit Odyssey, explore stays and experiences, and use this gift card at checkout. Valid on any listing for 12 months.</p>
        </div>

        <div style="text-align:center;">

        </div>
      </div>
      <div style="background:#2C2C2C;padding:20px 32px;text-align:center;">
        <p style="color:rgba(255,255,255,0.4);font-size:12px;margin:0;">© 2025 Odyssey · <a href="${process.env.CLIENT_URL}" style="color:#C9A96E;">odyssey.travel</a></p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Odyssey Travel" <${process.env.EMAIL_USER}>`,
      to,
      subject: `🎁 ${senderName} sent you a ₹${Number(amount).toLocaleString()} Odyssey Gift Card!`,
      html,
    });
    console.log(`✅ Gift card email sent to ${to}`);
  } catch (err) {
    console.error('❌ Gift card email failed:', err.message);
  }
};
