import React, { useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import { useGetQuizzesQuery, useGenerateQuizMutation, useGetDocumentsQuery } from '@/store/api/apiSlice';
import type { Quiz, QuizQuestion, DifficultyLevel } from '@/types';
import { FlaskConical, Plus, ChevronRight, Check, X, Lightbulb, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export default function PracticePage() {
  const { activeWorkspaceId } = useAppSelector((s) => s.ui);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('intermediate');
  const [generating, setGenerating] = useState(false);

  const { data: quizzes = [] } = useGetQuizzesQuery(activeWorkspaceId!, {
    skip: !activeWorkspaceId,
  });

  const { data: docsData } = useGetDocumentsQuery(
    { workspaceId: activeWorkspaceId! },
    { skip: !activeWorkspaceId }
  );

  const [generateQuiz] = useGenerateQuizMutation();

  const indexedDocs = docsData?.items.filter((d) => d.status === 'indexed') ?? [];

  const handleGenerate = async () => {
    if (!activeWorkspaceId || indexedDocs.length === 0) {
      toast.error('No indexed documents available. Please upload and index documents first.');
      return;
    }
    setGenerating(true);
    try {
      const quiz = await generateQuiz({
        workspaceId: activeWorkspaceId,
        documentIds: indexedDocs.map((d) => d.id),
        difficulty,
        questionCount: 10,
      }).unwrap();
      setActiveQuiz(quiz);
      setCurrentQ(0);
      setAnswers({});
      setSubmitted({});
      setShowExplanation({});
      toast.success('Quiz generated from your knowledge base!');
    } catch {
      toast.error('Failed to generate quiz. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (activeQuiz) {
    return (
      <QuizSession
        quiz={activeQuiz}
        currentQ={currentQ}
        answers={answers}
        submitted={submitted}
        showExplanation={showExplanation}
        onAnswer={(qId, answer) => setAnswers((prev) => ({ ...prev, [qId]: answer }))}
        onSubmit={(qId) => setSubmitted((prev) => ({ ...prev, [qId]: true }))}
        onToggleExplanation={(qId) => setShowExplanation((prev) => ({ ...prev, [qId]: !prev[qId] }))}
        onNext={() => setCurrentQ((i) => Math.min(i + 1, activeQuiz.questions.length - 1))}
        onBack={() => setCurrentQ((i) => Math.max(i - 1, 0))}
        onFinish={() => {
          setActiveQuiz(null);
          toast.success('Practice session complete!');
        }}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div
        className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
            Practice Lab
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Assess your understanding with AI-generated questions from your knowledge base
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Generate new quiz */}
        <div
          className="rounded-xl p-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <h2 className="font-display text-sm font-semibold mb-4" style={{ color: 'var(--text)' }}>
            Generate Practice Quiz
          </h2>

          <div className="flex items-center gap-3 mb-4">
            <div>
              <p className="label mb-1.5">Difficulty</p>
              <div className="flex gap-2">
                {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((d) => (
                  <button
                    key={d}
                    className="px-3 py-1.5 rounded text-xs font-medium capitalize transition-all"
                    style={{
                      background: difficulty === d ? 'var(--accent)' : 'var(--elevated)',
                      color: difficulty === d ? 'var(--bg)' : 'var(--muted)',
                      border: `1px solid ${difficulty === d ? 'transparent' : 'var(--border)'}`,
                    }}
                    onClick={() => setDifficulty(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4 p-3 rounded-lg" style={{ background: 'var(--elevated)' }}>
            <FlaskConical size={14} style={{ color: 'var(--muted)' }} />
            <span className="text-xs" style={{ color: 'var(--muted)' }}>
              {indexedDocs.length} indexed document{indexedDocs.length !== 1 ? 's' : ''} available as source material
            </span>
          </div>

          <button
            className="btn-primary"
            onClick={handleGenerate}
            disabled={generating || indexedDocs.length === 0}
          >
            {generating ? (
              <>
                <span className="animate-spin">⟳</span>
                Generating...
              </>
            ) : (
              <>
                <Plus size={15} />
                Generate Quiz
              </>
            )}
          </button>
        </div>

        {/* Past quizzes */}
        {quizzes.length > 0 && (
          <div>
            <p className="label mb-3">Previous Quizzes</p>
            <div className="space-y-2">
              {quizzes.map((quiz) => (
                <button
                  key={quiz.id}
                  className="flex items-center gap-4 w-full px-4 py-3 rounded-lg text-left transition-all"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                  onClick={() => {
                    setActiveQuiz(quiz);
                    setCurrentQ(0);
                    setAnswers({});
                    setSubmitted({});
                    setShowExplanation({});
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)20';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
                  }}
                >
                  <Trophy size={15} style={{ color: 'var(--amber)', flexShrink: 0 }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                      {quiz.title}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                      {quiz.questions.length} questions · {quiz.difficulty}
                    </div>
                  </div>
                  <ChevronRight size={14} style={{ color: 'var(--muted)' }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {quizzes.length === 0 && indexedDocs.length === 0 && (
          <div className="text-center py-12">
            <FlaskConical size={32} className="mx-auto mb-3" style={{ color: 'var(--muted)' }} />
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
              No documents indexed yet
            </p>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Upload documents to the Knowledge Library to generate practice questions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface QuizSessionProps {
  quiz: Quiz;
  currentQ: number;
  answers: Record<string, string>;
  submitted: Record<string, boolean>;
  showExplanation: Record<string, boolean>;
  onAnswer: (qId: string, answer: string) => void;
  onSubmit: (qId: string) => void;
  onToggleExplanation: (qId: string) => void;
  onNext: () => void;
  onBack: () => void;
  onFinish: () => void;
}

function QuizSession({
  quiz, currentQ, answers, submitted, showExplanation,
  onAnswer, onSubmit, onToggleExplanation, onNext, onBack, onFinish,
}: QuizSessionProps) {
  const question = quiz.questions[currentQ];
  const isLast = currentQ === quiz.questions.length - 1;
  const isSubmitted = submitted[question.id];
  const userAnswer = answers[question.id] ?? '';
  const isCorrect = isSubmitted && userAnswer === question.correctAnswer;

  const correctCount = quiz.questions.filter(
    (q) => submitted[q.id] && answers[q.id] === q.correctAnswer
  ).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h1 className="font-display text-sm font-semibold" style={{ color: 'var(--text)' }}>
            {quiz.title}
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Question {currentQ + 1} of {quiz.questions.length} ·
            Score: {correctCount}/{Object.keys(submitted).length}
          </p>
        </div>
        <button className="btn-secondary btn-sm" onClick={onFinish}>
          End Session
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1" style={{ background: 'var(--border)' }}>
        <div
          className="h-full transition-all"
          style={{
            width: `${((currentQ + 1) / quiz.questions.length) * 100}%`,
            background: 'var(--accent)',
          }}
        />
      </div>

      {/* Question */}
      <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full">
        <div className="space-y-5">
          {/* Badge */}
          <div className="flex items-center gap-2">
            <span className="badge badge-muted capitalize">{question.difficulty}</span>
            <span className="badge badge-muted capitalize">{question.type.replace('_', ' ')}</span>
            <span className="badge badge-accent ml-auto">{question.points} pts</span>
          </div>

          {/* Question text */}
          <div
            className="text-base font-medium leading-relaxed"
            style={{ color: 'var(--text)' }}
          >
            {question.content}
          </div>

          {/* Multiple choice options */}
          {question.type === 'multiple_choice' && question.options && (
            <div className="space-y-2">
              {question.options.map((option, i) => {
                const letter = String.fromCharCode(65 + i);
                const isSelected = userAnswer === option;
                const isCorrectOption = option === question.correctAnswer;
                let bgColor = 'var(--surface)';
                let borderColor = 'var(--border)';
                let textColor = 'var(--text)';

                if (isSubmitted) {
                  if (isCorrectOption) {
                    bgColor = 'rgba(126,201,154,0.1)';
                    borderColor = 'var(--success)';
                  } else if (isSelected && !isCorrectOption) {
                    bgColor = 'rgba(228,119,119,0.1)';
                    borderColor = 'var(--error)';
                  }
                } else if (isSelected) {
                  bgColor = 'rgba(199,245,138,0.08)';
                  borderColor = 'var(--accent)';
                }

                return (
                  <button
                    key={i}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-left transition-all"
                    style={{ background: bgColor, border: `1px solid ${borderColor}`, color: textColor }}
                    onClick={() => !isSubmitted && onAnswer(question.id, option)}
                    disabled={isSubmitted}
                  >
                    <span
                      className="w-6 h-6 rounded flex items-center justify-center text-xs font-medium flex-shrink-0"
                      style={{ background: 'var(--elevated)', color: 'var(--muted)' }}
                    >
                      {letter}
                    </span>
                    <span className="text-sm">{option}</span>
                    {isSubmitted && isCorrectOption && (
                      <Check size={14} className="ml-auto" style={{ color: 'var(--success)' }} />
                    )}
                    {isSubmitted && isSelected && !isCorrectOption && (
                      <X size={14} className="ml-auto" style={{ color: 'var(--error)' }} />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Short answer */}
          {question.type === 'short_answer' && (
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Type your answer..."
              value={userAnswer}
              onChange={(e) => !isSubmitted && onAnswer(question.id, e.target.value)}
              disabled={isSubmitted}
            />
          )}

          {/* Submit / result */}
          {!isSubmitted ? (
            <button
              className="btn-primary"
              onClick={() => onSubmit(question.id)}
              disabled={!userAnswer}
            >
              Submit Answer
            </button>
          ) : (
            <div
              className="rounded-lg p-4"
              style={{
                background: isCorrect ? 'rgba(126,201,154,0.1)' : 'rgba(228,119,119,0.1)',
                border: `1px solid ${isCorrect ? 'var(--success)' : 'var(--error)'}`,
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                {isCorrect ? (
                  <Check size={15} style={{ color: 'var(--success)' }} />
                ) : (
                  <X size={15} style={{ color: 'var(--error)' }} />
                )}
                <span
                  className="text-sm font-medium"
                  style={{ color: isCorrect ? 'var(--success)' : 'var(--error)' }}
                >
                  {isCorrect ? 'Correct!' : `Incorrect — Correct answer: ${question.correctAnswer}`}
                </span>
              </div>

              {question.explanation && (
                <button
                  className="flex items-center gap-1.5 text-xs mt-2"
                  style={{ color: 'var(--accent)' }}
                  onClick={() => onToggleExplanation(question.id)}
                >
                  <Lightbulb size={12} />
                  {showExplanation[question.id] ? 'Hide' : 'Show'} explanation
                </button>
              )}

              {showExplanation[question.id] && question.explanation && (
                <div className="mt-3 text-sm" style={{ color: 'var(--text)' }}>
                  {question.explanation}
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          {isSubmitted && (
            <div className="flex items-center gap-3">
              {currentQ > 0 && (
                <button className="btn-secondary btn-sm" onClick={onBack}>
                  ← Back
                </button>
              )}
              {isLast ? (
                <button className="btn-primary btn-sm" onClick={onFinish}>
                  Finish Session
                </button>
              ) : (
                <button className="btn-primary btn-sm" onClick={onNext}>
                  Next Question →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

