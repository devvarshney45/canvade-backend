const emailjs = require("@emailjs/nodejs");

emailjs.init({
  publicKey: process.env.EMAILJS_PUBLIC_KEY,
  privateKey: process.env.EMAILJS_PRIVATE_KEY,
});

// =====================================================
// OTP EMAIL
// EmailJS template variables:
// {{to_email}}
// {{to_name}}
// {{otp_code}}
// =====================================================

const sendOtpMail = async ({ toEmail, toName, otpCode }) => {
  return emailjs.send(
    process.env.EMAILJS_SERVICE_ID,
    process.env.EMAILJS_TEMPLATE_ID,
    {
      to_email: toEmail,
      to_name: toName || "there",
      otp_code: otpCode,
    }
  );
};

// =====================================================
// CONTACT EMAIL
// EmailJS template variables:
// {{name}}
// {{email}}
// {{time}}
// {{message}}
// =====================================================

const sendContactMail = async ({ name, email, message }) => {
  return emailjs.send(
    process.env.EMAILJS_SERVICE_ID,
    process.env.EMAILJS_CONTACT_TEMPLATE_ID,
    {
      name,
      email,
      time: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      message,
    }
  );
};

module.exports = {
  sendOtpMail,
  sendContactMail,
};