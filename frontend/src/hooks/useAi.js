import { useState } from 'react';
import { apiRequest } from '../services/api';
import { SAMPLE_JOB_DESCRIPTIONS } from '../constants/sampleJobs';

export function useAi(token, draft, setDraft, notify, setGlobalError) {
  const [aiLoading, setAiLoading] = useState('');
  const [aiModal, setAiModal] = useState({ open: false, type: '', data: null });
  const [jdText, setJdText] = useState(SAMPLE_JOB_DESCRIPTIONS.fullstack);
  const [atsAnalysis, setAtsAnalysis] = useState(null);

  // Improve bullet point with Google XYZ formula
  const handleAiImproveBullet = async (expIndex, bulletIndex, currentBullet, role, company) => {
    if (!currentBullet || currentBullet.trim().length < 5) {
      notify('Please enter a longer draft bullet point to optimize.');
      return;
    }
    setAiLoading(`bullet-${expIndex}-${bulletIndex}`);
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/improve-bullet', {
        method: 'POST',
        body: JSON.stringify({
          bullet: currentBullet,
          role: role || draft.title || '',
          company: company || '',
          targetRole: draft.targetRole || '',
        }),
      }, token);

      setAiModal({
        open: true,
        type: 'bullet',
        data: {
          expIndex,
          bulletIndex,
          original: currentBullet,
          improved: result.improvedBullet,
          explanation: result.explanation,
          method: result.method,
          notice: result.notice,
        },
      });
    } catch (err) {
      setGlobalError(`AI Bullet Optimizer failed: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  const applyImprovedBullet = () => {
    if (!aiModal.data || !draft) return;
    const { expIndex, bulletIndex, improved } = aiModal.data;
    const currentExp = draft.experience[expIndex];
    const newBullets = [...(currentExp.bullets || [])];
    newBullets[bulletIndex] = improved;

    const newExps = [...(draft.experience || [])];
    newExps[expIndex] = { ...newExps[expIndex], bullets: newBullets };
    setDraft((curr) => ({ ...curr, experience: newExps }));
    setAiModal({ open: false, type: '', data: null });
    notify('Optimized bullet point applied.');
  };

  // Generate executive summary
  const handleAiGenerateSummary = async () => {
    if (!draft) return;
    setAiLoading('summary');
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/generate-summary', {
        method: 'POST',
        body: JSON.stringify({
          resume: draft,
          targetRole: draft.targetRole || draft.title || '',
          targetCompany: draft.targetCompany || '',
        }),
      }, token);

      setAiModal({
        open: true,
        type: 'summary',
        data: {
          summary: result.summary,
          headline: result.headline,
          method: result.method,
          notice: result.notice,
        },
      });
    } catch (err) {
      setGlobalError(`AI Summary Generation failed: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  const applyGeneratedSummary = () => {
    if (!aiModal.data) return;
    setDraft((curr) => ({ ...curr, summary: aiModal.data.summary }));
    setAiModal({ open: false, type: '', data: null });
    notify('Executive summary applied to resume.');
  };

  // Suggest complementary skills
  const handleAiSuggestSkills = async () => {
    if (!draft) return;
    setAiLoading('skills');
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/suggest-skills', {
        method: 'POST',
        body: JSON.stringify({
          currentSkills: draft.skills || [],
          role: draft.targetRole || draft.title || '',
          jobDescription: draft.jobDescription || jdText || '',
        }),
      }, token);

      setAiModal({
        open: true,
        type: 'skills',
        data: {
          hardSkills: result.hardSkills || [],
          softSkills: result.softSkills || [],
          method: result.method,
        },
      });
    } catch (err) {
      setGlobalError(`Skill suggestions failed: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  // Run ATS job description analysis
  const runAtsAnalysis = async (resumeToScan = draft) => {
    if (!resumeToScan) {
      notify('Please select or create a resume first.');
      return;
    }
    if (!jdText || jdText.trim().length < 20) {
      notify('Please paste a job description with at least 20 characters.');
      return;
    }

    setAiLoading('ats-scan');
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/analyze-jd', {
        method: 'POST',
        body: JSON.stringify({
          resume: resumeToScan,
          jobDescription: jdText,
          targetRole: resumeToScan.targetRole || resumeToScan.title || '',
        }),
      }, token);

      setAtsAnalysis(result.analysis);
      if (draft && draft.id === resumeToScan.id) {
        setDraft((curr) => ({
          ...curr,
          atsScore: result.analysis,
          jobDescription: jdText,
        }));
      }
      notify(`ATS Analysis Complete: ${result.analysis.overallScore}% (${result.analysis.rating})`);
    } catch (err) {
      setGlobalError(`ATS Scanner error: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  // AI Content Rewriting with Tone Control
  const handleAiRewrite = async (text, tone = 'impactful', targetField = 'summary', meta = {}) => {
    if (!text || text.trim().length < 5) {
      notify('Please enter text to rewrite.');
      return;
    }
    setAiLoading('rewrite');
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/rewrite', {
        method: 'POST',
        body: JSON.stringify({
          text,
          tone,
          targetRole: draft?.targetRole || draft?.title || '',
        }),
      }, token);

      setAiModal({
        open: true,
        type: 'rewrite',
        data: {
          original: text,
          rewritten: result.rewritten,
          tone: result.tone || tone,
          explanation: result.explanation,
          method: result.method,
          targetField,
          meta,
        },
      });
    } catch (err) {
      setGlobalError(`AI Rewrite failed: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  const applyRewrittenText = () => {
    if (!aiModal.data || !draft) return;
    const { rewritten, targetField, meta } = aiModal.data;

    if (targetField === 'summary') {
      setDraft((curr) => ({ ...curr, summary: rewritten }));
    } else if (targetField === 'bullet' && meta.expIndex !== undefined && meta.bulletIndex !== undefined) {
      const currentExp = draft.experience[meta.expIndex];
      const newBullets = [...(currentExp.bullets || [])];
      newBullets[meta.bulletIndex] = rewritten;
      const newExps = [...(draft.experience || [])];
      newExps[meta.expIndex] = { ...newExps[meta.expIndex], bullets: newBullets };
      setDraft((curr) => ({ ...curr, experience: newExps }));
    }

    setAiModal({ open: false, type: '', data: null });
    notify('Rewritten content applied to resume.');
  };

  // Grammar & Spelling Check
  const handleAiGrammarCheck = async (targetText = '') => {
    if (!draft) return;
    setAiLoading('grammar');
    setGlobalError('');
    try {
      const result = await apiRequest('/ai/grammar', {
        method: 'POST',
        body: JSON.stringify({
          resume: draft,
          text: targetText,
        }),
      }, token);

      setAiModal({
        open: true,
        type: 'grammar',
        data: {
          issues: result.issues || [],
          method: result.method,
          notice: result.notice,
        },
      });
    } catch (err) {
      setGlobalError(`Grammar check failed: ${err.message}`);
    } finally {
      setAiLoading('');
    }
  };

  const applyGrammarFixes = (selectedIssues = []) => {
    if (!draft || selectedIssues.length === 0) {
      setAiModal({ open: false, type: '', data: null });
      return;
    }

    setDraft((curr) => {
      if (!curr) return curr;
      let next = { ...curr };
      let experience = [...(curr.experience || [])];
      let projects = [...(curr.projects || [])];

      selectedIssues.forEach((issue) => {
        if (issue.field === 'summary') {
          next.summary = issue.corrected;
          return;
        }
        const expMatch = issue.field?.match(/^experience\[(\d+)\]\.bullets\[(\d+)\]$/);
        if (expMatch) {
          const eIdx = parseInt(expMatch[1], 10);
          const bIdx = parseInt(expMatch[2], 10);
          if (experience[eIdx]) {
            const bullets = [...(experience[eIdx].bullets || [])];
            bullets[bIdx] = issue.corrected;
            experience[eIdx] = { ...experience[eIdx], bullets };
          }
          return;
        }
        const projMatch = issue.field?.match(/^projects\[(\d+)\]\.description$/);
        if (projMatch) {
          const pIdx = parseInt(projMatch[1], 10);
          if (projects[pIdx]) {
            projects[pIdx] = { ...projects[pIdx], description: issue.corrected };
          }
        }
      });

      return { ...next, experience, projects };
    });

    setAiModal({ open: false, type: '', data: null });
    notify(`Applied ${selectedIssues.length} grammar fix${selectedIssues.length === 1 ? '' : 'es'}.`);
  };

  return {
    aiLoading,
    aiModal,
    setAiModal,
    jdText,
    setJdText,
    atsAnalysis,
    setAtsAnalysis,
    handleAiImproveBullet,
    applyImprovedBullet,
    handleAiGenerateSummary,
    applyGeneratedSummary,
    handleAiSuggestSkills,
    handleAiRewrite,
    applyRewrittenText,
    handleAiGrammarCheck,
    applyGrammarFixes,
    runAtsAnalysis,
  };
}
