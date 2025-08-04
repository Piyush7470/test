const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Verify your email - CodeDevh',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">CodeDevh</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Verify your email address</p>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${data.name}!</h2>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
            Thank you for registering with CodeDevh! To complete your registration, 
            please verify your email address by clicking the button below.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.verificationUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;
                      font-weight: bold;">
              Verify Email Address
            </a>
          </div>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 15px;">
            If the button doesn't work, you can copy and paste this link into your browser:
          </p>
          
          <p style="color: #667eea; word-break: break-all; margin-bottom: 25px;">
            ${data.verificationUrl}
          </p>
          
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            This link will expire in 24 hours. If you didn't create an account with CodeDevh, 
            you can safely ignore this email.
          </p>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
          <p style="margin: 0;">© 2024 CodeDevh. All rights reserved.</p>
        </div>
      </div>
    `
  }),
  
  passwordReset: (data) => ({
    subject: 'Reset your password - CodeDevh',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">CodeDevh</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Reset your password</p>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${data.name}!</h2>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
            You requested to reset your password. Click the button below to create a new password.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.resetUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;
                      font-weight: bold;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 15px;">
            If the button doesn't work, you can copy and paste this link into your browser:
          </p>
          
          <p style="color: #667eea; word-break: break-all; margin-bottom: 25px;">
            ${data.resetUrl}
          </p>
          
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            This link will expire in 1 hour. If you didn't request a password reset, 
            you can safely ignore this email.
          </p>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
          <p style="margin: 0;">© 2024 CodeDevh. All rights reserved.</p>
        </div>
      </div>
    `
  }),
  
  courseEnrollment: (data) => ({
    subject: `Welcome to ${data.courseTitle} - CodeDevh`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">CodeDevh</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Course Enrollment Confirmation</p>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333; margin-bottom: 20px;">Congratulations ${data.studentName}!</h2>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
            You have successfully enrolled in <strong>${data.courseTitle}</strong>. 
            We're excited to have you on this learning journey!
          </p>
          
          <div style="background: white; border: 1px solid #ddd; border-radius: 5px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Course Details:</h3>
            <ul style="color: #666; line-height: 1.6;">
              <li><strong>Course:</strong> ${data.courseTitle}</li>
              <li><strong>Instructor:</strong> ${data.instructorName}</li>
              <li><strong>Duration:</strong> ${data.duration}</li>
              <li><strong>Lessons:</strong> ${data.totalLessons}</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.courseUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;
                      font-weight: bold;">
              Start Learning
            </a>
          </div>
          
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            You can access your course anytime from your student dashboard. 
            If you have any questions, feel free to contact our support team.
          </p>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
          <p style="margin: 0;">© 2024 CodeDevh. All rights reserved.</p>
        </div>
      </div>
    `
  }),
  
  courseCompletion: (data) => ({
    subject: `Congratulations! You've completed ${data.courseTitle} - CodeDevh`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">CodeDevh</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Course Completion Certificate</p>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #333; margin-bottom: 20px;">Congratulations ${data.studentName}!</h2>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
            You have successfully completed <strong>${data.courseTitle}</strong>! 
            This is a great achievement and you should be proud of your dedication.
          </p>
          
          <div style="background: white; border: 1px solid #ddd; border-radius: 5px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Completion Details:</h3>
            <ul style="color: #666; line-height: 1.6;">
              <li><strong>Course:</strong> ${data.courseTitle}</li>
              <li><strong>Completion Date:</strong> ${data.completionDate}</li>
              <li><strong>Certificate:</strong> Available for download</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.certificateUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;
                      font-weight: bold;">
              Download Certificate
            </a>
          </div>
          
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            Keep learning and growing! Consider enrolling in another course to continue your journey.
          </p>
        </div>
        
        <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
          <p style="margin: 0;">© 2024 CodeDevh. All rights reserved.</p>
        </div>
      </div>
    `
  })
};

// Send email function
const sendEmail = async ({ to, subject, template, data }) => {
  try {
    const emailTemplate = emailTemplates[template];
    if (!emailTemplate) {
      throw new Error(`Email template '${template}' not found`);
    }

    const { html } = emailTemplate(data);
    const emailSubject = subject || emailTemplate.subject;

    const mailOptions = {
      from: `"CodeDevh" <${process.env.SMTP_USER}>`,
      to,
      subject: emailSubject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

module.exports = sendEmail; 