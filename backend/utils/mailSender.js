const nodemailer = require('nodemailer');

const mailSender = async (email, title, body) => {
  try {
    let transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // Use SSL/TLS
      auth: {
        user: process.env.MAIL_USER || process.env.EMAIL_USER || 'test@gmail.com',
        pass: process.env.MAIL_PASS || process.env.EMAIL_PASS || 'password',
      },
    });

    let info = await transporter.sendMail({
      from: `"Your E-commerce Store" <${process.env.MAIL_USER || process.env.EMAIL_USER || 'test@gmail.com'}>`,
      to: email,
      subject: title,
      html: body,
    });

    console.log("Email sent successfully: ", info.response);
    return info;
  } catch (error) {
    console.log("Error sending email: ", error.message);
  }
};

module.exports = mailSender;
