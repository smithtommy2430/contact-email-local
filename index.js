require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

const app = express();
app.use(
  cors({
    origin: ALLOWED_ORIGIN,
    methods: ["POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// create Gmail transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

app.post("/contact", async (req, res) => {
  try {
    const { studentName, parentName, phone, message } = req.body;
    if (!studentName || !parentName || !phone || !message) {
      return res.status(400).json({ success: false, error: "All fields are required" });
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.TO_EMAIL,
      subject: `New Tutoring Inquiry from ${parentName}`,
      text: [
        "New tutoring inquiry received:",
        "",
        `Student Name: ${studentName}`,
        `Parent/Guardian Name: ${parentName}`,
        `Phone Number: ${phone}`,
        "",
        "Message:",
        message,
        "",
        "---",
        "This email was sent from Tommy's Tutoring Website Contact Form",
      ].join("\n"),
    });

    res.json({ success: true, message: "Your message has been sent successfully!" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Local form mailer listening at http://localhost:${PORT}`);
});
