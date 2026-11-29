const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
} = require('docx');

/**
 * Creates a clean Microsoft Word .docx document from resume data
 */
async function generateDocxBuffer(resume) {
  const formatting = resume.formatting || {};
  const accentColor = (formatting.accentColor || '#1e3a8a').replace('#', '');
  const defaultOrder = [
    'summary',
    'experience',
    'projects',
    'education',
    'skills',
    'certifications',
    'achievements',
  ];

  let sectionOrder = formatting.sectionOrder;
  if (!Array.isArray(sectionOrder) || sectionOrder.length === 0) {
    sectionOrder = defaultOrder;
  }

  const visible = formatting.visibleSections || {};
  const isVisible = (secKey) => {
    if (visible instanceof Map) {
      return visible.get(secKey) !== false;
    }
    if (typeof visible === 'object' && visible !== null) {
      return visible[secKey] !== false;
    }
    return true;
  };

  const sectionTitles = formatting.sectionTitles || {};
  const getSectionTitle = (secKey, fallback) => {
    if (sectionTitles instanceof Map && sectionTitles.get(secKey)) {
      return sectionTitles.get(secKey);
    }
    if (typeof sectionTitles === 'object' && sectionTitles !== null && sectionTitles[secKey]) {
      return sectionTitles[secKey];
    }
    return fallback;
  };

  const children = [];

  // 1. Header: Name
  if (resume.fullName) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [
          new TextRun({
            text: resume.fullName.toUpperCase(),
            bold: true,
            size: 32, // 16pt
            color: accentColor,
            font: 'Arial',
          }),
        ],
      })
    );
  }

  // 2. Header: Title
  if (resume.title) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 80 },
        children: [
          new TextRun({
            text: resume.title,
            size: 24, // 12pt
            color: '4b5563',
            font: 'Arial',
          }),
        ],
      })
    );
  }

  // 3. Header: Contact Details
  const contactParts = [
    resume.email,
    resume.phone,
    resume.location,
    resume.website,
  ].filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 180 },
        children: [
          new TextRun({
            text: contactParts.join('  •  '),
            size: 19, // 9.5pt
            color: '6b7280',
            font: 'Arial',
          }),
        ],
      })
    );
  }

  // Helper: Section Heading
  const addSectionHeader = (title) => {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        border: {
          bottom: {
            color: accentColor,
            space: 4,
            style: BorderStyle.SINGLE,
            size: 8,
          },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            size: 22, // 11pt
            color: accentColor,
            font: 'Arial',
          }),
        ],
      })
    );
  };

  // Section Generators
  const sectionHandlers = {
    summary: () => {
      if (!isVisible('summary') || !resume.summary) return;
      addSectionHeader(getSectionTitle('summary', 'Professional Summary'));
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 120 },
          children: [
            new TextRun({
              text: resume.summary,
              size: 20, // 10pt
              font: 'Arial',
              color: '1f2937',
            }),
          ],
        })
      );
    },

    experience: () => {
      if (!isVisible('experience') || !resume.experience?.length) return;
      addSectionHeader(getSectionTitle('experience', 'Work Experience'));

      resume.experience.forEach((job) => {
        // Job Header: Role & Period
        children.push(
          new Paragraph({
            spacing: { before: 100, after: 20 },
            children: [
              new TextRun({
                text: job.role || 'Role',
                bold: true,
                size: 21,
                font: 'Arial',
                color: '111827',
              }),
              new TextRun({
                text: job.company ? `  —  ${job.company}` : '',
                bold: false,
                size: 20,
                font: 'Arial',
                color: '374151',
              }),
              new TextRun({
                text: job.period ? `  (${job.period})` : '',
                italics: true,
                size: 18,
                font: 'Arial',
                color: '6b7280',
              }),
            ],
          })
        );

        if (job.summary) {
          children.push(
            new Paragraph({
              spacing: { before: 20, after: 40 },
              children: [
                new TextRun({
                  text: job.summary,
                  size: 19,
                  font: 'Arial',
                  color: '374151',
                }),
              ],
            })
          );
        }

        if (Array.isArray(job.bullets) && job.bullets.length > 0) {
          job.bullets.forEach((bullet) => {
            if (!bullet || !bullet.trim()) return;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 20, after: 30 },
                children: [
                  new TextRun({
                    text: bullet.trim(),
                    size: 19,
                    font: 'Arial',
                    color: '1f2937',
                  }),
                ],
              })
            );
          });
        }
      });
    },

    projects: () => {
      if (!isVisible('projects') || !resume.projects?.length) return;
      addSectionHeader(getSectionTitle('projects', 'Key Projects'));

      resume.projects.forEach((proj) => {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({
                text: proj.name || 'Project',
                bold: true,
                size: 20,
                font: 'Arial',
                color: '111827',
              }),
              new TextRun({
                text: proj.impact ? `  [${proj.impact}]` : '',
                italics: true,
                size: 18,
                font: 'Arial',
                color: accentColor,
              }),
            ],
          })
        );

        if (proj.description) {
          children.push(
            new Paragraph({
              spacing: { before: 20, after: 60 },
              children: [
                new TextRun({
                  text: proj.description,
                  size: 19,
                  font: 'Arial',
                  color: '374151',
                }),
              ],
            })
          );
        }
      });
    },

    education: () => {
      if (!isVisible('education') || !resume.education?.length) return;
      addSectionHeader(getSectionTitle('education', 'Education'));

      resume.education.forEach((edu) => {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({
                text: edu.degree || 'Degree',
                bold: true,
                size: 20,
                font: 'Arial',
                color: '111827',
              }),
              new TextRun({
                text: edu.school ? `  —  ${edu.school}` : '',
                size: 20,
                font: 'Arial',
                color: '374151',
              }),
              new TextRun({
                text: edu.period ? `  (${edu.period})` : '',
                italics: true,
                size: 18,
                font: 'Arial',
                color: '6b7280',
              }),
            ],
          })
        );

        if (edu.details) {
          children.push(
            new Paragraph({
              spacing: { before: 20, after: 40 },
              children: [
                new TextRun({
                  text: edu.details,
                  size: 19,
                  font: 'Arial',
                  color: '4b5563',
                }),
              ],
            })
          );
        }
      });
    },

    skills: () => {
      if (!isVisible('skills') || !resume.skills?.length) return;
      addSectionHeader(getSectionTitle('skills', 'Core Competencies & Skills'));

      children.push(
        new Paragraph({
          spacing: { before: 40, after: 100 },
          children: [
            new TextRun({
              text: resume.skills.join('  •  '),
              size: 20,
              font: 'Arial',
              color: '1f2937',
            }),
          ],
        })
      );
    },

    certifications: () => {
      if (!isVisible('certifications') || !resume.certifications?.length) return;
      addSectionHeader(getSectionTitle('certifications', 'Certifications & Credentials'));

      resume.certifications.forEach((cert) => {
        const text = typeof cert === 'string' ? cert : cert.name || '';
        if (!text) return;
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { before: 20, after: 30 },
            children: [
              new TextRun({
                text,
                size: 19,
                font: 'Arial',
                color: '1f2937',
              }),
            ],
          })
        );
      });
    },

    achievements: () => {
      if (!isVisible('achievements') || !resume.achievements?.length) return;
      addSectionHeader(getSectionTitle('achievements', 'Honors & Achievements'));

      resume.achievements.forEach((ach) => {
        if (!ach) return;
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { before: 20, after: 30 },
            children: [
              new TextRun({
                text: ach,
                size: 19,
                font: 'Arial',
                color: '1f2937',
              }),
            ],
          })
        );
      });
    },
  };

  // Render ordered sections
  sectionOrder.forEach((secKey) => {
    if (sectionHandlers[secKey]) {
      sectionHandlers[secKey]();
    }
  });

  // Render Custom Sections if any
  if (Array.isArray(resume.customSections) && resume.customSections.length > 0) {
    resume.customSections.forEach((cSec) => {
      if (!cSec.title || !cSec.items?.length) return;
      addSectionHeader(cSec.title);

      cSec.items.forEach((item) => {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({
                text: item.title || '',
                bold: true,
                size: 20,
                font: 'Arial',
                color: '111827',
              }),
              new TextRun({
                text: item.subtitle ? `  —  ${item.subtitle}` : '',
                size: 19,
                font: 'Arial',
                color: '374151',
              }),
              new TextRun({
                text: item.period ? `  (${item.period})` : '',
                italics: true,
                size: 18,
                font: 'Arial',
                color: '6b7280',
              }),
            ],
          })
        );

        if (item.description) {
          children.push(
            new Paragraph({
              spacing: { before: 20, after: 30 },
              children: [
                new TextRun({
                  text: item.description,
                  size: 19,
                  font: 'Arial',
                  color: '374151',
                }),
              ],
            })
          );
        }

        if (Array.isArray(item.bullets) && item.bullets.length > 0) {
          item.bullets.forEach((b) => {
            if (!b) return;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { before: 20, after: 30 },
                children: [
                  new TextRun({
                    text: b,
                    size: 19,
                    font: 'Arial',
                    color: '1f2937',
                  }),
                ],
              })
            );
          });
        }
      });
    });
  }

  // Construct Document with 0.75in margins
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              bottom: 1080,
              left: 1080,
              right: 1080,
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

module.exports = {
  generateDocxBuffer,
};
