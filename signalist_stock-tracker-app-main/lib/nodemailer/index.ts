import nodemailer from 'nodemailer';
import { WELCOME_EMAIL_TEMPLATE, NEWS_SUMMARY_EMAIL_TEMPLATE } from "@/lib/nodemailer/templates";

const getTransporter = () => {
    const user = process.env.NODEMAILER_EMAIL;
    const pass = process.env.NODEMAILER_PASSWORD;

    if (!user || !pass) {
        throw new Error('NODEMAILER_EMAIL and NODEMAILER_PASSWORD must be configured to send emails');
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
    });
};

export const sendWelcomeEmail = async ({ email, name, intro }: WelcomeEmailData) => {
    const transporter = getTransporter();
    const sender = process.env.NODEMAILER_EMAIL || 'signalist@jsmastery.pro';
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    const htmlTemplate = WELCOME_EMAIL_TEMPLATE
        .replace('{{name}}', name)
        .replace('{{intro}}', intro)
        .replaceAll('https://stock-market-dev.vercel.app/', baseUrl);

    const mailOptions = {
        from: `"Signalist" <${sender}>`,
        to: email,
        subject: `Welcome to Signalist - your stock market toolkit is ready!`,
        text: 'Thanks for joining Signalist',
        html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
};

export const sendNewsSummaryEmail = async (
    { email, date, newsContent }: { email: string; date: string; newsContent: string }
): Promise<void> => {
    const transporter = getTransporter();
    const sender = process.env.NODEMAILER_EMAIL || 'signalist@jsmastery.pro';

    const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE
        .replace('{{date}}', date)
        .replace('{{newsContent}}', newsContent);

    const mailOptions = {
        from: `"Signalist News" <${sender}>`,
        to: email,
        subject: `📈 Market News Summary Today - ${date}`,
        text: `Today's market news summary from Signalist`,
        html: htmlTemplate,
    };

    await transporter.sendMail(mailOptions);
};
