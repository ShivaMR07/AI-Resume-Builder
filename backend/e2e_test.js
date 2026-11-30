const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { MongoMemoryServer } = require('mongodb-memory-server');

async function runE2ETests() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');

  const database = await MongoMemoryServer.create({ instance: { dbName: 'resume_builder_e2e' } });
  process.env.MONGODB_URI = database.getUri();

  const { app, connectDatabase } = require('./server');
  let server;

  try {
    await connectDatabase();
    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
    const request = async (route, { token, method = 'GET', body } = {}) => {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const response = await fetch(`${baseUrl}${route}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await response.json();
      return { status: response.status, data };
    };

    const signup = await request('/auth/register', {
      method: 'POST',
      body: { username: 'first-user', email: 'first@example.test', password: 'first-password-2026' },
    });
    assert.equal(signup.status, 201, 'A new user can create an account.');
    assert.ok(signup.data.token);
    const firstToken = signup.data.token;
    const firstUserId = signup.data.user.id;

    const unauthorized = await request('/resumes');
    assert.equal(unauthorized.status, 401, 'Resume data requires authentication.');

    const initiallyEmpty = await request('/resumes', { token: firstToken });
    assert.equal(initiallyEmpty.status, 200);
    assert.deepEqual(initiallyEmpty.data.resumes, [], 'A new account starts with no resumes.');

    const logout = await request('/auth/logout', { token: firstToken, method: 'POST' });
    assert.equal(logout.status, 200);
    assert.equal((await request('/auth/me', { token: firstToken })).status, 401, 'Logout revokes the active token.');

    const login = await request('/auth/login', {
      method: 'POST',
      body: { email: 'FIRST@example.test', password: 'first-password-2026' },
    });
    assert.equal(login.status, 200, 'Login is case-insensitive for email.');
    const activeToken = login.data.token;

    const created = await request('/resumes', {
      token: activeToken,
      method: 'POST',
      body: {},
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.resume.userId, undefined, 'Private owner IDs are not exposed by resume responses.');
    assert.equal(created.data.resume.fullName, '', 'New resumes contain no seeded profile data.');
    const firstResumeId = created.data.resume.id;

    const resumeChanges = {
      name: 'My Product Resume',
      fullName: 'Taylor Example',
      title: 'Product Designer',
      email: 'taylor@example.test',
      phone: '555-0100',
      location: 'Toronto',
      website: 'https://example.test',
      summary: 'A professional summary written by the account owner.',
      skills: ['Research', 'Prototyping'],
      experience: [{
        role: 'Designer',
        company: 'Example Studio',
        period: '2022–2025',
        summary: 'Owned product design.',
        bullets: ['Improved onboarding completion by 18%.'],
      }],
      education: [{ school: 'Example University', degree: 'B.A.', period: '2018–2022', details: '' }],
      projects: [{ name: 'Portfolio', description: 'A personal project.', impact: '' }],
      certifications: ['Accessibility Fundamentals'],
      achievements: ['Graduated with honors'],
    };
    const updated = await request(`/resumes/${firstResumeId}`, {
      token: activeToken,
      method: 'PATCH',
      body: resumeChanges,
    });
    assert.equal(updated.status, 200, 'A user can update their resume.');
    assert.equal(updated.data.resume.fullName, resumeChanges.fullName);
    assert.deepEqual(updated.data.resume.skills, resumeChanges.skills);

    const secondResume = await request('/resumes', {
      token: activeToken,
      method: 'POST',
      body: { name: 'Second version' },
    });
    assert.equal(secondResume.status, 201, 'Users can own multiple resumes.');
    const listed = await request('/resumes', { token: activeToken });
    assert.equal(listed.data.resumes.length, 2);

    const secondLogout = await request('/auth/logout', { token: activeToken, method: 'POST' });
    assert.equal(secondLogout.status, 200);
    const secondLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'first@example.test', password: 'first-password-2026' },
    });
    assert.equal(secondLogin.status, 200);
    const restored = await request(`/resumes/${firstResumeId}`, { token: secondLogin.data.token });
    assert.equal(restored.status, 200, 'Resume changes persist after logout and login.');
    assert.equal(restored.data.resume.fullName, resumeChanges.fullName);

    const secondSignup = await request('/auth/register', {
      method: 'POST',
      body: { username: 'second-user', email: 'second@example.test', password: 'second-password-2026' },
    });
    assert.equal(secondSignup.status, 201);
    assert.notEqual(secondSignup.data.user.id, firstUserId);
    assert.deepEqual((await request('/resumes', { token: secondSignup.data.token })).data.resumes, []);
    assert.equal((await request(`/resumes/${firstResumeId}`, { token: secondSignup.data.token })).status, 404);
    assert.equal((await request(`/resumes/${firstResumeId}`, {
      token: secondSignup.data.token,
      method: 'PATCH',
      body: { name: 'Stolen update' },
    })).status, 404);
    assert.equal((await request(`/resumes/${firstResumeId}`, {
      token: secondSignup.data.token,
      method: 'DELETE',
    })).status, 404);

    // Test Profile Update & Fetch
    const currentToken = secondLogin.data.token;
    const profileUpdate = await request('/auth/profile', {
      token: currentToken,
      method: 'PATCH',
      body: { fullName: 'Taylor Example', targetRole: 'Senior Staff Engineer', location: 'San Francisco, CA' },
    });
    assert.equal(profileUpdate.status, 200, 'User can update profile.');
    assert.equal(profileUpdate.data.user.profile.targetRole, 'Senior Staff Engineer');

    // Test Resume Duplicate
    const duplicated = await request(`/resumes/${firstResumeId}/duplicate`, {
      token: currentToken,
      method: 'POST',
    });
    assert.equal(duplicated.status, 201, 'User can duplicate a resume.');
    assert.ok(duplicated.data.resume.name.startsWith('Copy of'));

    // Test Plain Text ATS Export
    const textExport = await fetch(`${baseUrl}/resumes/${firstResumeId}/export-text`, {
      headers: { Authorization: `Bearer ${currentToken}` },
    });
    assert.equal(textExport.status, 200, 'ATS plain text export works.');
    const textBody = await textExport.text();
    assert.ok(textBody.includes('TAYLOR EXAMPLE'), 'Text export contains candidate name.');

    // Test AI Bullet Improvement Endpoint
    const bulletImprove = await request('/ai/improve-bullet', {
      token: currentToken,
      method: 'POST',
      body: { bullet: 'helped with database query speed', role: 'Backend Engineer' },
    });
    assert.equal(bulletImprove.status, 200, 'AI bullet improver responds.');
    assert.ok(bulletImprove.data.improved, 'Returns improved bullet.');

    // Test AI Summary Generation Endpoint
    const summaryGen = await request('/ai/generate-summary', {
      token: currentToken,
      method: 'POST',
      body: {
        resume: { fullName: 'Taylor Example', title: 'Product Designer', skills: ['Figma', 'UI/UX'] },
        targetRole: 'Lead Product Designer',
      },
    });
    assert.equal(summaryGen.status, 200, 'AI summary generator responds.');
    assert.ok(summaryGen.data.summary, 'Returns generated summary.');

    // Test AI Skill Suggestions Endpoint
    const skillSuggest = await request('/ai/suggest-skills', {
      token: currentToken,
      method: 'POST',
      body: {
        currentSkills: ['React'],
        role: 'Full Stack Engineer',
        jobDescription: 'Seeking expert in TypeScript, Node.js, PostgreSQL, Docker, and AWS.',
      },
    });
    assert.equal(skillSuggest.status, 200, 'AI skill suggestions responds.');
    assert.ok(skillSuggest.data.hardSkills.length > 0, 'Returns suggested hard skills.');

    // Test AI Rewrite & Grammar Endpoints + DOCX Export
    const rewriteRes = await request('/ai/rewrite', {
      token: currentToken,
      method: 'POST',
      body: { text: 'Built REST APIs for customer onboarding', tone: 'impactful', targetRole: 'Backend Engineer' },
    });
    assert.equal(rewriteRes.status, 200, 'AI rewrite responds.');
    assert.ok(rewriteRes.data.rewritten, 'Returns rewritten text.');

    const grammarRes = await request('/ai/grammar', {
      token: currentToken,
      method: 'POST',
      body: { resume: { summary: 'i have teh experiance in api design' } },
    });
    assert.equal(grammarRes.status, 200, 'AI grammar check responds.');
    assert.ok(Array.isArray(grammarRes.data.issues) && grammarRes.data.issues.length > 0, 'Detects grammar/spelling issues.');

    const docxExportRes = await fetch(`${baseUrl}/resumes/${firstResumeId}/export-docx`, {
      headers: { Authorization: `Bearer ${currentToken}` },
    });
    assert.equal(docxExportRes.status, 200, 'DOCX export responds 200.');
    const docxArrayBuf = await docxExportRes.arrayBuffer();
    assert.ok(docxArrayBuf.byteLength > 1000, 'DOCX export returns non-empty binary buffer.');

    // Test AI JD Analysis & ATS Scoring Endpoint
    const jdAnalysis = await request('/ai/analyze-jd', {
      token: currentToken,
      method: 'POST',
      body: {
        resume: {
          id: firstResumeId,
          fullName: 'Taylor Example',
          title: 'Product Designer',
          skills: ['Research', 'Prototyping', 'Figma', 'CSS'],
          experience: [{ role: 'Designer', company: 'Example Studio', bullets: ['Improved onboarding completion by 18%.'] }],
        },
        jobDescription: 'We are hiring a Senior Product Designer with experience in Prototyping, Figma, User Research, Design Systems, and Agile product delivery.',
      },
    });
    assert.equal(jdAnalysis.status, 200, 'ATS analyzer computes score.');
    assert.ok(typeof jdAnalysis.data.analysis.overallScore === 'number', 'Overall ATS score is numeric.');
    assert.ok(jdAnalysis.data.analysis.matchedSkills.length > 0, 'Identifies matched skills.');
    assert.ok(jdAnalysis.data.analysis.missingSkills.length > 0, 'Identifies missing skills.');

    // Delete duplicated resume before final cleanup
    await request(`/resumes/${duplicated.data.resume.id}`, {
      token: currentToken,
      method: 'DELETE',
    });

    // Delete first and second resumes
    assert.equal((await request(`/resumes/${firstResumeId}`, {
      token: currentToken,
      method: 'DELETE',
    })).status, 200, 'The owner can delete a resume.');
    assert.equal((await request('/resumes', { token: currentToken })).data.resumes.length, 1);
    assert.equal((await request(`/resumes/${secondResume.data.resume.id}`, {
      token: currentToken,
      method: 'DELETE',
    })).status, 200);
    assert.deepEqual((await request('/resumes', { token: currentToken })).data.resumes, []);

    // ---------------------------------------------------------
    // GOOGLE OAUTH E2E TEST SUITE
    // ---------------------------------------------------------
    // 1. Google Config Discovery
    const googleConfigRes = await request('/auth/google/config');
    assert.equal(googleConfigRes.status, 200, 'Google config endpoint is accessible.');
    assert.ok(typeof googleConfigRes.data.enabled === 'boolean', 'Returns enabled flag.');

    // 2. Google OAuth URL Generator
    const googleUrlRes = await request('/auth/google/url');
    assert.equal(googleUrlRes.status, 200, 'Google OAuth URL generator responds.');
    assert.ok(googleUrlRes.data.url.includes('accounts.google.com/o/oauth2/v2/auth'), 'Contains Google auth URL.');
    assert.ok(googleUrlRes.data.url.includes('redirect_uri='), 'Contains redirect_uri parameter.');

    // 3. Validation: Missing credential
    const missingRes = await request('/auth/google', { method: 'POST', body: {} });
    assert.equal(missingRes.status, 400, 'Rejects empty payload.');
    assert.equal(missingRes.data.error.code, 'MISSING_CREDENTIAL');

    // 4. Validation: Invalid Google ID token
    const invalidTokenRes = await request('/auth/google', {
      method: 'POST',
      body: { credential: 'obviously_fake_google_jwt_token_12345' },
    });
    assert.equal(invalidTokenRes.status, 401, 'Rejects invalid Google ID token.');
    assert.equal(invalidTokenRes.data.error.code, 'INVALID_GOOGLE_TOKEN');

    // 5. Successful Google Sandbox Sign-In
    const googleAuthRes = await request('/auth/google', {
      method: 'POST',
      body: {
        mockUser: {
          googleId: 'g_test_user_9999',
          email: 'google_user@example.test',
          name: 'Google Test User',
          avatar: 'https://example.test/avatar.jpg',
        },
      },
    });
    assert.equal(googleAuthRes.status, 200, 'Google Sign-In creates or authenticates user.');
    assert.ok(googleAuthRes.data.token, 'Returns session JWT token.');
    assert.equal(googleAuthRes.data.user.email, 'google_user@example.test');
    assert.equal(googleAuthRes.data.user.authProvider, 'google');
    assert.equal(googleAuthRes.data.user.googleId, 'g_test_user_9999');
    const googleToken = googleAuthRes.data.token;

    // 6. Google user session verification
    const googleMe = await request('/auth/me', { token: googleToken });
    assert.equal(googleMe.status, 200, 'Google session is authenticated.');
    assert.equal(googleMe.data.user.email, 'google_user@example.test');

    // 7. Password login rejected for Google-only account
    const pwAttempt = await request('/auth/login', {
      method: 'POST',
      body: { email: 'google_user@example.test', password: 'randomPassword123' },
    });
    assert.equal(pwAttempt.status, 400, 'Password login rejected for Google-only account.');
    assert.equal(pwAttempt.data.error.code, 'GOOGLE_AUTH_REQUIRED');

    // 8. Account linking: user registered locally signs in via Google with same email
    const localUserSignup = await request('/auth/register', {
      method: 'POST',
      body: { username: 'link-tester', email: 'link_tester@example.test', password: 'password12345' },
    });
    assert.equal(localUserSignup.status, 201);
    const linkRes = await request('/auth/google', {
      method: 'POST',
      body: {
        mockUser: {
          googleId: 'g_link_9999',
          email: 'link_tester@example.test',
          name: 'Linked Google User',
          avatar: 'https://example.test/avatar2.jpg',
        },
      },
    });
    assert.equal(linkRes.status, 200, 'Google sign-in links to existing local account.');
    assert.equal(linkRes.data.user.email, 'link_tester@example.test');
    assert.equal(linkRes.data.user.googleId, 'g_link_9999');
    const testToken = linkRes.data.token;

    // 9. Verify all professional templates can be saved and updated
    const { templates } = require('./config/constants');
    assert.ok(templates.length >= 20, `Should have at least 20 professional templates in constants (found ${templates.length}).`);
    for (const tmpl of templates) {
      const tmplResume = await request('/resumes', {
        token: testToken,
        method: 'POST',
        body: { name: `Test ${tmpl.name}`, templateId: tmpl.id },
      });
      assert.equal(tmplResume.status, 201, `Template ${tmpl.id} is accepted by MongoDB schema.`);
      assert.equal(tmplResume.data.resume.templateId, tmpl.id);
    }

    // 10. Test Resume Upload & Parsing Endpoint
    const noFileUpload = await fetch(`${baseUrl}/resumes/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${testToken}` },
    });
    assert.equal(noFileUpload.status, 400, 'Uploading without file returns 400.');

    // Upload with valid text / document buffer
    const boundary = '----WebKitFormBoundaryTest123456';
    const sampleResumeContent = `
John Doe
Senior Software Engineer
john.doe@example.com | +1 (555) 987-6543 | San Francisco, CA

PROFESSIONAL SUMMARY
Experienced Full Stack Engineer with 7+ years building enterprise web apps and cloud APIs.

TECHNICAL SKILLS
JavaScript, React, Node.js, Express, MongoDB, Docker, AWS, GraphQL

WORK EXPERIENCE
Lead Engineer at Acme Corp | 2021 - Present
• Designed and shipped scalable microservices handling 10k req/sec.
• Led team of 6 engineers and improved test coverage to 92%.

EDUCATION
University of California | B.S. in Computer Science | 2017
`;

    const multipartBody =
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="file"; filename="sample_resume.txt"\r\n` +
      `Content-Type: text/plain\r\n\r\n` +
      sampleResumeContent +
      `\r\n--${boundary}--\r\n`;

    const uploadResponse = await fetch(`${baseUrl}/resumes/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${testToken}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
      },
      body: multipartBody,
    });

    const uploadData = await uploadResponse.json();
    assert.equal(uploadResponse.status, 201, 'Uploading and parsing document succeeds.');
    assert.ok(uploadData.resume, 'Returns created resume.');
    assert.equal(uploadData.resume.fullName, 'John Doe');
    assert.equal(uploadData.resume.email, 'john.doe@example.com');
    assert.ok(uploadData.resume.skills.includes('React'));
    assert.ok(uploadData.resume.skills.includes('Node.js'));
    assert.equal(uploadData.resume.experience.length, 1);
    assert.equal(uploadData.resume.experience[0].company, 'Acme Corp');

    // 10b. Test PDF Upload & Parser
    const pdfRaw = '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n5 0 obj\n<< /Length 120 >>\nstream\nBT\n/F1 12 Tf\n72 712 Td\n(Sarah Jenkins) Tj\n0 -20 Td\n(Senior DevOps Engineer) Tj\n0 -20 Td\n(sarah.jenkins@example.com) Tj\nET\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000240 00000 n \n0000000319 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n490\n%%EOF';

    const pdfBoundary = '----WebKitFormBoundaryPdfTest987654';
    const pdfMultipartBody = Buffer.concat([
      Buffer.from(`--${pdfBoundary}\r\nContent-Disposition: form-data; name="resume"; filename="resume.pdf"\r\nContent-Type: application/pdf\r\n\r\n`),
      Buffer.from(pdfRaw),
      Buffer.from(`\r\n--${pdfBoundary}--\r\n`),
    ]);

    const pdfUploadResponse = await fetch(`${baseUrl}/resumes/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${testToken}`,
        'Content-Type': `multipart/form-data; boundary=${pdfBoundary}`,
      },
      body: pdfMultipartBody,
    });

    const pdfUploadData = await pdfUploadResponse.json();
    assert.equal(pdfUploadResponse.status, 201, 'Uploading and parsing PDF document succeeds.');
    assert.ok(pdfUploadData.resume, 'Returns created PDF resume.');
    assert.equal(pdfUploadData.resume.fullName, 'Sarah Jenkins');
    assert.equal(pdfUploadData.resume.email, 'sarah.jenkins@example.com');

    console.log('End-to-end checks passed: signup, login, Google OAuth, profile, all 20 templates validation, document upload & parser (TXT and PDF), resume CRUD, duplicate, ATS export, AI endpoints, and account isolation.');
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    const mongoose = require('mongoose');
    await mongoose.disconnect();
    await database.stop();
  }
}

if (require.main === module) {
  runE2ETests().catch((error) => {
    console.error('End-to-end test failed:', error);
    process.exitCode = 1;
  });
}

module.exports = { runE2ETests };
