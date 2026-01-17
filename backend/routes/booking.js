const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const nodemailer = require('nodemailer');

// ✅ 1. SETUP GMAIL TRANSPORTER (Using .env variables)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, // Your Gmail from .env
    pass: process.env.GMAIL_PASS  // Your 16-digit App Password from .env
  }
});

// ✅ 2. GET ALL BOOKINGS (For Dashboard)
router.get('/all', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

// ✅ 3. CONFIRM BOOKING & SEND EMAILS
router.post('/confirm', async (req, res) => {
  const { travelerInfo, bookingSummary, type } = req.body;

  try {
    // A. Save to MongoDB
    const newBooking = new Booking(req.body);
    const savedBooking = await newBooking.save();

    // B. Prepare the Email Content (Branded for Trip Go)
    const emailHtml = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; border: 1px solid #e2e8f0; padding: 25px; border-radius: 12px; color: #1e293b;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #3b82f6; margin: 0; font-size: 28px;">Trip Go</h1>
          <p style="color: #64748b; font-size: 14px;">Your Adventure Starts Here</p>
        </div>
        
        <h2 style="color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Booking Confirmed! 🎉</h2>
        
        <p>Hi <b>${travelerInfo.firstName}</b>,</p>
        <p>Pack your bags! Your reservation for <strong>${bookingSummary.title}</strong> is officially confirmed.</p>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 10px; border: 1px solid #f1f5f9; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Trip:</strong> ${bookingSummary.title}</p>
          <p style="margin: 5px 0;"><strong>Type:</strong> ${type || 'Reservation'}</p>
          <p style="margin: 5px 0;"><strong>Total Paid:</strong> $${bookingSummary.totalAmount}</p>
          <p style="margin: 5px 0; color: #64748b; font-size: 12px;"><strong>Booking ID:</strong> ${savedBooking._id}</p>
        </div>
        
        <p style="font-size: 14px; line-height: 1.5;">If you have any questions about your trip, just reply to this email. We're here to help!</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
        
        <p style="text-align: center; font-size: 12px; color: #94a3b8;">
          &copy; 2026 Trip Go Travel Group. All rights reserved.<br>
          This is an automated confirmation for your records.
        </p>
      </div>
    `;

    // C. SEND TO BOTH VECTORS (Customer + Admin)
    const mailOptions = {
      from: `"Trip Go" <${process.env.GMAIL_USER}>`, // Displays "Trip Go" as the sender
      to: [travelerInfo.email, process.env.GMAIL_USER], // Vector 1: Customer, Vector 2: You
      subject: `Booking Confirmation: ${bookingSummary.title} | Trip Go`,
      html: emailHtml
    };

    // D. Execute Send
    await transporter.sendMail(mailOptions);

    res.status(201).json({ 
      success: true,
      message: "Booking saved & Trip Go receipts sent!", 
      bookingId: savedBooking._id 
    });

  } catch (err) {
    console.error("Booking/Email Error:", err);
    // Even if the email fails, we return a 500 so the frontend knows there was a glitch
    res.status(500).json({ error: "Booking saved, but email failed. Check App Password." });
  }
});

// ✅ 4. DELETE BOOKING (To clean up incorrect data)
router.delete('/:id', async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Booking removed successfully" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

module.exports = router;