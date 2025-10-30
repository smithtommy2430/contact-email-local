require("dotenv").config();
const express = require("express");
const cors = require("cors");

const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const TO_EMAIL = process.env.TO_EMAIL || "tommy4tutoring@gmail.com";
const FROM_EMAIL = process.env.FROM_EMAIL || "onboarding@resend.dev"; // test sender OK

const app = express();
app.use(cors({ origin: ALLOWED_ORIGIN, methods: ["POST","OPTIONS"], allowedHeaders: ["Content-Type"] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post("/contact", async (req, res) => {
  try {
    const { studentName, parentName, phone, message } = req.body || {};
    if (!studentName || !parentName || !phone || !message) {
      return res.status(400).json({ success: false, error: "All fields are required" });
    }

    const payload = {
      from: FROM_EMAIL,
      to: TO_EMAIL,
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
    };

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      const errText = await r.text();
      return res.status(502).json({ success: false, error: `Mail API error: ${errText}` });
    }

    res.json({ success: true, message: "Your message has been sent successfully!" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: e.message || "Unknown error" });
  }
});

app.listen(PORT, () => {
  console.log(`Contact mailer listening on http://localhost:${PORT}`);
});
