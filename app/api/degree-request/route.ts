import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { DegreeRequest } from '@/lib/models';
import nodemailer from 'nodemailer';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const TARGET_EMAIL = process.env.DEGREE_REQUEST_EMAIL || 'ceo@admissionx.info';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: cors });
}

function generateRequestId() {
  return `DEG-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`;
}

function escapeHtml(str: string) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidAadhar(aadhar: string): boolean {
  const cleaned = aadhar.replace(/[\s-]/g, '');
  if (!/^[2-9]\d{11}$/.test(cleaned)) return false;
  if (/^(\d)\1{11}$/.test(cleaned)) return false;
  return true;
}

async function sendNotificationEmail(data: {
  requestId: string;
  name: string;
  email?: string;
  phone?: string;
  address: string;
  admissionYear: string;
  course: string;
  branch: string;
  aadharNumber: string;
  documentType: string;
  institution: string;
}) {
  const smtpUser = process.env.SMTP_EMAIL;
  const smtpPass = process.env.SMTP_PASSWORD;

  if (!smtpUser || !smtpPass) {
    console.warn('[DegreeRequest] SMTP_EMAIL or SMTP_PASSWORD not configured. Email to', TARGET_EMAIL, 'skipped.');
    return { sent: false, reason: 'SMTP credentials not configured' };
  }

  try {
    const transporter = process.env.SMTP_HOST
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === 'true',
          auth: { user: smtpUser, pass: smtpPass },
        })
      : nodemailer.createTransport({
          service: 'gmail',
          auth: { user: smtpUser, pass: smtpPass },
        });

    const formattedAadhar = data.aadharNumber.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');

    await transporter.sendMail({
      from: `"SEG Degree & Marksheet Portal" <${smtpUser}>`,
      to: TARGET_EMAIL,
      replyTo: data.email || undefined,
      subject: `Degree/Marksheet Request [${data.requestId}] - ${data.name} (${data.institution})`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8faff;padding:28px;border-radius:12px;border:1px solid #e2e8f0;">
          <div style="background:#0f2850;padding:22px 24px;border-radius:8px;margin-bottom:22px;">
            <h1 style="color:#ffffff;margin:0;font-size:20px;">New Degree &amp; Marksheet Application</h1>
            <p style="color:#ffbe23;margin:6px 0 0;font-size:13px;">Request ID: ${escapeHtml(data.requestId)} &bull; Source: ${escapeHtml(data.institution)}</p>
          </div>
          <p style="color:#334155;font-size:14px;margin-bottom:16px;">
            A student/alumni has submitted a request for their degree/marksheet. Details for cross-verification and dispatch:
          </p>
          <table style="width:100%;border-collapse:collapse;background:#ffffff;border-radius:8px;overflow:hidden;font-size:14px;">
            <tr style="background:#f1f5f9;">
              <td style="padding:10px 14px;font-weight:700;color:#1e293b;border:1px solid #e2e8f0;width:38%;">Request ID</td>
              <td style="padding:10px 14px;color:#1041c6;font-weight:700;border:1px solid #e2e8f0;">${escapeHtml(data.requestId)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Full Name</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.name)}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Institution / Website</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.institution)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Document Requested</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.documentType)}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Admission Year</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.admissionYear)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Course</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.course)}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Branch / Specialization</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.branch)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Aadhar Card Number</td>
              <td style="padding:10px 14px;color:#0f172a;font-weight:700;letter-spacing:0.5px;border:1px solid #e2e8f0;">${escapeHtml(formattedAadhar)}</td>
            </tr>
            <tr style="background:#f8fafc;">
              <td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Delivery Address</td>
              <td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.address)}</td>
            </tr>
            ${data.phone ? `<tr><td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Phone</td><td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.phone)}</td></tr>` : ''}
            ${data.email ? `<tr style="background:#f8fafc;"><td style="padding:10px 14px;font-weight:600;color:#475569;border:1px solid #e2e8f0;">Email</td><td style="padding:10px 14px;color:#0f172a;border:1px solid #e2e8f0;">${escapeHtml(data.email)}</td></tr>` : ''}
          </table>
          <p style="color:#64748b;font-size:12px;margin-top:18px;">
            Note: The marksheet/degree will be delivered only to the delivery address mentioned above after Aadhar &amp; academic record verification.
          </p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error('[DegreeRequest] Email sending failed:', err);
    return { sent: false, reason: 'SMTP delivery error' };
  }
}

export async function GET() {
  try {
    await connectDB();
    const requests = await DegreeRequest.find().sort({ createdAt: -1 });
    return NextResponse.json(requests, { headers: cors });
  } catch (err) {
    console.error('[DegreeRequest] GET error:', err);
    return NextResponse.json({ error: 'Failed to fetch degree requests' }, { status: 500, headers: cors });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const address = String(body.address || '').trim();
    const admissionYear = String(body.admissionYear || '').trim();
    const course = String(body.course || '').trim();
    const branch = String(body.branch || '').trim();
    const rawAadhar = String(body.aadharNumber || '').replace(/[\s-]/g, '');
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const documentType = String(body.documentType || 'Both Degree & Marksheet').trim();
    const institution = String(body.institution || 'SEGLKO').trim();

    if (!name || !address || !admissionYear || !course || !branch || !rawAadhar) {
      return NextResponse.json(
        { error: 'Please fill all required fields: Name, Delivery Address, Admission Year, Course, Branch, and Aadhar Number.' },
        { status: 400, headers: cors }
      );
    }

    if (!isValidAadhar(rawAadhar)) {
      return NextResponse.json(
        { error: 'Please enter a valid 12-digit Aadhar Card Number (cannot start with 0 or 1).' },
        { status: 400, headers: cors }
      );
    }

    await connectDB();
    const requestId = generateRequestId();

    const doc = await DegreeRequest.create({
      requestId,
      name,
      email,
      phone,
      address,
      admissionYear,
      course,
      branch,
      aadharNumber: rawAadhar,
      documentType,
      institution,
      status: 'Pending',
    });

    const emailResult = await sendNotificationEmail({
      requestId,
      name,
      email,
      phone,
      address,
      admissionYear,
      course,
      branch,
      aadharNumber: rawAadhar,
      documentType,
      institution,
    });

    return NextResponse.json(
      {
        success: true,
        requestId,
        _id: doc._id,
        emailSent: emailResult.sent,
      },
      { status: 201, headers: cors }
    );
  } catch (err) {
    console.error('[DegreeRequest] POST error:', err);
    return NextResponse.json({ error: 'Failed to submit degree & marksheet request' }, { status: 500, headers: cors });
  }
}

export async function PUT(request: Request) {
  try {
    await connectDB();
    const { _id, ...data } = await request.json();
    const updated = await DegreeRequest.findByIdAndUpdate(_id, data, { new: true });
    return NextResponse.json(updated, { headers: cors });
  } catch {
    return NextResponse.json({ error: 'Failed to update degree request' }, { status: 500, headers: cors });
  }
}

export async function DELETE(request: Request) {
  try {
    await connectDB();
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400, headers: cors });
    await DegreeRequest.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { headers: cors });
  } catch {
    return NextResponse.json({ error: 'Failed to delete degree request' }, { status: 500, headers: cors });
  }
}
