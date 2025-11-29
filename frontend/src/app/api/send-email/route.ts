// src/app/api/send-email/route.ts
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();

    // Validate input
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Create transporter. If SMTP env vars are missing, create an Ethereal test account
    let transporter;
    const hasSmtpEnv =
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;
    if (!hasSmtpEnv) {
      // create a test account and use Ethereal for development
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
        logger: false,
        debug: false,
      });
      console.warn(
        "SMTP credentials not set. Using Ethereal test account.",
        testAccount.user
      );
    } else {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: process.env.SMTP_PORT === "465",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        // enable logger/debug in development only if needed
        logger: process.env.NODE_ENV !== "production" ? false : false,
        debug: process.env.NODE_ENV !== "production" ? false : false,
      });
    }

    // Verify transporter connection/auth before sending to provide clearer errors for auth failures
    try {
      await transporter.verify();
    } catch (verifyError: any) {
      console.error("SMTP verification failed:", verifyError);
      // Return a safe error message to the client (do not leak credentials)
      return NextResponse.json(
        {
          error: "SMTP verification failed",
          code: verifyError && verifyError.code ? verifyError.code : undefined,
          responseCode:
            verifyError && verifyError.responseCode
              ? verifyError.responseCode
              : undefined,
          message:
            verifyError && verifyError.message
              ? verifyError.message
              : undefined,
        },
        { status: 502 }
      );
    }

    // Determine recipients (primary and optional fallback)
    const primaryRecipient =
      process.env.CONTACT_RECEIVER || "info@archdesignstudio.com";
    const fallbackRecipient =
      process.env.FALLBACK_RECEIVER || process.env.SMTP_USER;

    // Email options
    const mailOptions = {
      from: '"darul arqem" <no-reply@archdesignstudio.com>', // Sender
      to: primaryRecipient,
      replyTo: email, // User's email for replies
      subject: `New Contact Form Submission from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong> ${message}</p>
      `,
    };

    // Try sending to primary recipient, if that fails due to connection issues try fallback
    let info;
    try {
      info = await transporter.sendMail(mailOptions);
    } catch (sendError: any) {
      console.error("Primary sendMail error:", sendError);
      // If the error indicates recipient server connection problems, try fallback (if configured)
      const isConnectionIssue =
        sendError &&
        (sendError.code === "ECONNECTION" ||
          sendError.responseCode === 421 ||
          sendError.responseCode === 450 ||
          sendError.responseCode === 451);
      if (
        isConnectionIssue &&
        fallbackRecipient &&
        fallbackRecipient !== primaryRecipient
      ) {
        try {
          const fallbackOptions = { ...mailOptions, to: fallbackRecipient };
          const fallbackInfo = await transporter.sendMail(fallbackOptions);
          console.warn(
            `Primary delivery to ${primaryRecipient} failed; message sent to fallback ${fallbackRecipient}`
          );
          info = fallbackInfo;
        } catch (fallbackErr) {
          console.error("Fallback sendMail error:", fallbackErr);
          throw fallbackErr; // rethrow to be caught by outer catch
        }
      } else {
        throw sendError; // rethrow to be caught by outer catch
      }
    }
    const responsePayload: any = {
      message: "Email sent successfully",
      messageId: info.messageId,
    };
    // If using Ethereal, provide preview URL to help testing
    if ((nodemailer as any).getTestMessageUrl) {
      const previewUrl = (nodemailer as any).getTestMessageUrl(info);
      if (previewUrl) responsePayload.previewUrl = previewUrl;
    }

    return NextResponse.json(responsePayload, { status: 200 });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { error: "Failed to send email" },
      { status: 500 }
    );
  }
}
