import dotenv from "dotenv";
import nodemailer from "nodemailer";


dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail", // Use 'gmail' for Gmail service
  auth: {
    user: "leipotrack@gmail.com", // Email address from the .env file
    pass: "bdiavzfoaeetchmw", // App password or email password
  },
});

// Function to send a verification email
const sendVerificationEmail = async (to, subject, htmlContent) => {
  const mailOptions = {
    from: `"LEiPoTrack" <${process.env.EMAIL}>`, // Sender details
    to, // Recipient email address
    subject, // Email subject
    html: htmlContent, // Email HTML content
  };

  try {
    // Send the email using the transporter
    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent successfully to ${to}`);
  } catch (error) {
    // Handle errors gracefully
    console.error("Error sending email:", error.message);

    // Additional stack trace logging for debugging
    if (process.env.NODE_ENV === "development") {
      console.error("Stack Trace:", error.stack);
    }
  }
};

export default sendVerificationEmail;
