const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const mongoose = require('mongoose');

const demoEmails = ['demo@resume.dev', 'demo2@example.com', 'alex.rivers@gmail.com'];
const demoUsernames = ['demouser', 'demo2', 'alexrivers'];
const demoProfileNames = ['Aisha Patel', 'Alex Rivers'];
const legacyResumeName = 'Aisha Patel — Executive Resume';
const legacyResumeTitle = 'Senior Product Designer & UX Strategist';

async function cleanLegacyDemoData() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Configure the database to clean before running this script.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    const db = mongoose.connection.db;
    const users = db.collection('users');
    const profiles = db.collection('profiles');
    const resumes = db.collection('resumes');
    const applications = db.collection('applications');

    const demoUserFilter = {
      $or: [
        { email: { $in: demoEmails } },
        { username: { $in: demoUsernames } },
      ],
    };
    const demoUserRecords = await users.find(demoUserFilter, { projection: { _id: 1 } }).toArray();
    const demoUserIds = demoUserRecords.map(({ _id }) => _id);
    const profileFilter = {
      $or: [
        { userId: { $in: demoUserIds } },
        { email: { $in: demoEmails } },
        { name: { $in: demoProfileNames } },
      ],
    };
    const resumeFilter = {
      $or: [
        { userId: { $in: demoUserIds } },
        { name: legacyResumeName },
        { title: legacyResumeTitle },
      ],
    };
    const applicationFilter = { userId: { $in: demoUserIds } };

    const counts = {
      users: demoUserRecords.length,
      profiles: await profiles.countDocuments(profileFilter),
      resumes: await resumes.countDocuments(resumeFilter),
      applications: await applications.countDocuments(applicationFilter),
    };
    console.log(`Legacy demo records found: ${JSON.stringify(counts)}`);

    if (!process.argv.includes('--apply')) {
      console.log('Dry run only. Review these exact-match targets, then run with --apply to delete them.');
      return;
    }

    await Promise.all([
      applications.deleteMany(applicationFilter),
      profiles.deleteMany(profileFilter),
      resumes.deleteMany(resumeFilter),
    ]);
    await users.deleteMany(demoUserFilter);
    console.log('Removed the listed legacy demo records. No other user data was modified.');
  } finally {
    await mongoose.disconnect();
  }
}

cleanLegacyDemoData().catch((error) => {
  console.error('Legacy demo cleanup failed:', error.message);
  process.exitCode = 1;
});
