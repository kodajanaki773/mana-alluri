import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  BriefcaseBusiness,
  Calculator,
  CheckCircle2,
  FileText,
  Languages,
  Laptop,
  Lightbulb,
  MessageCircle,
  MessageSquareText,
  Printer,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Language } from "../i18n";
import {
  careerToolsCopy,
  type CareerEducationLevel,
  type CareerGuidanceInterest,
  type CareerToolKey,
} from "../i18n/careerTools";
import { practiceQuestions, type PracticeCategory } from "../data/careerPractice";

interface ResumeDraft {
  name: string;
  email: string;
  phone: string;
  summary: string;
  education: string;
  skills: string;
  experience: string;
}

interface CareerGuidanceProfile {
  educationLevel: CareerEducationLevel;
  interest: CareerGuidanceInterest;
  skillToBuild: string;
}

interface CareerGuidanceDraft {
  educationLevel: CareerEducationLevel | "";
  interest: CareerGuidanceInterest | "";
  skillToBuild: string;
}

interface InterviewPreparationProfile {
  targetRole: string;
  introduction: string;
  example: string;
  questionToAsk: string;
}

const guidanceStorageKey = "mana-alluri.career-guidance-profile.v1";
const interviewPreparationStorageKey = "mana-alluri.interview-preparation.v1";
const resumeStorageKey = "mana-alluri.resume-draft.v1";
const educationLevels = ["secondary", "higherSecondary", "degree", "vocational", "other"] as const;
const guidanceInterests = ["english", "aptitude", "computer", "mock"] as const;
const emptyGuidanceProfile: CareerGuidanceDraft = {
  educationLevel: "",
  interest: "",
  skillToBuild: "",
};
const emptyInterviewPreparationProfile: InterviewPreparationProfile = {
  targetRole: "",
  introduction: "",
  example: "",
  questionToAsk: "",
};

function isOneOf<const Values extends readonly string[]>(value: unknown, values: Values): value is Values[number] {
  return typeof value === "string" && values.some((candidate) => candidate === value);
}

function isCareerGuidanceProfile(value: unknown): value is CareerGuidanceProfile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  return isOneOf(profile.educationLevel, educationLevels)
    && isOneOf(profile.interest, guidanceInterests)
    && typeof profile.skillToBuild === "string"
    && profile.skillToBuild.trim().length > 0
    && profile.skillToBuild.length <= 200;
}

function isInterviewPreparationProfile(value: unknown): value is InterviewPreparationProfile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  return typeof profile.targetRole === "string"
    && profile.targetRole.trim().length > 0
    && profile.targetRole.length <= 100
    && typeof profile.introduction === "string"
    && profile.introduction.trim().length > 0
    && profile.introduction.length <= 1200
    && typeof profile.example === "string"
    && profile.example.trim().length > 0
    && profile.example.length <= 2000
    && typeof profile.questionToAsk === "string"
    && profile.questionToAsk.length <= 400;
}

function isResumeDraft(value: unknown): value is ResumeDraft {
  if (typeof value !== "object" || value === null) return false;
  const draft = value as Record<string, unknown>;
  return typeof draft.name === "string"
    && draft.name.trim().length > 0
    && draft.name.length <= 100
    && typeof draft.email === "string"
    && draft.email.length <= 160
    && typeof draft.phone === "string"
    && draft.phone.length <= 40
    && typeof draft.summary === "string"
    && draft.summary.length <= 1200
    && typeof draft.education === "string"
    && draft.education.length <= 2000
    && typeof draft.skills === "string"
    && draft.skills.length <= 1200
    && typeof draft.experience === "string"
    && draft.experience.length <= 2400;
}

const emptyResume: ResumeDraft = {
  name: "",
  email: "",
  phone: "",
  summary: "",
  education: "",
  skills: "",
  experience: "",
};

const toolOrder: CareerToolKey[] = [
  "resume",
  "interview",
  "english",
  "aptitude",
  "reasoning",
  "computer",
  "mock",
  "guidance",
];

const toolIcons: Record<CareerToolKey, LucideIcon> = {
  resume: FileText,
  interview: MessageCircle,
  english: Languages,
  aptitude: Calculator,
  reasoning: Brain,
  computer: Laptop,
  mock: MessageSquareText,
  guidance: Lightbulb,
};

