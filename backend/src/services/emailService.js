
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.BREVO_SMTP_HOST,
    port: Number(process.env.BREVO_SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.BREVO_SMTP_USER,
        pass: process.env.BREVO_SMTP_PASS
    }
});

export const sendVerificationEmail = async (email, token) => {
    await transporter.sendMail({
        from: `"AquaConnect" <${process.env.BREVO_SENDER_EMAIL}>`,
        to: email,
        subject: 'Verify your AquaConnect account',
        text: `Your AquaConnect verification code is ${token}. It expires in 10 minutes.`,
        html: `
            <div style="font-family: Arial, sans-serif;">
                <h2>Welcome to AquaConnect!</h2>
                <p>Use the verification code below to verify your account:</p>
                <h1 style="letter-spacing: 5px;">${token}</h1>
                <p>This code expires in 10 minutes.</p>
            </div>
        `
    });
};
