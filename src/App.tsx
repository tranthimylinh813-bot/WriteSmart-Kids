/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Sparkles, 
  PenTool, 
  Layout, 
  ChevronRight, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle,
  Trophy,
  RefreshCcw,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Loader2
} from "lucide-react";

// Sound URLs
const SOUNDS = {
  correct: "https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3",
  incorrect: "https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3",
  complete: "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3"
};
import { EXERCISE_DATA } from "./constants";
import { ExerciseSet, Question, SpeakingFeedback } from "./types";
import { gradeSpeaking } from "./services/geminiService";

type View = "home" | "exercise_list" | "exercise_active" | "results";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [selectedExercise, setSelectedExercise] = useState<ExerciseSet | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [speakingFeedback, setSpeakingFeedback] = useState<SpeakingFeedback | null>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  // Audio refs
  const audioCorrect = useRef<HTMLAudioElement | null>(null);
  const audioIncorrect = useRef<HTMLAudioElement | null>(null);
  const audioComplete = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioCorrect.current = new Audio(SOUNDS.correct);
    audioIncorrect.current = new Audio(SOUNDS.incorrect);
    audioComplete.current = new Audio(SOUNDS.complete);
  }, []);

  const playSound = (type: keyof typeof SOUNDS) => {
    if (!soundEnabled) return;
    
    let audio: HTMLAudioElement | null = null;
    if (type === "correct") audio = audioCorrect.current;
    if (type === "incorrect") audio = audioIncorrect.current;
    if (type === "complete") audio = audioComplete.current;

    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.log("Audio play blocked by browser", e));
    }
  };

  const handleStartExercise = (exercise: ExerciseSet) => {
    setSelectedExercise(exercise);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserAnswers([]);
    setIsAnswered(false);
    setCurrentAnswer("");
    setSpeakingFeedback(null);
    setView("exercise_active");
  };

  const handleNextQuestion = () => {
    if (!selectedExercise) return;
    
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < selectedExercise.questions.length) {
      setCurrentQuestionIndex(nextIndex);
      setIsAnswered(false);
      setCurrentAnswer("");
      setSpeakingFeedback(null);
    } else {
      playSound("complete");
      setView("results");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          await handleSpeakingSubmission(base64Audio);
        };
      };

      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Please allow microphone access to practice speaking!");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleSpeakingSubmission = async (base64Audio: string) => {
    if (!selectedExercise) return;
    setIsGrading(true);
    try {
      const currentQuestion = selectedExercise.questions[currentQuestionIndex];
      const feedback = await gradeSpeaking(base64Audio, currentQuestion.answer);
      setSpeakingFeedback(feedback);
      
      if (feedback.score >= 70) {
        setScore(prev => prev + 1);
        playSound("correct");
      } else {
        playSound("incorrect");
      }
      setIsAnswered(true);
    } catch (err) {
      console.error("Error grading speaking:", err);
    } finally {
      setIsGrading(false);
    }
  };

  const checkAnswer = () => {
    if (!selectedExercise || isAnswered) return;
    
    const currentQuestion = selectedExercise.questions[currentQuestionIndex];
    
    const normalize = (text: string) => {
      return text
        .toLowerCase()
        .replace(/[.,!?;:]/g, "") // Remove punctuation
        .replace(/\s+/g, " ")     // Normalize spaces
        .trim()
        // Normalize common contractions to full forms for comparison
        .replace(/\bisn't\b/g, "is not")
        .replace(/\baren't\b/g, "are not")
        .replace(/\bwasn't\b/g, "was not")
        .replace(/\bweren't\b/g, "were not")
        .replace(/\bdon't\b/g, "do not")
        .replace(/\bdoesn't\b/g, "does not")
        .replace(/\bdidn't\b/g, "did not")
        .replace(/\bcan't\b/g, "can not")
        .replace(/\bwon't\b/g, "will not")
        .replace(/\bi'm\b/g, "i am")
        .replace(/\byou're\b/g, "you are")
        .replace(/\bhe's\b/g, "he is")
        .replace(/\bshe's\b/g, "she is")
        .replace(/\bit's\b/g, "it is")
        .replace(/\bwe're\b/g, "we are")
        .replace(/\bthey're\b/g, "they are");
    };

    const isCorrect = normalize(currentAnswer) === normalize(currentQuestion.answer);
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      playSound("correct");
    } else {
      playSound("incorrect");
    }
    
    setIsAnswered(true);
  };

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-brand-100 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView("home")}
          >
            <div className="bg-brand-500 p-2 rounded-xl">
              <PenTool className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl text-brand-900 font-display">WriteSmart Kids</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-full hover:bg-brand-50 text-brand-400 hover:text-brand-600 transition-colors"
              title={soundEnabled ? "Mute Sounds" : "Unmute Sounds"}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {view !== "home" && (
              <button 
                onClick={() => setView(view === "exercise_active" || view === "results" ? "exercise_list" : "home")}
                className="flex items-center gap-1 text-brand-600 hover:text-brand-800 font-medium transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl sm:text-5xl text-brand-900 mb-4 leading-tight font-display">
                  Let's make writing <span className="text-brand-500">super fun!</span>
                </h2>
                <p className="text-lg text-brand-700 max-w-2xl mx-auto">
                  Improve your grammar and writing with cool ideas and easy structures. 
                  Perfect for Starters, Movers, and Flyers!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FeatureCard 
                  icon={<Sparkles className="w-8 h-8 text-brand-500" />}
                  title="Idea Generator"
                  description="Stuck on what to write? Get amazing ideas for your stories!"
                  delay={0.1}
                  onClick={() => {}} // Future feature
                />
                <FeatureCard 
                  icon={<BookOpen className="w-8 h-8 text-brand-500" />}
                  title="Grammar Fun"
                  description="Learn grammar the easy way with practical examples."
                  delay={0.2}
                  onClick={() => setView("exercise_list")}
                />
                <FeatureCard 
                  icon={<Mic className="w-8 h-8 text-brand-500" />}
                  title="Speaking Practice"
                  description="Practice speaking clearly and get instant feedback from AI!"
                  delay={0.3}
                  onClick={() => {
                    const speakingEx = EXERCISE_DATA.exercises.find(ex => ex.type === 'speaking');
                    if (speakingEx) handleStartExercise(speakingEx);
                  }}
                />
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-16 text-center"
              >
                <button 
                  onClick={() => setView("exercise_list")}
                  className="bg-brand-500 hover:bg-brand-600 text-white px-8 py-4 rounded-2xl text-xl font-bold transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 mx-auto shadow-lg shadow-brand-200"
                >
                  Start Learning
                  <ChevronRight className="w-6 h-6" />
                </button>
              </motion.div>
            </motion.div>
          )}

          {view === "exercise_list" && (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="mb-8">
                <h2 className="text-3xl text-brand-900 font-display mb-2">Grammar Fun</h2>
                <p className="text-brand-600">Choose a topic to start practicing!</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {EXERCISE_DATA.exercises.map((ex, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleStartExercise(ex)}
                    className="bg-white p-6 rounded-2xl border border-brand-100 hover:border-brand-400 text-left transition-all group card-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                        ex.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        ex.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        ex.difficulty === 'hard' ? 'bg-red-100 text-red-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {ex.difficulty}
                      </span>
                      <span className="text-brand-400 text-xs font-medium">{ex.questions.length} Questions</span>
                    </div>
                    <h3 className="text-xl text-brand-900 font-bold mb-1">{ex.tense}</h3>
                    <p className="text-sm text-brand-500 mb-4">{ex.type.replace(/_/g, ' ')}</p>
                    <div className="flex items-center text-brand-500 text-sm font-bold group-hover:text-brand-600">
                      Practice Now <ChevronRight className="w-4 h-4 ml-1" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {view === "exercise_active" && selectedExercise && (
            <motion.div 
              key="active"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-2xl mx-auto"
            >
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-brand-500 font-bold mb-2">
                  <span>Question {currentQuestionIndex + 1} of {selectedExercise.questions.length}</span>
                  <span>{Math.round(((currentQuestionIndex) / selectedExercise.questions.length) * 100)}%</span>
                </div>
                <div className="h-3 bg-brand-100 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-brand-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQuestionIndex + 1) / selectedExercise.questions.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl card-shadow border border-brand-100">
                <p className="text-brand-500 font-bold text-sm uppercase tracking-widest mb-2">{selectedExercise.tense}</p>
                <h3 className="text-lg text-brand-700 mb-8">{selectedExercise.instructions}</h3>

                <div className="mb-8">
                  <QuestionRenderer 
                    question={selectedExercise.questions[currentQuestionIndex]}
                    type={selectedExercise.type}
                    currentAnswer={currentAnswer}
                    onChange={setCurrentAnswer}
                    isAnswered={isAnswered}
                    isRecording={isRecording}
                    startRecording={startRecording}
                    stopRecording={stopRecording}
                    isGrading={isGrading}
                    speakingFeedback={speakingFeedback}
                  />
                </div>

                {isAnswered && selectedExercise.type !== 'speaking' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl mb-6 flex items-center gap-3 ${
                      currentAnswer.trim().toLowerCase() === selectedExercise.questions[currentQuestionIndex].answer.toLowerCase()
                        ? "bg-green-50 text-green-700 border border-green-100"
                        : "bg-red-50 text-red-700 border border-red-100"
                    }`}
                  >
                    {currentAnswer.trim().toLowerCase() === selectedExercise.questions[currentQuestionIndex].answer.toLowerCase() ? (
                      <CheckCircle2 className="w-6 h-6 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 shrink-0" />
                    )}
                    <div>
                      <p className="font-bold">
                        {currentAnswer.trim().toLowerCase() === selectedExercise.questions[currentQuestionIndex].answer.toLowerCase() 
                          ? "Great job! That's correct." 
                          : "Not quite. Keep trying!"}
                      </p>
                      {currentAnswer.trim().toLowerCase() !== selectedExercise.questions[currentQuestionIndex].answer.toLowerCase() && (
                        <p className="text-sm opacity-90">Correct answer: <span className="font-bold">{selectedExercise.questions[currentQuestionIndex].answer}</span></p>
                      )}
                    </div>
                  </motion.div>
                )}

                <div className="flex justify-end">
                  {!isAnswered ? (
                    <button
                      onClick={checkAnswer}
                      disabled={!currentAnswer.trim()}
                      className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="bg-brand-900 hover:bg-black text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      {currentQuestionIndex + 1 === selectedExercise.questions.length ? "Finish" : "Next Question"}
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {view === "results" && selectedExercise && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="bg-white p-10 rounded-3xl card-shadow border border-brand-100">
                <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trophy className="w-12 h-12 text-yellow-600" />
                </div>
                <h2 className="text-3xl text-brand-900 font-display mb-2">Well Done!</h2>
                <p className="text-brand-600 mb-8">You've completed the {selectedExercise.tense} practice.</p>
                
                <div className="bg-brand-50 p-6 rounded-2xl mb-8">
                  <p className="text-brand-500 font-bold text-sm uppercase mb-1">Your Score</p>
                  <p className="text-5xl font-display text-brand-900">{score} / {selectedExercise.questions.length}</p>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={() => handleStartExercise(selectedExercise)}
                    className="w-full bg-brand-500 hover:bg-brand-600 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCcw className="w-5 h-5" />
                    Try Again
                  </button>
                  <button 
                    onClick={() => setView("exercise_list")}
                    className="w-full bg-white border-2 border-brand-100 hover:border-brand-200 text-brand-700 py-4 rounded-xl font-bold transition-all"
                  >
                    Choose Another Topic
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-brand-400 text-sm">
        <p>© 2026 WriteSmart Kids • Cambridge English A1-B1</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay, onClick }: { icon: React.ReactNode, title: string, description: string, delay: number, onClick: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      onClick={onClick}
      className="bg-white p-8 rounded-3xl card-shadow border border-brand-100 hover:border-brand-300 transition-all group cursor-pointer hover:-translate-y-1"
    >
      <div className="bg-brand-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-100 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl text-brand-900 mb-3 font-display">{title}</h3>
      <p className="text-brand-600 leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

function QuestionRenderer({ 
  question, 
  type, 
  currentAnswer, 
  onChange, 
  isAnswered,
  isRecording,
  startRecording,
  stopRecording,
  isGrading,
  speakingFeedback
}: { 
  question: Question, 
  type: string, 
  currentAnswer: string, 
  onChange: (val: string) => void,
  isAnswered: boolean,
  isRecording?: boolean,
  startRecording?: () => void,
  stopRecording?: () => void,
  isGrading?: boolean,
  speakingFeedback?: SpeakingFeedback | null
}) {
  if (type === "speaking") {
    return (
      <div className="space-y-8 text-center">
        <div className="bg-brand-50 p-6 rounded-2xl border border-brand-100">
          <p className="text-sm text-brand-500 font-bold uppercase tracking-widest mb-4">Read this sentence:</p>
          <p className="text-2xl text-brand-900 font-medium leading-relaxed italic">
            "{question.question as string}"
          </p>
        </div>

        <div className="flex flex-col items-center gap-6">
          {!isAnswered ? (
            <div className="relative">
              {isRecording && (
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-red-100 rounded-full -z-10"
                />
              )}
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isGrading}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-lg ${
                  isRecording 
                    ? "bg-red-500 hover:bg-red-600 text-white" 
                    : "bg-brand-500 hover:bg-brand-600 text-white"
                } disabled:opacity-50`}
              >
                {isGrading ? (
                  <Loader2 className="w-10 h-10 animate-spin" />
                ) : isRecording ? (
                  <MicOff className="w-10 h-10" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </button>
              <p className="mt-4 font-bold text-brand-600">
                {isGrading ? "AI is listening..." : isRecording ? "Recording... Tap to stop" : "Tap to start speaking"}
              </p>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full space-y-6"
            >
              <div className={`p-6 rounded-3xl border-2 ${
                (speakingFeedback?.score || 0) >= 70 ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {(speakingFeedback?.score || 0) >= 70 ? (
                      <CheckCircle2 className="text-green-600 w-6 h-6" />
                    ) : (
                      <Sparkles className="text-orange-600 w-6 h-6" />
                    )}
                    <span className="font-bold text-lg">
                      {(speakingFeedback?.score || 0) >= 70 ? "Excellent Speaking!" : "Good Effort!"}
                    </span>
                  </div>
                  <div className="text-2xl font-display font-bold">
                    {speakingFeedback?.score}/100
                  </div>
                </div>
                
                <div className="text-left space-y-4">
                  <div>
                    <p className="text-xs font-bold text-brand-400 uppercase">You said:</p>
                    <p className="text-brand-800 italic">"{speakingFeedback?.transcription}"</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-400 uppercase">Feedback:</p>
                    <p className="text-brand-700">{speakingFeedback?.feedback}</p>
                  </div>
                  {speakingFeedback?.pronunciationTips && (
                    <div className="bg-white/50 p-3 rounded-xl">
                      <p className="text-xs font-bold text-brand-400 uppercase">Tip:</p>
                      <p className="text-sm text-brand-600">{speakingFeedback.pronunciationTips}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  if (type === "multiple_choice") {
    return (
      <div className="space-y-4">
        <p className="text-2xl text-brand-900 font-medium mb-6">{question.question as string}</p>
        <div className="grid grid-cols-1 gap-3">
          {question.options?.map((opt, idx) => (
            <button
              key={idx}
              disabled={isAnswered}
              onClick={() => onChange(opt)}
              className={`p-4 rounded-xl text-left font-medium transition-all border-2 ${
                currentAnswer === opt 
                  ? "border-brand-500 bg-brand-50 text-brand-700" 
                  : "border-brand-100 hover:border-brand-200 text-brand-600"
              } ${isAnswered && opt === question.answer ? "border-green-500 bg-green-50" : ""}
                ${isAnswered && currentAnswer === opt && opt !== question.answer ? "border-red-500 bg-red-50" : ""}
              `}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "reorder") {
    const words = question.question as string[];
    const currentWords = currentAnswer ? currentAnswer.split(' ') : [];

    const toggleWord = (word: string) => {
      if (isAnswered) return;
      const newWords = [...currentWords];
      const idx = newWords.indexOf(word);
      if (idx > -1) {
        newWords.splice(idx, 1);
      } else {
        newWords.push(word);
      }
      onChange(newWords.join(' '));
    };

    return (
      <div className="space-y-6">
        <div className="min-h-[60px] p-4 bg-brand-50 rounded-2xl border-2 border-dashed border-brand-200 flex flex-wrap gap-2 items-center">
          {currentWords.map((w, i) => (
            <span key={i} className="bg-white px-3 py-1 rounded-lg shadow-sm border border-brand-100 font-medium">
              {w}
            </span>
          ))}
          {!currentAnswer && <span className="text-brand-300 italic">Tap words to build the sentence...</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {words.map((w, i) => (
            <button
              key={i}
              disabled={isAnswered || currentWords.includes(w)}
              onClick={() => toggleWord(w)}
              className="bg-white px-4 py-2 rounded-xl border border-brand-200 hover:border-brand-400 disabled:opacity-30 transition-all font-medium shadow-sm"
            >
              {w}
            </button>
          ))}
        </div>
        {currentAnswer && !isAnswered && (
          <button 
            onClick={() => onChange("")}
            className="text-xs text-brand-400 font-bold uppercase tracking-widest hover:text-brand-600"
          >
            Clear All
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-2xl text-brand-900 font-medium leading-relaxed">
        {question.question as string}
      </p>
      <input
        type="text"
        value={currentAnswer}
        disabled={isAnswered}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your answer here..."
        className="w-full p-4 rounded-xl border-2 border-brand-100 focus:border-brand-500 focus:ring-0 outline-none transition-all text-lg font-medium"
      />
    </div>
  );
}