const practiceCategoryByTool: Partial<Record<CareerToolKey, PracticeCategory>> = {
  english: "english",
  aptitude: "aptitude",
  reasoning: "reasoning",
  computer: "computer",
};

function listLines(value: string): string[] {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export default function CareerToolsPage({ language }: { language: Language }) {
  const t = careerToolsCopy[language];
  const [activeTool, setActiveTool] = useState<CareerToolKey | null>(null);
  const [resume, setResume] = useState<ResumeDraft>(emptyResume);
  const [resumeSaved, setResumeSaved] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [mockPromptIndex, setMockPromptIndex] = useState(0);
  const [mockAnswer, setMockAnswer] = useState("");
  const [selfReviewChecks, setSelfReviewChecks] = useState<number[]>([]);
  const [guidanceProfile, setGuidanceProfile] = useState<CareerGuidanceDraft>(emptyGuidanceProfile);
  const [savedGuidanceProfile, setSavedGuidanceProfile] = useState<CareerGuidanceProfile | null>(null);
  const [guidanceProfileError, setGuidanceProfileError] = useState("");
  const [interviewPreparationProfile, setInterviewPreparationProfile] = useState<InterviewPreparationProfile>(emptyInterviewPreparationProfile);
  const [savedInterviewPreparation, setSavedInterviewPreparation] = useState<InterviewPreparationProfile | null>(null);
  const [interviewPreparationError, setInterviewPreparationError] = useState("");
  const printCleanup = useRef<(() => void) | null>(null);
  const guidancePlanHeadingRef = useRef<HTMLHeadingElement>(null);
  const interviewPlanHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => {
    printCleanup.current?.();
  }, []);

  useEffect(() => {
    try {
      const savedDraft = window.localStorage.getItem(resumeStorageKey);
      if (!savedDraft) return;
      const parsedDraft: unknown = JSON.parse(savedDraft);
      if (!isResumeDraft(parsedDraft)) {
        setResumeError(t.resumeLoadError);
        return;
      }
      setResume(parsedDraft);
      setResumeSaved(true);
    } catch {
      setResumeError(t.resumeLoadError);
    }
  }, []);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(guidanceStorageKey);
      if (!savedProfile) return;
      const parsedProfile: unknown = JSON.parse(savedProfile);
      if (!isCareerGuidanceProfile(parsedProfile)) {
        setGuidanceProfileError(t.guidanceLoadError);
        return;
      }
      setGuidanceProfile(parsedProfile);
      setSavedGuidanceProfile(parsedProfile);
    } catch {
      setGuidanceProfileError(t.guidanceLoadError);
    }
  }, []);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(interviewPreparationStorageKey);
      if (!savedProfile) return;
      const parsedProfile: unknown = JSON.parse(savedProfile);
      if (!isInterviewPreparationProfile(parsedProfile)) {
        setInterviewPreparationError(t.interviewLoadError);
        return;
      }
      setInterviewPreparationProfile(parsedProfile);
      setSavedInterviewPreparation(parsedProfile);
    } catch {
      setInterviewPreparationError(t.interviewLoadError);
    }
  }, []);

  useEffect(() => {
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setChecked(false);
    setMockPromptIndex(0);
    setMockAnswer("");
    setSelfReviewChecks([]);
  }, [activeTool]);

  const practiceCategory = activeTool ? practiceCategoryByTool[activeTool] : undefined;
  const questions = practiceCategory ? practiceQuestions[practiceCategory] : [];
  const question = questions[questionIndex];

  const updateResume = (field: keyof ResumeDraft, value: string) => {
    setResume((current) => ({ ...current, [field]: value }));
    setResumeSaved(false);
    setResumeError("");
  };

  const saveResumeDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const draftToSave = { ...resume, name: resume.name.trim() };
    if (!draftToSave.name) {
      setResumeError(t.resumeRequired);
      return;
    }
    try {
      window.localStorage.setItem(resumeStorageKey, JSON.stringify(draftToSave));
      setResume(draftToSave);
      setResumeSaved(true);
      setResumeError("");
    } catch {
      setResumeError(t.resumeSaveError);
    }
  };

  const clearResumeDraft = () => {
    try {
      window.localStorage.removeItem(resumeStorageKey);
      setResume(emptyResume);
      setResumeSaved(false);
      setResumeError("");
    } catch {
      setResumeError(t.resumeClearError);
    }
  };

  const printResume = () => {
    printCleanup.current?.();
    const cleanup = () => {
      document.body.classList.remove("career-resume-print");
      window.removeEventListener("afterprint", cleanup);
      printCleanup.current = null;
    };
    printCleanup.current = cleanup;
    window.addEventListener("afterprint", cleanup, { once: true });
    document.body.classList.add("career-resume-print");
    window.print();
  };

  const checkAnswer = () => {
    if (selectedAnswer === null) return;
    setChecked(true);
  };

  const nextQuestion = () => {
    setQuestionIndex((current) => (current + 1) % questions.length);
    setSelectedAnswer(null);
    setChecked(false);
  };

  const toggleReview = (index: number) => {
    setSelfReviewChecks((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );
  };

  const saveGuidanceProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const educationLevel = guidanceProfile.educationLevel;
    const interest = guidanceProfile.interest;
    const skillToBuild = guidanceProfile.skillToBuild.trim();
    if (!isOneOf(educationLevel, educationLevels) || !isOneOf(interest, guidanceInterests) || !skillToBuild) {
      setGuidanceProfileError(t.guidanceRequired);
      return;
    }
    const profileToSave: CareerGuidanceProfile = { educationLevel, interest, skillToBuild };
    try {
      window.localStorage.setItem(guidanceStorageKey, JSON.stringify(profileToSave));
      setGuidanceProfile(profileToSave);
      setSavedGuidanceProfile(profileToSave);
      setGuidanceProfileError("");
      window.requestAnimationFrame(() => guidancePlanHeadingRef.current?.focus());
    } catch {
      setGuidanceProfileError(t.guidanceSaveError);
    }
  };

  const clearGuidanceProfile = () => {
    try {
      window.localStorage.removeItem(guidanceStorageKey);
      setGuidanceProfile(emptyGuidanceProfile);
      setSavedGuidanceProfile(null);
      setGuidanceProfileError("");
    } catch {
      setGuidanceProfileError(t.guidanceClearError);
    }
  };

  const saveInterviewPreparation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const profileToSave: InterviewPreparationProfile = {
      targetRole: interviewPreparationProfile.targetRole.trim(),
      introduction: interviewPreparationProfile.introduction.trim(),
      example: interviewPreparationProfile.example.trim(),
      questionToAsk: interviewPreparationProfile.questionToAsk.trim(),
    };
    if (!profileToSave.targetRole || !profileToSave.introduction || !profileToSave.example) {
      setInterviewPreparationError(t.interviewRequired);
      return;
    }
    try {
      window.localStorage.setItem(interviewPreparationStorageKey, JSON.stringify(profileToSave));
      setInterviewPreparationProfile(profileToSave);
      setSavedInterviewPreparation(profileToSave);
      setInterviewPreparationError("");
      window.requestAnimationFrame(() => interviewPlanHeadingRef.current?.focus());
    } catch {
      setInterviewPreparationError(t.interviewSaveError);
    }
  };

  const clearInterviewPreparation = () => {
    try {
      window.localStorage.removeItem(interviewPreparationStorageKey);
      setInterviewPreparationProfile(emptyInterviewPreparationProfile);
      setSavedInterviewPreparation(null);
      setInterviewPreparationError("");
    } catch {
      setInterviewPreparationError(t.interviewClearError);
    }
  };

  return (
    <main className="career-tools-page" id="main-content">
      <header className="career-tools-heading">
        <Link className="career-tools-back-link" to="/skills-employment">
          <ArrowLeft aria-hidden="true" />
          <span>{t.backToSkills}</span>
        </Link>
        <p className="section-kicker">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
      </header>

      {language !== "en" && (
        <aside className="career-translation-review" role="note">
          <Languages aria-hidden="true" />
          <p>{t.reviewBanner}</p>
        </aside>
      )}

      {!activeTool ? (
        <section className="career-tools-grid" aria-label={t.title}>
          {toolOrder.map((tool) => {
            const Icon = toolIcons[tool];
            const module = t.modules[tool];
            return (
              <button
                className="career-tool-card"
                key={tool}
                type="button"
                onClick={() => setActiveTool(tool)}
                aria-label={`${t.openTool}: ${module.title}`}
              >
                <span className="career-tool-icon"><Icon aria-hidden="true" /></span>
                <span className="career-tool-card-copy">
                  <strong>{module.title}</strong>
                  <span>{module.description}</span>
                </span>
                <span className="career-tool-open">{t.openTool}<ArrowRight aria-hidden="true" /></span>
              </button>
            );
          })}
        </section>
      ) : (
        <section className="career-tool-panel" aria-labelledby="career-tool-title">
          <button className="career-tools-back-button" type="button" onClick={() => setActiveTool(null)}>
            <ArrowLeft aria-hidden="true" />{t.backToTools}
          </button>
          <h2 id="career-tool-title">{t.modules[activeTool].title}</h2>
          <p className="career-tool-description">{t.modules[activeTool].description}</p>

          {activeTool === "resume" && (
            <div className="resume-builder-layout">
              <form className="resume-builder-form" onSubmit={saveResumeDraft}>
                <p className="career-privacy-note"><CheckCircle2 aria-hidden="true" />{t.privacyNote}</p>
                <label>
                  {t.resumeName}
                  <input
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={resume.name}
                    onChange={(event) => updateResume("name", event.target.value)}
                    placeholder={t.resumeNamePlaceholder}
                  />
                </label>
                <label>
                  {t.resumeEmail} <span>({t.optional})</span>
                  <input
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    value={resume.email}
                    onChange={(event) => updateResume("email", event.target.value)}
                  />
                </label>
                <label>
                  {t.resumePhone} <span>({t.optional})</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    maxLength={40}
                    value={resume.phone}
                    onChange={(event) => updateResume("phone", event.target.value)}
                  />
                </label>
                <label>
                  {t.resumeSummary} <span>({t.optional})</span>
                  <textarea
                    maxLength={1200}
                    rows={4}
                    value={resume.summary}
                    onChange={(event) => updateResume("summary", event.target.value)}
                    placeholder={t.summaryPlaceholder}
                  />
                </label>
                <label>
                  {t.resumeEducation} <span>({t.optional})</span>
                  <textarea
                    maxLength={2000}
                    rows={4}
                    value={resume.education}
                    onChange={(event) => updateResume("education", event.target.value)}
                    placeholder={t.listPlaceholder}
                  />
                </label>
                <label>
                  {t.resumeSkills} <span>({t.optional})</span>
                  <textarea
                    maxLength={1200}
                    rows={3}
                    value={resume.skills}
                    onChange={(event) => updateResume("skills", event.target.value)}
                    placeholder={t.listPlaceholder}
                  />
                </label>
                <label>
                  {t.resumeExperience} <span>({t.optional})</span>
                  <textarea
                    maxLength={2400}
                    rows={4}
                    value={resume.experience}
                    onChange={(event) => updateResume("experience", event.target.value)}
                    placeholder={t.listPlaceholder}
                  />
                </label>
                <div className="resume-actions">
                  <button type="submit" className="career-primary-button">
                    <CheckCircle2 aria-hidden="true" />{t.resumeSaveDraft}
                  </button>
                  <button type="button" className="career-secondary-button" disabled={!resume.name.trim()} onClick={printResume}>
                    <Printer aria-hidden="true" />{t.printPdf}
                  </button>
                  <button type="button" className="career-secondary-button" onClick={clearResumeDraft}>
                    <RotateCcw aria-hidden="true" />{t.clearDraft}
                  </button>
                </div>
                {resumeError && <p className="career-guidance-error" role="alert">{resumeError}</p>}
                {resumeSaved && <p className="career-guidance-saved" role="status">{t.resumeSavedStatus}</p>}
                <p className="resume-print-help">{t.printHelp}</p>
              </form>

              <article className="resume-printable" aria-label={t.resumePreview}>
                <p className="resume-preview-label">{t.resumePreview}</p>
                <h3>{resume.name || t.resumePreview}</h3>
                {(resume.email || resume.phone) && (
                  <p className="resume-preview-contact">
                    {resume.email && <span>{resume.email}</span>}
                    {resume.phone && <span>{resume.phone}</span>}
                  </p>
                )}
                {resume.summary.trim() && <section><h4>{t.resumeSummary}</h4><p>{resume.summary}</p></section>}
                {resume.education.trim() && <section><h4>{t.resumeEducation}</h4>{listLines(resume.education).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</section>}
                {resume.skills.trim() && <section><h4>{t.resumeSkills}</h4>{listLines(resume.skills).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</section>}
                {resume.experience.trim() && <section><h4>{t.resumeExperience}</h4>{listLines(resume.experience).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</section>}
              </article>
            </div>
          )}

          {activeTool === "interview" && (
            <div className="career-guidance-content">
              {savedInterviewPreparation ? (
                <section className="career-guidance-plan" aria-labelledby="interview-preparation-plan-title">
                  <p className="career-guidance-saved" role="status">{t.interviewSavedStatus}</p>
                  <h3 id="interview-preparation-plan-title" ref={interviewPlanHeadingRef} tabIndex={-1}>{t.interviewPlanTitle}</h3>
                  <dl>
                    <div><dt>{t.interviewRoleLabel}</dt><dd>{savedInterviewPreparation.targetRole}</dd></div>
                    <div><dt>{t.interviewIntroLabel}</dt><dd>{savedInterviewPreparation.introduction}</dd></div>
                    <div><dt>{t.interviewExampleLabel}</dt><dd>{savedInterviewPreparation.example}</dd></div>
                    {savedInterviewPreparation.questionToAsk && (
                      <div><dt>{t.interviewQuestionLabel}</dt><dd>{savedInterviewPreparation.questionToAsk}</dd></div>
                    )}
                  </dl>
                  <ol className="career-guidance-list">
                    {t.interviewTips.map((tip) => <li key={tip}>{tip}</li>)}
                  </ol>
                  <div className="resume-actions">
                    <button className="career-primary-button" type="button" onClick={() => setActiveTool("mock")}>
                      <ArrowRight aria-hidden="true" />{t.interviewMockNext}
                    </button>
                    <button className="career-secondary-button" type="button" onClick={() => setSavedInterviewPreparation(null)}>
                      {t.interviewEdit}
                    </button>
                    <button className="career-secondary-button" type="button" onClick={clearInterviewPreparation}>
                      <RotateCcw aria-hidden="true" />{t.clearDraft}
                    </button>
                  </div>
                  <p className="career-no-guarantee">{t.noGuarantee}</p>
                </section>
              ) : (
                <form className="career-guidance-form" onSubmit={saveInterviewPreparation}>
                  <p className="career-privacy-note"><CheckCircle2 aria-hidden="true" />{t.interviewPrivacy}</p>
                  <label>
                    {t.interviewRoleLabel}
                    <input
                      required
                      maxLength={100}
                      value={interviewPreparationProfile.targetRole}
                      onChange={(event) => setInterviewPreparationProfile((current) => ({
                        ...current,
                        targetRole: event.target.value,
                      }))}
                      placeholder={t.interviewRolePlaceholder}
                    />
                  </label>
                  <label>
                    {t.interviewIntroLabel}
                    <textarea
                      required
                      maxLength={1200}
                      rows={4}
                      value={interviewPreparationProfile.introduction}
                      onChange={(event) => setInterviewPreparationProfile((current) => ({
                        ...current,
                        introduction: event.target.value,
                      }))}
                      placeholder={t.interviewIntroPlaceholder}
                    />
                  </label>
                  <label>
                    {t.interviewExampleLabel}
                    <textarea
                      required
                      maxLength={2000}
                      rows={4}
                      value={interviewPreparationProfile.example}
                      onChange={(event) => setInterviewPreparationProfile((current) => ({
                        ...current,
                        example: event.target.value,
                      }))}
                      placeholder={t.interviewExamplePlaceholder}
                    />
                  </label>
                  <label>
                    {t.interviewQuestionLabel} <span>({t.optional})</span>
                    <textarea
                      maxLength={400}
                      rows={2}
                      value={interviewPreparationProfile.questionToAsk}
                      onChange={(event) => setInterviewPreparationProfile((current) => ({
                        ...current,
                        questionToAsk: event.target.value,
                      }))}
                      placeholder={t.interviewQuestionPlaceholder}
                    />
                  </label>
                  {interviewPreparationError && <p className="career-guidance-error" role="alert">{interviewPreparationError}</p>}
                  <button className="career-primary-button" type="submit">
                    <CheckCircle2 aria-hidden="true" />{t.interviewSaveContinue}
                  </button>
                  <p className="career-no-guarantee">{t.noGuarantee}</p>
                </form>
              )}
            </div>
          )}

          {practiceCategory && question && (
            <article className="practice-question-card">
              <div className="practice-badges">
                <span>{t.practiceLabel}</span>
                <span>{t.unofficialLabel}</span>
                <span>{t.answerKeyLabel}</span>
              </div>
              {language !== "en" && <p className="practice-review-badge">{t.reviewLabel}</p>}
              <p className="practice-progress" aria-live="polite">
                {t.question} {questionIndex + 1} {t.of} {questions.length}
              </p>
              <h3 lang={question.englishOnly ? "en" : language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en"}>{question.prompt[language]}</h3>
              <fieldset className="practice-options" disabled={checked}>
                <legend>{t.answerChoice}</legend>
                {question.options[language].map((option, index) => (
                  <label className={selectedAnswer === index ? "selected" : ""} key={`${question.id}-${index}`}>
                    <input
                      type="radio"
                      name={`answer-${question.id}`}
                      value={index}
                      checked={selectedAnswer === index}
                      onChange={() => setSelectedAnswer(index)}
                    />
                    <span lang={question.englishOnly || practiceCategory === "english" ? "en" : language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en"}>{option}</span>
                  </label>
                ))}
              </fieldset>
              {!checked ? (
                <button className="career-primary-button" type="button" disabled={selectedAnswer === null} onClick={checkAnswer}>
                  <CheckCircle2 aria-hidden="true" />{t.checkAnswer}
                </button>
              ) : (
                <div className={`practice-answer-feedback ${selectedAnswer === question.answerIndex ? "correct" : "incorrect"}`} role="status" aria-live="polite">
                  <strong>{selectedAnswer === question.answerIndex ? t.correct : t.incorrect}</strong>
                  {selectedAnswer !== question.answerIndex && <p><b>{t.correctAnswer}:</b> {question.options[language][question.answerIndex]}</p>}
                  <p>{question.explanation[language]}</p>
                </div>
              )}
              {checked && (
                <button className="career-secondary-button" type="button" onClick={nextQuestion}>
                  {t.nextQuestion}<ArrowRight aria-hidden="true" />
                </button>
              )}
            </article>
          )}

          {activeTool === "mock" && (
            <div className="mock-interview-panel">
              <div className="practice-badges">
                <span>{t.practiceLabel}</span>
                <span>{t.unofficialLabel}</span>
              </div>
              <div className="mock-prompt">
                <p>{t.question} {mockPromptIndex + 1} {t.of} {t.mockPrompts.length}</p>
                <h3 lang={mockPromptIndex < 3 ? language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en" : "en"}>{t.mockPrompts[mockPromptIndex]}</h3>
                {language !== "en" && <span className="practice-review-badge">{t.reviewLabel}</span>}
              </div>
              <label className="mock-answer-label">
                {t.mockAnswerLabel}
                <textarea maxLength={2000} rows={5} value={mockAnswer} onChange={(event) => setMockAnswer(event.target.value)} />
              </label>
              <p className="mock-self-review-hint">{t.selfReviewHint}</p>
              <fieldset className="self-review-list">
                <legend>{t.selfReviewTitle}</legend>
                {t.selfReview.map((item, index) => (
                  <label key={item}>
                    <input type="checkbox" checked={selfReviewChecks.includes(index)} onChange={() => toggleReview(index)} />
                    <span>{item}</span>
                  </label>
                ))}
              </fieldset>
              <button
                className="career-secondary-button"
                type="button"
                onClick={() => {
                  setMockPromptIndex((current) => (current + 1) % t.mockPrompts.length);
                  setMockAnswer("");
                  setSelfReviewChecks([]);
                }}
              >
                {t.nextQuestion}<ArrowRight aria-hidden="true" />
              </button>
            </div>
          )}

          {activeTool === "guidance" && (
            <div className="career-guidance-content">
              {savedGuidanceProfile ? (
                <section className="career-guidance-plan" aria-labelledby="career-guidance-plan-title">
                  <p className="career-guidance-saved" role="status">{t.guidanceSavedStatus}</p>
                  <h3 id="career-guidance-plan-title" ref={guidancePlanHeadingRef} tabIndex={-1}>{t.guidancePlanTitle}</h3>
                  <dl>
                    <div><dt>{t.guidanceEducationLabel}</dt><dd>{t.guidanceEducationOptions[savedGuidanceProfile.educationLevel]}</dd></div>
                    <div><dt>{t.guidanceInterestLabel}</dt><dd>{t.guidanceInterestOptions[savedGuidanceProfile.interest]}</dd></div>
                    <div><dt>{t.guidanceSkillLabel}</dt><dd>{savedGuidanceProfile.skillToBuild}</dd></div>
                  </dl>
                  <ol className="career-guidance-list">
                    {t.careerSteps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                  <div className="resume-actions">
                    <button className="career-primary-button" type="button" onClick={() => setActiveTool(savedGuidanceProfile.interest)}>
                      <ArrowRight aria-hidden="true" />{t.guidancePracticeNext}
                    </button>
                    <button className="career-secondary-button" type="button" onClick={() => setSavedGuidanceProfile(null)}>
                      {t.guidanceEditProfile}
                    </button>
                    <button className="career-secondary-button" type="button" onClick={clearGuidanceProfile}>
                      <RotateCcw aria-hidden="true" />{t.clearDraft}
                    </button>
                  </div>
                  <p className="career-no-guarantee">{t.noGuarantee}</p>
                </section>
              ) : (
                <form className="career-guidance-form" onSubmit={saveGuidanceProfile}>
                  <p className="career-privacy-note"><CheckCircle2 aria-hidden="true" />{t.guidancePrivacy}</p>
                  <label>
                    {t.guidanceEducationLabel}
                    <select
                      required
                      value={guidanceProfile.educationLevel}
                      onChange={(event) => {
                        const educationLevel = event.currentTarget.value;
                        if (isOneOf(educationLevel, educationLevels)) {
                          setGuidanceProfile((current) => ({ ...current, educationLevel }));
                        }
                      }}
                    >
                      <option value="" disabled>{t.guidanceSelectOption}</option>
                      {educationLevels.map((level) => (
                        <option key={level} value={level}>{t.guidanceEducationOptions[level]}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t.guidanceInterestLabel}
                    <select
                      required
                      value={guidanceProfile.interest}
                      onChange={(event) => {
                        const interest = event.currentTarget.value;
                        if (isOneOf(interest, guidanceInterests)) {
                          setGuidanceProfile((current) => ({ ...current, interest }));
                        }
                      }}
                    >
                      <option value="" disabled>{t.guidanceSelectOption}</option>
                      {guidanceInterests.map((interest) => (
                        <option key={interest} value={interest}>{t.guidanceInterestOptions[interest]}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t.guidanceSkillLabel}
                    <textarea
                      required
                      maxLength={200}
                      rows={3}
                      value={guidanceProfile.skillToBuild}
                      onChange={(event) => setGuidanceProfile((current) => ({
                        ...current,
                        skillToBuild: event.target.value,
                      }))}
                      placeholder={t.guidanceSkillPlaceholder}
                    />
                  </label>
                  {guidanceProfileError && <p className="career-guidance-error" role="alert">{guidanceProfileError}</p>}
                  <button className="career-primary-button" type="submit">
                    <CheckCircle2 aria-hidden="true" />{t.guidanceSaveContinue}
                  </button>
                  <p className="career-no-guarantee">{t.noGuarantee}</p>
                </form>
              )}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
