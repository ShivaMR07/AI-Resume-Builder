const mongoose = require('mongoose');
const { templates } = require('../config/constants');

const experienceSchema = new mongoose.Schema({
  role: { type: String, default: '' },
  company: { type: String, default: '' },
  period: { type: String, default: '' },
  summary: { type: String, default: '' },
  bullets: { type: [String], default: [] },
}, { _id: false });

const educationSchema = new mongoose.Schema({
  school: { type: String, default: '' },
  degree: { type: String, default: '' },
  period: { type: String, default: '' },
  details: { type: String, default: '' },
}, { _id: false });

const projectSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  description: { type: String, default: '' },
  impact: { type: String, default: '' },
}, { _id: false });

const customItemSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  period: { type: String, default: '' },
  description: { type: String, default: '' },
  bullets: { type: [String], default: [] },
}, { _id: false });

const customSectionSchema = new mongoose.Schema({
  id: { type: String, default: '' },
  title: { type: String, default: 'Custom Section' },
  items: { type: [customItemSchema], default: [] },
}, { _id: false });

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, default: 'Untitled resume' },
  fullName: { type: String, trim: true, default: '' },
  title: { type: String, trim: true, default: '' },
  email: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  location: { type: String, trim: true, default: '' },
  website: { type: String, trim: true, default: '' },
  templateId: { type: String, enum: templates.map(({ id }) => id), default: 'modern' },
  summary: { type: String, default: '' },
  skills: { type: [String], default: [] },
  experience: { type: [experienceSchema], default: [] },
  education: { type: [educationSchema], default: [] },
  projects: { type: [projectSchema], default: [] },
  certifications: { type: [String], default: [] },
  achievements: { type: [String], default: [] },
  customSections: { type: [customSectionSchema], default: [] },

  // Target role & job description tracking
  targetRole: { type: String, default: '' },
  targetCompany: { type: String, default: '' },
  jobDescription: { type: String, default: '' },

  // Visual layout & formatting customizations
  formatting: {
    accentColor: { type: String, default: '#6366f1' },
    fontFamily: { type: String, default: 'Inter' },
    spacing: { type: String, default: 'normal' },
    fontSize: { type: mongoose.Schema.Types.Mixed, default: 'medium' },
    margins: { type: mongoose.Schema.Types.Mixed, default: 'normal' },
    lineHeight: { type: mongoose.Schema.Types.Mixed, default: 'normal' },
    sectionSpacing: { type: mongoose.Schema.Types.Mixed, default: 'normal' },
    sectionOrder: {
      type: [String],
      default: [
        'summary',
        'experience',
        'projects',
        'education',
        'skills',
        'certifications',
        'achievements',
      ],
    },
    sectionTitles: {
      type: Map,
      of: String,
      default: {},
    },
    visibleSections: {
      type: Map,
      of: Boolean,
      default: {
        summary: true,
        experience: true,
        projects: true,
        education: true,
        skills: true,
        certifications: true,
        achievements: true,
      },
    },
  },

  // ATS Analysis Cache
  atsScore: {
    overallScore: { type: Number, default: 0 },
    rating: { type: String, default: '' },
    breakdown: {
      keywordScore: { type: Number, default: 0 },
      skillScore: { type: Number, default: 0 },
      experienceScore: { type: Number, default: 0 },
      formatScore: { type: Number, default: 0 },
      metricScore: { type: Number, default: 0 },
    },
    matchedKeywords: { type: [String], default: [] },
    missingKeywords: { type: [String], default: [] },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    recommendations: { type: [mongoose.Schema.Types.Mixed], default: [] },
    lastAnalyzedAt: { type: Date },
  },
}, { timestamps: true });

resumeSchema.set('toJSON', {
  transform(_doc, record) {
    record.id = record._id.toString();
    delete record._id;
    delete record.__v;
    delete record.userId;
    return record;
  },
});

const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);

module.exports = Resume;
