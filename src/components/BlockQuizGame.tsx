/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ChevronRight,
  BookOpen,
  User,
  GraduationCap,
  Play,
  Share2,
  Volume2,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import { quizzes } from '../data';
import { Quiz, QuizOption } from '../types';
import EntryBlock from './EntryBlock';
import { sounds } from '../utils/sound';
import AiTeacherSide from './AiTeacherSide';
import TurtleCharacter from './TurtleCharacter';
import CocoAiRoom from './CocoAiRoom';

export default function BlockQuizGame() {
  // Game state
  const [userName, setUserName] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [classroomMode, setClassroomMode] = useState<'map' | 'ai'>('map');
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({});
  const [quizStatus, setQuizStatus] = useState<Record<string, { answered: boolean, selectedId: string | null, isCorrect: boolean }>>(() => {
    const initial: Record<string, { answered: boolean, selectedId: string | null, isCorrect: boolean }> = {};
    quizzes.forEach(q => {
      initial[q.id] = { answered: false, selectedId: null, isCorrect: false };
    });
    return initial;
  });
  
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [teacherExpression, setTeacherExpression] = useState<'normal' | 'happy' | 'think' | 'sorry'>('normal');

  // New options for difficulty and nesting puzzle state
  const [selectedDifficulty, setSelectedDifficulty] = useState<'하' | '중' | '상'>('하');
  const [difficultyFilter, setDifficultyFilter] = useState<'전체' | '하' | '중' | '상'>('전체');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const currentQuiz = quizzes[currentQuizIdx];
  const attemptCount = quizAttempts[currentQuiz.id] || 0;
  const status = quizStatus[currentQuiz.id];

  // Helper inside loop: whether current quiz has parent-child nested blocks
  const isNestingQuiz = currentQuiz.options.some(
    opt => opt.block.childrenBlocks && opt.block.childrenBlocks.length > 0
  );

  // Helper string cleanser: splits nested block expression into its outer block name
  const getOuterBlockLabel = (fullName: string) => {
    return fullName.split(' [')[0];
  };

  // Sounds trigger
  const triggerClick = () => sounds.playClick();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    triggerClick();
    if (!userName.trim()) {
      setUserName('꼬마 엔트리 개발자');
    }

    // Set starting stage based on self-selected classroom level!
    let startIndex = 0;
    if (selectedDifficulty === '중') startIndex = 6;
    else if (selectedDifficulty === '상') startIndex = 12;

    setCurrentQuizIdx(startIndex);
    setDifficultyFilter(selectedDifficulty); // auto filter classroom map as well
    setIsRegistered(true);
    sounds.playSuccess();
  };

  const handleSelectOption = (option: QuizOption) => {
    if (status.answered && status.isCorrect) return; // already solved correctly

    triggerClick();
    const isCorrect = option.id === currentQuiz.correctOptionId;
    
    // Update attempts
    setQuizAttempts(prev => ({
      ...prev,
      [currentQuiz.id]: (prev[currentQuiz.id] || 0) + 1
    }));

    // Update status
    setQuizStatus(prev => ({
      ...prev,
      [currentQuiz.id]: {
        answered: true,
        selectedId: option.id,
        isCorrect
      }
    }));

    if (isCorrect) {
      setTeacherExpression('happy');
      sounds.playSuccess();
    } else {
      setTeacherExpression('sorry');
      sounds.playError();
    }
  };

  // 1단계: 복합 문제 중 바깥 부모 블록 선택 핸들러
  const handleSelectParentBlock = (option: QuizOption) => {
    if (status.answered && status.isCorrect) return;
    triggerClick();

    const isCorrectParent = option.id === currentQuiz.correctOptionId;

    if (isCorrectParent) {
      setSelectedParentId(option.id);
      setSelectedChildId(null); // clear any previous child selection
      setTeacherExpression('happy');
      sounds.playSuccess();
    } else {
      setSelectedParentId(option.id);
      setQuizAttempts(prev => ({
        ...prev,
        [currentQuiz.id]: (prev[currentQuiz.id] || 0) + 1
      }));

      setQuizStatus(prev => ({
        ...prev,
        [currentQuiz.id]: {
          answered: true, // triggers feedback box
          selectedId: option.id,
          isCorrect: false
        }
      }));
      setTeacherExpression('sorry');
      sounds.playError();
    }
  };

  // 2단계: 복합 문제 중 내부 자식 블록(알맹이) 선택 핸들러
  const handleSelectChildBlock = (option: QuizOption) => {
    if (status.answered && status.isCorrect) return;
    triggerClick();

    const isCorrectChild = option.id === currentQuiz.correctOptionId;

    if (isCorrectChild) {
      setSelectedChildId(option.id);
      setQuizAttempts(prev => ({
        ...prev,
        [currentQuiz.id]: (prev[currentQuiz.id] || 0) + 1
      }));

      setQuizStatus(prev => ({
        ...prev,
        [currentQuiz.id]: {
          answered: true,
          selectedId: option.id,
          isCorrect: true
        }
      }));
      setTeacherExpression('happy');
      sounds.playSuccess();
    } else {
      setSelectedChildId(option.id);
      setQuizAttempts(prev => ({
        ...prev,
        [currentQuiz.id]: (prev[currentQuiz.id] || 0) + 1
      }));

      setQuizStatus(prev => ({
        ...prev,
        [currentQuiz.id]: {
          answered: true,
          selectedId: option.id,
          isCorrect: false
        }
      }));
      setTeacherExpression('sorry');
      sounds.playError();
    }
  };

  const handleResetQuiz = () => {
    triggerClick();
    setTeacherExpression('think');
    setSelectedParentId(null);
    setSelectedChildId(null);
    setQuizStatus(prev => ({
      ...prev,
      [currentQuiz.id]: {
        answered: false,
        selectedId: null,
        isCorrect: false
      }
    }));
  };

  const handleNextQuiz = () => {
    triggerClick();
    setTeacherExpression('normal');
    setSelectedParentId(null);
    setSelectedChildId(null);
    if (currentQuizIdx < quizzes.length - 1) {
      setCurrentQuizIdx(prev => prev + 1);
    }
  };

  const handleJumpToQuiz = (idx: number) => {
    if (isLevelLocked(idx)) return;
    triggerClick();
    setTeacherExpression('normal');
    setSelectedParentId(null);
    setSelectedChildId(null);
    setCurrentQuizIdx(idx);
  };

  const isLevelLocked = (idx: number): boolean => {
    let startIdx = 0;
    if (idx >= 6 && idx < 12) {
      startIdx = 6;
    } else if (idx >= 12) {
      startIdx = 12;
    }
    for (let p = startIdx; p < idx; p++) {
      if (!quizStatus[quizzes[p].id]?.isCorrect) {
        return true;
      }
    }
    return false;
  };

  // Check if graduation is reached
  const allSolved = quizzes.every(q => quizStatus[q.id]?.isCorrect === true);
  
  const handleGraduationReset = () => {
    triggerClick();
    setUserName('');
    setIsRegistered(false);
    setCurrentQuizIdx(0);
    setQuizAttempts({});
    setTeacherExpression('normal');
    setSelectedParentId(null);
    setSelectedChildId(null);
    setSelectedDifficulty('하');
    setDifficultyFilter('전체');
    
    const initial: Record<string, { answered: boolean, selectedId: string | null, isCorrect: boolean }> = {};
    quizzes.forEach(q => {
      initial[q.id] = { answered: false, selectedId: null, isCorrect: false };
    });
    setQuizStatus(initial);
  };

  // Get total attempts made
  const totalAttempts = (Object.values(quizAttempts) as number[]).reduce((acc: number, curr: number) => acc + curr, 0);

  // Expression SVGs / emojis of Entrybot Teacher
  const renderTeacherAvatar = () => {
    switch (teacherExpression) {
      case 'happy':
        return (
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center bg-emerald-50 rounded-full border-4 border-emerald-400 p-2 shadow-md animate-bounce">
            <TurtleCharacter size={68} rotation={15} isMoving={true} />
            <div className="absolute -top-1 -right-1 text-xl text-amber-500 font-bold animate-ping">✨</div>
            <div className="absolute -bottom-1.5 bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold shadow-sm whitespace-nowrap">
              최고 정답이야! 🐢🎉
            </div>
          </div>
        );
      case 'sorry':
        return (
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center bg-rose-50 rounded-full border-4 border-rose-300 p-2 shadow-md">
            <TurtleCharacter size={68} rotation={-15} />
            <div className="absolute top-0 right-0 text-md font-bold bg-rose-500 text-white w-6 h-6 flex items-center justify-center rounded-full animate-bounce shrink-0 shadow-sm">💦</div>
            <div className="absolute -bottom-1.5 bg-rose-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold shadow-sm whitespace-nowrap">
              아장 힌트 찬스! 🐢💡
            </div>
          </div>
        );
      case 'think':
        return (
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center bg-cyan-50 rounded-full border-4 border-cyan-300 p-2 shadow-md">
            <TurtleCharacter size={68} rotation={0} />
            <div className="absolute top-1 -right-1 text-xs font-bold bg-cyan-500 text-white px-1.5 py-0.5 rounded-full animate-pulse shadow-sm">💭</div>
            <div className="absolute -bottom-1.5 bg-cyan-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold shadow-sm whitespace-nowrap">
              음... 고민 중이야! 🐢
            </div>
          </div>
        );
      case 'normal':
      default:
        return (
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center bg-teal-50 rounded-full border-4 border-teal-300 p-2 shadow-md hover:scale-105 transition-all">
            <TurtleCharacter size={68} rotation={0} />
            <div className="absolute -bottom-1.5 bg-teal-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold shadow-sm whitespace-nowrap">
              단짝 코코와 출발! 🐢💬
            </div>
          </div>
        );
    }
  };

  // Renders beautiful, interactive mini illustration stage to let kids visualize the quiz scenario in action!
  const renderQuizIllustration = () => {
    const isCorrect = status.answered && status.isCorrect;
    
    switch (currentQuiz.id) {
      case 'quiz-1': // 시작 신호 보내기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            {/* Start Line Track */}
            <div className="w-4/5 h-1.5 bg-slate-700 rounded-full absolute bottom-8" />
            
            {/* Finish flag */}
            <div className="absolute right-10 bottom-8 flex flex-col items-center">
              <span className="text-xl">🏁</span>
              <div className="w-1 h-6 bg-slate-500" />
            </div>

            {/* Entrybot Avatar */}
            <motion.div
              animate={isCorrect ? { x: [0, 80], rotate: [0, -10, 10, -10, 0] } : {}}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
              className="absolute left-10 bottom-8 flex flex-col items-center"
            >
              <AnimatePresence>
                {isCorrect && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-lg mb-1 shadow-md animate-bounce"
                  >
                    START! ▶
                  </motion.div>
                )}
              </AnimatePresence>
              <TurtleCharacter size={48} rotation={isCorrect ? 90 : 0} isMoving={isCorrect} />
            </motion.div>

            {!isCorrect ? (
              <div className="text-[11px] text-amber-400 font-bold bg-amber-950/40 px-2.5 py-1 rounded-full animate-pulse border border-amber-950">
                시작 신호 대기 중... 💤
              </div>
            ) : (
              <div className="text-[11px] text-emerald-400 font-bold bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-950">
                출발 신호 인식 성공! 🚀
              </div>
            )}
          </div>
        );

      case 'quiz-2': // 아래쪽으로 고개 돌리기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            {/* Compass Compass dial */}
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center relative bg-slate-950">
              <div className="absolute text-[9px] text-slate-500 top-1 font-bold">북</div>
              <div className="absolute text-[9px] text-slate-500 right-1 font-bold">0도</div>
              <div className="absolute text-[9px] text-slate-500 bottom-1 font-bold">180도 (남)</div>
              <div className="absolute text-[9px] text-slate-500 left-1 font-bold font-mono">가로</div>

              {/* Aiming arrow */}
              <motion.div
                animate={{ rotate: isCorrect ? 180 : 0 }}
                transition={{ type: 'spring', damping: 14 }}
                className="w-1.5 h-16 bg-gradient-to-t from-rose-500 to-amber-400 rounded-full relative"
                style={{ transformOrigin: 'center center' }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-rose-500 rotate-45 transform" />
              </motion.div>
              
              {/* Turtle right in the center pivot */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <TurtleCharacter size={40} rotation={isCorrect ? 180 : 0} />
              </div>
            </div>

            <div className="mt-2 text-[10px] text-slate-300 font-medium text-center">
              {isCorrect ? (
                <span className="text-emerald-400 font-bold">남쪽(아래쪽 180도) 조준 정렬! 🎯</span>
              ) : (
                <span className="text-amber-300 font-bold">바른 방향 조율이 필요해요! 🧭</span>
              )}
            </div>
          </div>
        );

      case 'quiz-3': // 마법 인사
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="relative flex flex-col items-center">
              <AnimatePresence>
                {isCorrect && (
                  <motion.div
                    initial={{ scale: 0, y: 10, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="absolute -top-12 bg-white text-slate-900 font-extrabold text-[12px] px-3 py-1.5 rounded-2xl border-2 border-emerald-400 whitespace-nowrap shadow-lg flex items-center gap-1"
                  >
                    💬 "안녕!" (2초 동안)
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div 
                animate={isCorrect ? { scale: [1, 1.1, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <TurtleCharacter size={48} isMoving={isCorrect} />
              </motion.div>
            </div>

            <div className="mt-3 text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-emerald-400 font-bold">대화 상자 송출 이펙트 발동! ⭐</span>
              ) : (
                <span>말뭉치 신호를 연결해 주세요.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-4': // 마우스 클릭 감지
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="flex items-center gap-6">
              {/* Virtual Cursor */}
              <motion.div
                animate={isCorrect ? { scale: [1, 0.8, 1], y: [0, 5, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className={`p-1.5 rounded-full ${isCorrect ? 'bg-amber-400 text-slate-950 text-xs font-bold animate-ping' : 'bg-slate-700 text-slate-400'}`}
              >
                🖱️ CLICK!
              </motion.div>

              {/* Character jumping up upon click */}
              <motion.div
                animate={isCorrect ? { y: [0, -25, 0], rotate: [0, 15, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.2 }}
              >
                <TurtleCharacter size={48} isMoving={isCorrect} />
              </motion.div>
            </div>

            <div className="mt-2 text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-emerald-400 font-bold">마우스 클릭 리액션 연동 중! ⚡</span>
              ) : (
                <span>클릭 신호 대기 중입니다.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-5': // 소리 재생하기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="relative flex items-center justify-center">
              <TurtleCharacter size={48} isMoving={isCorrect} />
              {isCorrect && (
                <>
                  <motion.span
                    animate={{ y: [-10, -35], x: [0, -20], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="absolute text-xl font-bold text-rose-400 select-none"
                  >
                    🎵
                  </motion.span>
                  <motion.span
                    animate={{ y: [-15, -40], x: [0, 20], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                    className="absolute text-xl font-bold text-amber-300 select-none"
                  >
                    🎶
                  </motion.span>
                  <motion.div
                    animate={{ scale: [0.8, 1.2, 0.8] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="absolute w-12 h-12 rounded-full border-4 border-rose-500/30 -z-0"
                  />
                </>
              )}
            </div>

            <div className="mt-2 text-[10px] text-center font-medium">
              {isCorrect ? (
                <span className="text-rose-400 font-extrabold animate-pulse">실로폰 소리 연주 중 🎶🔊</span>
              ) : (
                <span className="text-slate-500">스피커 음소거 상태 🔇</span>
              )}
            </div>
          </div>
        );

      case 'quiz-6': // 모양 숨기기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="relative">
              <motion.div
                animate={isCorrect ? { opacity: [1, 0.1, 1], scale: [1, 0.8, 1] } : { opacity: 1 }}
                transition={{ repeat: Infinity, duration: 2.5 }}
              >
                <TurtleCharacter size={48} isMoving={isCorrect} />
              </motion.div>
              {isCorrect && (
                <motion.div 
                  animate={{ scale: [0.5, 1.5, 0.5], opacity: [0, 0.8, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="absolute -inset-2 rounded-full bg-cyan-400/40 blur-md"
                />
              )}
            </div>

            <div className="mt-2 text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-cyan-400 font-bold">투명 닌자 망토 가동! (숨김 상태) 👻</span>
              ) : (
                <span>캐릭터가 뚜렷이 보여요.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-7': // 10걸음 수월하게 반복하기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            {/* Vertical foot steps runway */}
            <div className="w-10 h-28 border-x border-slate-800 relative bg-slate-950 flex flex-col justify-between py-1 rounded">
              {[1, 2, 3, 4, 5, 6].map((step) => (
                <motion.div
                  key={step}
                  animate={isCorrect ? { opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] } : {}}
                  transition={{ repeat: Infinity, duration: 1.2, delay: step * 0.15 }}
                  className={`mx-auto text-[10px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center ${isCorrect ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500'}`}
                >
                  🐾
                </motion.div>
              ))}
            </div>

            <div className="mt-2 text-[10px] text-slate-300 font-semibold">
              {isCorrect ? (
                <span className="text-emerald-400">10번 반복 자동 질주 중! 🔄⚡</span>
              ) : (
                <span className="text-slate-400">하나씩 수동 걸음 대기... 👣</span>
              )}
            </div>
          </div>
        );

      case 'quiz-8': // 성벽 충돌 위험 감지
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-between px-6 border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            {/* Walking Character */}
            <motion.div
              animate={isCorrect ? { x: [0, 50, 50, 0] } : { x: [0, 12, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="relative flex flex-col items-center"
            >
              <AnimatePresence>
                {isCorrect && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -top-6 bg-red-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded border border-red-400 whitespace-nowrap shadow animate-pulse animate-bounce"
                  >
                    성벽 부딪힘 감지!! 아야! 💥
                  </motion.div>
                )}
              </AnimatePresence>
              <TurtleCharacter size={48} rotation={isCorrect ? 90 : 0} isMoving={isCorrect} />
            </motion.div>

            {/* Giant Rigid barrier wall */}
            <div className="w-5 h-20 bg-gradient-to-b from-slate-600 to-slate-800 rounded-lg border-2 border-slate-500 flex items-center justify-center relative">
              <div className="w-full h-0.5 bg-slate-500 my-0.5" />
              {isCorrect && (
                <div className="absolute -left-2 w-3 h-3 rounded-full bg-red-500 animate-ping" />
              )}
            </div>
          </div>
        );

      case 'quiz-9': // 2번 반복 수축 율동
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="relative">
              <motion.span
                animate={isCorrect ? { scale: [1, 1.4, 1, 0.75, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                className="text-5xl block select-none"
              >
                🎁
              </motion.span>
              {isCorrect && (
                <div className="absolute -top-3 -right-3 text-lg animate-bounce">💖</div>
              )}
            </div>

            <div className="mt-3 text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-amber-400 font-bold">2회 주기적 수축팽창 가동 완료! ⚙️</span>
              ) : (
                <span>맥박 수치 반복을 제어해 주세요.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-10': // 마우스 포인터 자석 고양이
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            {/* Virtual mouse trajectory chasing */}
            <div className="w-full h-24 relative">
              {/* Mouse target */}
              <motion.div
                animate={{ x: [20, 120, 20], y: [10, 40, 10] }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                className="absolute text-xl z-20"
              >
                🖱️
              </motion.div>

              {/* Bot following closely */}
              <motion.div
                animate={isCorrect ? { x: [20, 120, 20], y: [10, 40, 10] } : { x: 74, y: 25 }}
                transition={isCorrect ? { repeat: Infinity, duration: 4, ease: "linear" } : {}}
                className="absolute z-10"
              >
                <TurtleCharacter size={48} rotation={isCorrect ? 45 : 0} isMoving={isCorrect} />
              </motion.div>
            </div>

            <div className="text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-emerald-400 font-extrabold">쥐를 쫓는 고양이 추적 오토! 🔄🚀</span>
              ) : (
                <span>마우스와 캐릭터가 분리되어 있습니다.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-11': // 아침/밤 이중 분기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>
            
            <div className="flex gap-8 items-center">
              {/* Sun Moon Toggle wheel */}
              <motion.div
                animate={{ rotate: isCorrect ? 360 : 0 }}
                transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                className="w-14 h-14 rounded-full border border-slate-700 flex items-center justify-between p-1 bg-slate-950 relative"
              >
                <span className="text-lg">☀️</span>
                <span className="text-lg">🌙</span>
              </motion.div>

              {/* Talking depending on time */}
              <div className="flex flex-col items-start gap-1">
                <div className="text-[10px] py-0.5 px-1.5 font-mono bg-slate-800 text-slate-350 rounded">
                  {isCorrect ? "2경로 시간 분기 중" : "분기 판단 대기"}
                </div>
                {isCorrect ? (
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-xs font-bold text-amber-300"
                  >
                    🌅 "좋은 아침!" / 🌃 "잘 자요!"
                  </motion.div>
                ) : (
                  <span className="text-xs text-slate-500 font-semibold">인사 통로가 고장났어요</span>
                )}
              </div>
            </div>
          </div>
        );

      case 'quiz-12': // 파란 신호등 대기
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            <div className="flex items-center gap-6">
              {/* Signal lantern */}
              <div className="flex flex-col gap-1 p-1.5 bg-slate-950 rounded-full border border-slate-700">
                <div className={`w-3.5 h-3.5 rounded-full ${isCorrect ? 'bg-slate-800' : 'bg-red-500 animate-pulse'}`} />
                <div className={`w-3.5 h-3.5 rounded-full ${isCorrect ? 'bg-emerald-500 animate-pulse' : 'bg-slate-800'}`} />
              </div>

              {/* Police car */}
              <motion.div
                animate={isCorrect ? { x: [-10, 45], rotate: [0, 3, 0] } : {}}
                transition={{ type: "spring", stiffness: 100 }}
              >
                <TurtleCharacter size={44} rotation={90} isMoving={isCorrect} />
              </motion.div>
            </div>

            <span className="text-[10px] font-mono mt-3 text-slate-400">
              {isCorrect ? "신호 승인 완료! 기분 좋은 발진 🟢" : "빨간불 정지 신호로 가로막힘 🛑"}
            </span>
          </div>
        );

      case 'quiz-13': // 스페이스 키 홀딩 벌룸 벌크업
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            {/* Animated spacebar visualization */}
            <div className="flex gap-2 items-center mb-1 bg-slate-950 p-2 rounded-xl">
              <span className="text-[10px] font-mono text-slate-400">키보드 감시:</span>
              <motion.div
                animate={isCorrect ? { scale: [1, 0.9, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1 }}
                className={`px-4 py-1 text-[10px] font-bold font-mono rounded border ${isCorrect ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-850 text-slate-500 border-slate-700'}`}
              >
                [ SPACE BAR ]
              </motion.div>
            </div>

            {/* Character scaling up and down */}
            <motion.div
              animate={isCorrect ? { scale: [1, 1.6, 1], rotate: [0, 5, -5, 0] } : { scale: 0.95 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="relative"
            >
              {isCorrect && (
                <div className="absolute -inset-2 bg-amber-500/20 rounded-full blur-md animate-pulse" />
              )}
              <TurtleCharacter size={44} isMoving={isCorrect} />
            </motion.div>

            <span className="text-[9px] text-slate-400 font-mono mt-1">
              {isCorrect ? '스페이스 단추 홀딩 인식 중! ⚡' : '스페이스 터치를 기다리고 있어요...'}
            </span>
          </div>
        );

      case 'quiz-14': // 게임 오버 순차 해결사
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            <div className="flex items-center gap-6">
              {/* Falling Boss Missile */}
              <motion.span
                animate={{ y: [-40, 10, 10, -40] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeOut' }}
                className="text-3xl select-none"
              >
                🚀
              </motion.span>

              {/* Hurting Character */}
              <div className="relative">
                <AnimatePresence>
                  {isCorrect && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute -top-6 -left-4 bg-rose-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded shadow whitespace-nowrap animate-bounce"
                    >
                      "게임 오버!" (2초간 말하기)
                    </motion.div>
                  )}
                </AnimatePresence>
                <TurtleCharacter size={44} rotation={isCorrect ? 180 : 0} />
              </div>
            </div>

            {isCorrect && (
              <div className="mt-3 text-[10px] text-rose-400 font-bold bg-rose-950/40 px-2 py-0.5 rounded border border-rose-900/60 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                정지 신호 완료!
              </div>
            )}
          </div>
        );

      case 'quiz-15': // 늑대인간 보름달 변신
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            <div className="flex items-center gap-6">
              <div className="text-center bg-slate-950 p-2 rounded border border-slate-800">
                <span className="block text-[10px] text-slate-400">환경등</span>
                <span className="text-xl">{isCorrect ? "🌙 밤" : "☀️ 낮"}</span>
              </div>

              {/* Transforming avatar */}
              <div className="relative flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isCorrect ? 'magic-turtle' : 'normal-turtle'}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                  >
                    <TurtleCharacter 
                      size={48} 
                      className={isCorrect ? "filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)] hue-rotate-120 saturate-200" : ""} 
                      isMoving={isCorrect}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <span className="mt-3 text-[10px] font-mono text-slate-300">
              {isCorrect ? "달빛 감지! 늑대로 보름달 대변신 성공!" : "보름달 환경 센서를 꽂아주세요."}
            </span>
          </div>
        );

      case 'quiz-16': // 황금주화 획득과 점수 변수
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            {/* Score header display */}
            <div className="bg-slate-950 px-3 py-1 rounded border border-slate-800 flex gap-2 mb-2 items-center">
              <span className="text-[10px] font-bold text-amber-500 font-mono">🏆 내 점수 변수:</span>
              <motion.span
                key={isCorrect ? 'activated-score' : 'static'}
                animate={isCorrect ? { scale: [1, 1.4, 1] } : {}}
                className="text-xs font-mono font-bold text-white"
              >
                {isCorrect ? "+2 점" : "0 점"}
              </motion.span>
            </div>

            <div className="flex gap-4 items-center">
              <TurtleCharacter size={44} isMoving={isCorrect} />
              <motion.span
                animate={isCorrect ? { x: [40, -10], opacity: [1, 0, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-xl"
              >
                🪙
              </motion.span>
            </div>
          </div>
        );

      case 'quiz-17': // 복제본 유령 부하 빌드
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            <div className="flex gap-3 justify-center items-center">
              <TurtleCharacter size={44} />
              {/* Cloning ghost army spawning and dissipating */}
              <AnimatePresence>
                <div className="flex gap-2 relative">
                  {[1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={isCorrect ? { opacity: [0, 0.9, 0], scale: [0.5, 1, 0.5], x: [0, 50] } : { opacity: 0.1 }}
                      transition={{ repeat: Infinity, duration: 2, delay: i * 0.8 }}
                    >
                      <TurtleCharacter size={34} className="opacity-50" isMoving={true} />
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </div>

            <div className="mt-2 text-[10px] text-slate-400">
              {isCorrect ? (
                <span className="text-emerald-400 font-bold">복제 생성 후 임무 교대로 자동 수동 삭제 🔄</span>
              ) : (
                <span>분신 유령의 끝자락이 고장났어요.</span>
              )}
            </div>
          </div>
        );

      case 'quiz-18': // 화면 끝에 닿으면 튕기며 댄스 댄스
        return (
          <div className="w-full h-40 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-between px-4 border border-slate-700/80 shadow-md">
            <div className="absolute top-2 left-2 bg-slate-800/80 text-[10px] font-bold text-slate-400 px-2 py-0.5 rounded-md">실시간 시뮬레이션</div>

            <div className="w-full h-24 border border-slate-800 rounded bg-slate-950 relative flex items-center overflow-hidden">
              <div className="absolute left-0 bottom-0 top-0 w-1.5 bg-rose-500" />
              <div className="absolute right-0 bottom-0 top-0 w-1.5 bg-rose-500" />

              {/* Dancing moving bouncing bot */}
              <motion.div
                animate={isCorrect ? { x: [10, 150, 10] } : { x: 70 }}
                transition={{ repeat: Infinity, duration: 3.5, ease: "linear" }}
              >
                <motion.div
                  animate={isCorrect ? { rotate: [0, 20, -20, 0] } : {}}
                  transition={{ repeat: Infinity, duration: 0.4 }}
                >
                  <TurtleCharacter size={44} rotation={isCorrect ? 90 : 0} isMoving={isCorrect} />
                </motion.div>
              </motion.div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };


  // Welcome / Register screen
  if (!isRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-100 via-teal-50 to-amber-50 flex items-center justify-center p-4 md:p-8 relative overflow-hidden" id="welcome-screen">
        {/* Floating Bubble background particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
          <div className="absolute top-10 left-[10%] w-16 h-16 rounded-full bg-teal-200 blur-md animate-pulse" />
          <div className="absolute top-40 right-[15%] w-24 h-24 rounded-full bg-amber-200 blur-lg animate-bounce" />
          <div className="absolute bottom-20 left-[20%] w-20 h-20 rounded-full bg-sky-200 blur-md animate-pulse" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-[40px] shadow-2xl overflow-hidden border-4 border-teal-300 p-6 md:p-10 text-center relative z-10"
        >
          {/* Cute header logo decorative area */}
          <div className="flex justify-center gap-4 items-center mb-4">
            <span className="p-3 bg-teal-100 rounded-3xl text-teal-700 animate-bounce">
              <Trophy className="w-10 h-10" />
            </span>
            <span className="text-3xl">🧩</span>
            <span className="p-3 bg-amber-100 rounded-3xl text-amber-600 animate-bounce delay-150">
              <Sparkles className="w-10 h-10" />
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight font-sans">
            신나는 엔트리 블록 세상! 🎒✨
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-3 leading-relaxed font-semibold max-w-lg mx-auto">
            안녕 친구야! 👋 이곳은 초등학교 5학년 실과 교과서에 꼭 맞는 코딩 비밀 수련원이야!<br />
            아래의 두 가지 비밀 탐험 지도 중 마음에 드는 곳으로 출발할 수 있어!
          </p>

          {/* TWO MODES EXPLANATION CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-left">
            <div className="bg-gradient-to-br from-teal-50 to-white border-2 border-teal-200 p-4 rounded-3xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-lg">🗺️</span>
                <h3 className="font-extrabold text-sm text-teal-800">18단계 실력 모험 코스</h3>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                초등 실과 기초부터 중첩 반복, 조건감지 기법까지 18개 특수 미션이 준비되어 있어! 차근차근 도장을 깨며 실력을 키워보자!  
              </p>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-white border-2 border-amber-200 p-4 rounded-3xl animate-pulse">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-lg">🐢</span>
                <h3 className="font-extrabold text-sm text-amber-800">코코의 실시간 AI 코딩 탐험실</h3>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                친절한 거북이 탐험가 **'코코'**가 친구가 고른 난이도와 실력에 딱 맞춰 무한한 실시간 맞춤 퀴즈를 직접 발급해 줘!
              </p>
            </div>
          </div>

          {/* Prompt informing they can switch any time in high contrast */}
          <div className="mt-4 bg-sky-50 border border-sky-200 rounded-2xl py-2 px-4 inline-flex items-center gap-2">
            <span className="text-[10px] bg-sky-500 text-white px-2 py-0.5 rounded-full font-bold">꿀팁!</span>
            <span className="text-[11px] text-sky-850 font-bold">교실 모드 전환 버튼을 통해 언제든 두 가지 방식을 맘대로 바꿔가며 배울 수 있어! 🔄</span>
          </div>

          <form onSubmit={handleRegister} className="mt-6 space-y-5">
            <div className="text-left space-y-2">
              <label htmlFor="username-input" className="block text-xs font-black text-slate-600 tracking-wider uppercase pl-1">
                🧑‍💻 내 멋진 모험가 별명 지어주기
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="username-input"
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="예: 백점만점 코더 (비우면 귀여운 기본이름으로 지정)"
                  maxLength={14}
                  className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-slate-700 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 focus:bg-white focus:border-teal-400 transition"
                />
              </div>
            </div>

            {/* School level Difficulty Selection Grid */}
            <div className="text-left space-y-2">
              <label className="block text-xs font-black text-slate-600 tracking-wider uppercase pl-1">
                🎒 처음 시작할 난이도 골라주기
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['하', '중', '상'] as const).map((diff) => {
                  const isSel = selectedDifficulty === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => { triggerClick(); setSelectedDifficulty(diff); }}
                      className={`
                        pt-3 pb-2.5 rounded-2xl text-xs font-black tracking-wide transition-all border-2 cursor-pointer flex flex-col items-center justify-center
                        ${isSel 
                          ? 'bg-teal-500 text-white border-teal-600 shadow-md scale-102 font-black' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100/85'}
                      `}
                    >
                      <span className="block text-[15px] mb-0.5">
                        {diff === '하' ? '⭐ 5학년 기초' : diff === '중' ? '⚙️ 5학년 보통' : '🔥 5학년 도전'}
                      </span>
                      <span className={`text-[8.5px] block font-bold ${isSel ? 'text-teal-50/90' : 'text-slate-400 font-medium'}`}>
                        {diff === '하' ? '순차 전진' : diff === '중' ? '반복 흐름' : '선택 조건'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-black text-sm tracking-wide shadow-lg shadow-teal-500/20 cursor-pointer active:scale-98 transition flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              <Play className="w-4 h-4 fill-current" />
              코딩 모험 세계로 대출발! 🚀
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-slate-400 font-semibold">
            <span>🎒 교육부 5학년 실과 교과 완벽 수록</span>
            <span>•</span>
            <span>🤖 인공지능 실시간 오답 비계 힌트</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // Graduation Congratulations Certificate Screen
  if (allSolved) {
    sounds.playWin();
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6 relative" id="graduation-screen">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl border-8 border-double border-amber-300 p-8 md:p-12 relative overflow-hidden text-center z-10"
        >
          {/* Confetti Decorative Accents */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
            <span className="absolute top-10 left-10 text-4xl animate-bounce">⭐</span>
            <span className="absolute top-24 right-16 text-3xl animate-pulse">✨</span>
            <span className="absolute bottom-12 left-16 text-5xl animate-spin">🎓</span>
            <span className="absolute bottom-24 right-12 text-4xl animate-bounce">🎈</span>
          </div>

          <div className="mx-auto w-24 h-24 flex items-center justify-center bg-amber-50 rounded-full border-4 border-amber-400 p-3 mb-6">
            <GraduationCap className="w-16 h-16 text-amber-500" />
          </div>

          <h1 className="text-xl font-bold tracking-widest text-amber-700 font-serif">
            소프트웨어 교육 이수 수료증
          </h1>
          <h2 className="text-3xl font-extrabold text-slate-800 mt-2 font-sans">
            엔트리 블록 코딩 수료증 🏆
          </h2>

          <div className="my-8 text-slate-700 space-y-4 max-w-md mx-auto text-center border-t border-b border-dashed border-slate-200 py-6">
            <p className="text-lg font-semibold text-slate-800 leading-relaxed">
              이름: <span className="text-teal-600 underline decoration-2 underline-offset-4">{userName || '귀여운 5학년 개발자'}</span> 어린이
            </p>
            <p className="text-xs leading-relaxed text-slate-500 font-medium">
              위 어린이는 초등학교 5학년 실과 교과의 핵심 개념인 **[시작], [움직임], [흐름 반복], [조건 감지 판단], [복합 중첩 조립]** 상황별 블록 선택 미션을 아주 훌륭하고 끈기 있게 완수하였습니다. 
              <br />
              <span className="mt-2 block font-semibold text-slate-700">총 시도 횟수: {totalAttempts}회 만에 올클리어! 🎖️</span>
            </p>
            <p className="text-xs font-semibold text-slate-400">
              이에 에듀 코딩 나라의 이름으로 훌륭한 '보람찬 코더' 수료증을 정성껏 수여합니다.
            </p>
            <p className="text-sm font-extrabold text-teal-600 bg-teal-50 px-4 py-3.5 rounded-2xl border border-teal-100 shadow-sm leading-relaxed">
              🎉 엔트리 블록에 대한 내용을 잘 이해하였어요! 이제 주변 문제를 해결하는 프로그램을 만들어볼까요?
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
            <button
              onClick={handleGraduationReset}
              className="px-6 py-3.5 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-bold text-sm tracking-wide shadow-md active:scale-95 transition cursor-pointer flex-1 flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              처음부터 다시 도전!
            </button>
            <button
              onClick={() => { sounds.playClick(); setShowShareToast(true); }}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-bold text-sm tracking-wide shadow-md active:scale-95 transition cursor-pointer flex-1 flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              자랑하기 💬
            </button>
          </div>

          {/* Sweet signature from Entrybot Teacher */}
          <div className="mt-8 text-xs font-bold text-slate-400">
            친절한 엔트리 봇 선생님 드림 👨‍🏫✍️
          </div>
        </motion.div>

        {/* Custom non-modal-block modern popup overlay */}
        <AnimatePresence>
          {showShareToast && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
            >
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 text-center relative">
                <span className="text-4xl block mb-3">📸❤️</span>
                <h3 className="text-lg font-extrabold text-slate-800">선생님과 친구들에게 수료증을 자랑해요!</h3>
                <p className="text-xs text-slate-500 mt-2 mb-5 leading-relaxed font-semibold">
                  화면을 캡처(스마트폰 스크린샷 또는 컴퓨터 화면 찰칵)해서 카카오톡, 밴드, 혹은 학교 과제 게시판에 올려 보세요! 부모님께 멋진 하루 성과로 공유하기 아주 좋아요!
                </p>
                <button
                  onClick={() => { sounds.playClick(); setShowShareToast(false); }}
                  className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-2xl font-bold text-xs tracking-wide shadow-lg active:scale-98 transition cursor-pointer"
                >
                  확인했어요! 🌟
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Top Banner Navigation bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 px-4 py-3 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-600" />
          <h1 className="font-bold text-md tracking-tight text-slate-800">
            엔트리(Entry) 상황 맞춤 코딩 교실 🧩
          </h1>
          <span className="hidden sm:inline bg-teal-100 text-teal-800 font-semibold text-[10px] px-2 py-0.5 rounded-full">
            초등 5학년 SW 수준
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">
            반가워요, <strong className="text-slate-800 font-extrabold">{userName}</strong> 어린이!
          </span>

          {/* AI Helper toggle button */}
          <button
            onClick={() => { triggerClick(); setIsAiSidebarOpen(prev => !prev); }}
            className={`
              flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer
              ${
                isAiSidebarOpen
                  ? 'bg-amber-100 text-amber-800 border-2 border-amber-300 shadow-inner'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold shadow-sm'
              }
            `}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>선생님께 코딩 질문하기! 👨‍🏫</span>
          </button>
        </div>
      </header>

      {/* Mode Switcher Buttons - Extra conspicuous, cute and sparkling for 5th graders */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-b-6 border-amber-400 text-white px-4 md:px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-5 shadow-2xl relative" id="mode-switcher-bar">
        
        {/* Playful notification tags */}
        <div className="flex items-center gap-3.5 max-w-xl">
          <div className="relative flex-shrink-0">
            <span className="absolute -inset-1.5 rounded-full bg-amber-400 animate-ping opacity-60" />
            <span className="w-10 h-10 rounded-full bg-amber-400 relative flex items-center justify-center border-2 border-white shadow-md">
              <span className="text-sm text-slate-950 font-black">📢</span>
            </span>
          </div>
          <div>
            <span className="text-[11px] md:text-sm font-black text-slate-100 flex items-center gap-1.5">
              <span>🌈 안녕, <strong className="text-teal-300 font-extrabold underline decoration-2 underline-offset-2">{userName || '꼬마 개발자'}</strong> 친구! 어디로 탐험을 떠날까?</span>
            </span>
            <p className="text-[10px] md:text-xs text-amber-200/90 font-bold mt-1 leading-normal">
              💡 두 모드를 자유롭게 왔다 갔다 배울 수 있어! 마음에 드는 교실 단추를 꾹 눌러봐!
            </p>
          </div>
        </div>

        {/* Thick, Conspicuous, Dramatic Dual Toggle Pill with cute arrows */}
        <div className="flex flex-col sm:flex-row bg-slate-950/80 p-2.5 rounded-3xl border-4 border-slate-750 gap-2.5 w-full lg:w-auto shadow-inner relative">
          
          {/* Neon Floating indicator helper */}
          <span className="hidden sm:inline absolute -top-4 -left-3 bg-red-500 text-white text-[9.5px] font-black px-2 py-0.5 rounded-full border border-white rotate-[-6deg] shadow-lg animate-bounce select-none">
            👈 교실 요기서 변경해! 🔄
          </span>

          <button
            onClick={() => { sounds.playClick(); setClassroomMode('map'); }}
            className={`flex-1 lg:flex-initial px-6 py-3 text-xs font-black rounded-2xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 select-none transform hover:scale-[1.03] active:scale-95 ${
              classroomMode === 'map'
                ? 'bg-teal-500 text-white shadow-xl ring-4 ring-teal-400/40 border-b-4 border-teal-700 font-black'
                : 'bg-slate-855 text-slate-400 hover:bg-slate-750 hover:text-slate-200 border-b-4 border-transparent'
            }`}
          >
            <span className="text-sm">🗺️</span>
            <span className="tracking-tight">18단계 정규 모험 코스</span>
            {classroomMode === 'map' && <span className="text-[9px] bg-white text-teal-700 px-1.5 py-0.5 rounded-md font-black">선택됨</span>}
          </button>
          
          <button
            onClick={() => { sounds.playClick(); setClassroomMode('ai'); }}
            className={`flex-1 lg:flex-initial px-6 py-3 text-xs font-black rounded-2xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 select-none transform hover:scale-[1.03] active:scale-95 ${
              classroomMode === 'ai'
                ? 'bg-amber-400 text-slate-950 shadow-xl ring-4 ring-amber-305/50 border-b-4 border-amber-600 font-black'
                : 'bg-slate-855 text-slate-400 hover:bg-slate-755 hover:text-slate-200 border-b-4 border-transparent'
            }`}
          >
            <span className="text-sm animate-bounce">🐢</span>
            <span className="tracking-tight">코코의 실시간 AI 코딩 교실</span>
            {classroomMode === 'ai' ? (
              <span className="text-[9px] bg-slate-950 text-amber-400 px-1.5 py-0.5 rounded-md font-black">선택됨</span>
            ) : (
              <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md animate-pulse">무한AI</span>
            )}
          </button>
        </div>
      </div>

      {/* Level Selection Ribbon map */}
      {classroomMode === 'map' && (
        <section className="bg-white border-b border-slate-200 px-4 py-3 flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-2 border-b md:border-b-0 pb-2 md:pb-0 shrink-0">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest min-w-[70px]">
            난이도 탐험 🧭
          </span>
          <div className="flex gap-1">
            {(['전체', '하', '중', '상'] as const).map((filter) => {
              const isSel = difficultyFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => { triggerClick(); setDifficultyFilter(filter); }}
                  className={`
                    px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer border shrink-0
                    ${isSel 
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm' 
                      : 'bg-slate-100 text-slate-600 border-slate-200/50 hover:bg-slate-200'}
                  `}
                >
                  {filter === '전체' ? '🗺️ 전체' : filter === '하' ? '⭐ 하' : filter === '중' ? '⚙️ 중' : '🔥 상'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-1 select-none overflow-x-auto scrollbar-sm py-0.5">
          {quizzes
            .map((quiz, originalIdx) => ({ quiz, originalIdx }))
            .filter(({ quiz }) => difficultyFilter === '전체' || quiz.difficulty === difficultyFilter)
            .map(({ quiz, originalIdx }, mapIdx) => {
              const isCurrent = originalIdx === currentQuizIdx;
              const solveStat = quizStatus[quiz.id];
              
              const isLocked = isLevelLocked(originalIdx);
              return (
                <React.Fragment key={quiz.id}>
                  {mapIdx > 0 && <span className="text-slate-300 font-mono text-sm leading-none">•</span>}
                  <button
                    disabled={isLocked}
                    onClick={() => !isLocked && handleJumpToQuiz(originalIdx)}
                    className={`
                      px-3 py-1.5 rounded-xl text-xs font-bold tracking-tight transition flex items-center gap-1 shrink-0
                      ${
                        isLocked
                          ? 'bg-slate-100 text-slate-300 border border-slate-200/40 cursor-not-allowed opacity-60'
                          : isCurrent
                          ? 'bg-teal-500 text-white ring-2 ring-teal-200 cursor-pointer'
                          : solveStat?.isCorrect
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200/50 cursor-pointer'
                      }
                    `}
                  >
                    <span>Lvl {originalIdx + 1}</span>
                    {isLocked ? (
                      <span className="text-slate-400 text-[10px]">🔒</span>
                    ) : solveStat?.isCorrect ? (
                      <span className="text-emerald-650 text-[10px] font-bold">✔</span>
                    ) : (
                      <span className="text-slate-400 text-[10px] opacity-75">
                        {quiz.difficulty === '하' ? '⭐' : quiz.difficulty === '중' ? '⚙️' : '🔥'}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
        </div>
      </section>
      )}

      {/* Main Game workspace and Panels */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {classroomMode === 'ai' ? (
          <CocoAiRoom userName={userName} />
        ) : (
          /* Playable Content and options Area */
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          
          {/* Situation Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 md:p-6 flex flex-col xl:flex-row gap-5 items-stretch">
            
            {/* Teacher Avatar display */}
            <div className="flex-shrink-0 flex flex-col items-center justify-center gap-1 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 min-w-[120px]">
              {renderTeacherAvatar()}
              <div className="text-[10px] text-slate-400 font-mono font-bold mt-1">
                시도횟수: {attemptCount}회
              </div>
            </div>

            {/* Speaking Bubble & Text Target */}
            <div className="flex-1 flex flex-col justify-between space-y-3">
              <div className="bg-teal-50/50 rounded-2xl p-4 border border-teal-100 relative h-full flex flex-col justify-center">
                {/* Speaking bubble wedge */}
                <span className="text-[11px] font-bold text-teal-600 uppercase tracking-widest block mb-1.5">
                  질문 상황 ({currentQuiz.difficulty} 난이도)
                </span>
                <p className="text-xs md:text-sm text-slate-800 leading-relaxed font-semibold">
                  {currentQuiz.situation}
                </p>
              </div>

              {/* Goal statement */}
              <div className="flex items-start gap-2 text-xs bg-amber-50 text-amber-900 px-3.5 py-2.5 rounded-xl border border-amber-100">
                <span className="font-bold shrink-0 text-amber-700 bg-amber-200 px-1.5 py-0.5 rounded text-[10px]">목표</span>
                <span className="font-medium">{currentQuiz.goal}</span>
              </div>
            </div>

            {/* Visual Real-time Illustration Stage */}
            <div className="w-full xl:w-72 flex-shrink-0 flex flex-col justify-center">
              {renderQuizIllustration()}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Left Box: Blocks Palette Options */}
            <div className="bg-white rounded-3xl border border-slate-200/95 shadow-sm p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-teal-500 block" />
                  <h3 className="font-bold text-xs text-slate-700 tracking-tight">
                    {isNestingQuiz && !status.isCorrect ? (
                      selectedParentId !== currentQuiz.correctOptionId ? (
                        <span className="text-teal-600">🧩 [1단계] 바깥 흐름 상자 고르기</span>
                      ) : (
                        <span className="text-amber-500">🎯 [2단계] 안쪽 동작 조각 끼우기</span>
                      )
                    ) : (
                      <span>알맞은 엔트리 블록 고르기</span>
                    )}
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                  {isNestingQuiz && !status.isCorrect ? (
                    selectedParentId !== currentQuiz.correctOptionId ? "1/2 단계 조립 중" : "2/2 단계 조립 중"
                  ) : (
                    "클릭해서 정답 선택"
                  )}
                </span>
              </div>

              <div className="space-y-4">
                {/* --- [이중 중첩 조립 형태일 때] --- */}
                {isNestingQuiz && !status.isCorrect ? (
                  /* 1 단계: 바깥쪽 부모 제어 블록만 고르게 하기 */
                  selectedParentId !== currentQuiz.correctOptionId ? (
                    currentQuiz.options.map((opt) => {
                      const isSelected = selectedParentId === opt.id;
                      const showFeedback = selectedParentId === opt.id;
                      const outerLabel = getOuterBlockLabel(opt.block.name);

                      return (
                        <div key={opt.id} className="space-y-2">
                          <div className="text-[9px] font-extrabold text-slate-400 px-1 uppercase tracking-widest block mb-0.5">
                            {opt.block.category} 카테고리
                          </div>
                          <EntryBlock
                            block={{
                              ...opt.block,
                              name: `${outerLabel} ([${opt.block.category} - ${
                                opt.block.category === '시작' ? '초록색' :
                                opt.block.category === '움직임' ? '보라색' :
                                opt.block.category === '흐름' ? '하늘색' :
                                opt.block.category === '생김새' ? '분홍색' : '기타색'
                              }])`,
                              childrenBlocks: [],
                            }}
                            isInteractive={true}
                            isSelected={isSelected}
                            onClick={() => handleSelectParentBlock(opt)}
                          />

                          {showFeedback && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              className="px-4 py-3 bg-red-50 text-rose-800 border border-red-100 rounded-xl text-xs font-semibold leading-relaxed"
                            >
                              <div className="flex gap-1.5 items-start">
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-bold mb-0.5">틀린 제어 상자예요! 😅 다시 골라보아요</p>
                                  <p>{opt.feedback}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    /* 2 단계: 부모 흘러간 제어를 맞춘 상태 -> 안쪽 알맹이(동작/출력) 블록 고르게 하기 */
                    currentQuiz.options.map((opt) => {
                      const childBlock = opt.block.childrenBlocks?.[0] || opt.block;
                      const isSelected = selectedChildId === opt.id;
                      const showFeedback = selectedChildId === opt.id;

                      return (
                        <div key={opt.id} className="space-y-2">
                          <div className="text-[9px] font-extrabold text-slate-400 px-1 uppercase tracking-widest block mb-0.5">
                            {childBlock.category} 알맹이
                          </div>
                          <EntryBlock
                            block={{
                              ...childBlock,
                              name: `${childBlock.name} ([${childBlock.category} - ${
                                childBlock.category === '시작' ? '초록색' :
                                childBlock.category === '움직임' ? '보라색' :
                                childBlock.category === '흐름' ? '하늘색' :
                                childBlock.category === '생김새' ? '분홍색' : '기타색'
                              }])`,
                            }}
                            isInteractive={true}
                            isSelected={isSelected}
                            onClick={() => handleSelectChildBlock(opt)}
                          />

                          {showFeedback && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              className="px-4 py-3 bg-red-50 text-rose-800 border border-red-100 rounded-xl text-xs font-semibold leading-relaxed"
                            >
                              <div className="flex gap-1.5 items-start">
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-bold mb-0.5">안쪽 알맹이 방향이 엇갈렸어요! 🤔</p>
                                  <p>{opt.feedback}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </div>
                      );
                    })
                  )
                ) : (
                  /* --- [단일 블록 선택이거나 이미 맞춘 경우] --- */
                  currentQuiz.options.map((opt) => {
                    const isSelected = status.selectedId === opt.id;
                    const isRight = opt.id === currentQuiz.correctOptionId;
                    const showFeedback = status.selectedId === opt.id;
                    
                    return (
                      <div key={opt.id} className="space-y-2">
                        <EntryBlock
                          block={{
                            ...opt.block,
                            name: `${opt.block.name} ([${opt.block.category} - ${
                              opt.block.category === '시작' ? '초록색' :
                              opt.block.category === '움직임' ? '보라색' :
                              opt.block.category === '흐름' ? '하늘색' :
                              opt.block.category === '생김새' ? '분홍색' : '기타색'
                            }])`,
                          }}
                          isInteractive={!(status.answered && status.isCorrect)}
                          isSelected={isSelected}
                          onClick={() => handleSelectOption(opt)}
                        />

                        {/* Display Scaffolding Supportive Feedback */}
                        {showFeedback && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className={`
                              px-4 py-3 rounded-xl text-xs font-semibold leading-relaxed
                              ${isRight ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-red-50 text-rose-800 border border-red-100'}
                            `}
                          >
                            <div className="flex gap-1.5 items-start">
                              {isRight ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <p className="font-bold mb-0.5">{isRight ? '축하해요! 🎉' : '어라랏! 😅 한번 볼까요?'}</p>
                                <p>{opt.feedback}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Box: Workspace Assemble Stage */}
            <div className="bg-slate-100 rounded-3xl border border-slate-200 shadow-inner p-5 md:p-6 flex flex-col justify-between" id="code-workspace">
              <div>
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 mb-4">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                    💻 블록 코딩 조립판 (ENTRY)
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    오프라인 상태 (보관됨)
                  </span>
                </div>

                {/* Simulated interlocking blocks tree stack */}
                <div className="space-y-4 relative pl-3 border-l-2 border-dashed border-slate-300">
                  
                  {/* Starter / Base Block pinned in Workspace */}
                  <div className="relative">
                    <EntryBlock
                      block={currentQuiz.baseBlock}
                      isInteractive={false}
                      showJigsawSlots={true}
                      puzzleSlotBg="bg-slate-100"
                    />
                  </div>

                  {/* Interlocking slot indicator with animation */}
                  <AnimatePresence mode="wait">
                    {selectedParentId === currentQuiz.correctOptionId && !status.isCorrect ? (
                      /* 🧩 1단계 부모만 올바르게 조립한 경우: 워크스페이스에 부모 블록을 우선 챡 얹어놓음! */
                      <motion.div
                        key="parent-snapped-block"
                        initial={{ y: -15, scale: 0.95, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        className="space-y-3 relative"
                      >
                        <EntryBlock
                          block={{
                            ...currentQuiz.options.find(o => o.id === currentQuiz.correctOptionId)!.block,
                            name: getOuterBlockLabel(
                              currentQuiz.options.find(o => o.id === currentQuiz.correctOptionId)!.block.name
                            ),
                            childrenBlocks: [],
                          }}
                          isInteractive={false}
                          showJigsawSlots={true}
                          puzzleSlotBg="bg-slate-100"
                        />
                        {/* 안쪽 알맹이가 오길 기다리는 귀여운 점선 유실물 슬롯 */}
                        <motion.div
                          animate={{ scale: [0.99, 1.01, 0.99], borderColor: ['#319795', '#cbd5e1', '#319795'] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="ml-6 border-2 border-dashed border-teal-500 bg-teal-50/25 rounded-2xl p-4 text-center flex flex-col items-center justify-center min-h-[55px]"
                        >
                          <HelpCircle className="w-4 h-4 text-teal-500 animate-bounce mb-0.5" />
                          <span className="text-[10px] text-teal-700 font-extrabold">
                            1단계 제어 성공! 이제 저 구멍에 끼워 넣을<br />
                            알맹이 동작 조각을 왼편에서 클릭하여 고르렴! 🎯
                          </span>
                        </motion.div>
                      </motion.div>
                    ) : status.answered && status.isCorrect ? (
                      /* 🏆 완벽하게 2단계(자식)까지 또는 단일 정답 맞춤 완료 조립 세트 */
                      <motion.div
                        key="snapped-block"
                        initial={{ y: -15, scale: 0.95, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        className="relative pt-1 shadow-lg"
                      >
                        <EntryBlock
                          block={
                            currentQuiz.options.find(o => o.id === currentQuiz.correctOptionId)!.block
                          }
                          isInteractive={false}
                          showJigsawSlots={true}
                          puzzleSlotBg="bg-slate-100"
                        />
                      </motion.div>
                    ) : (
                      /* 💤 초기 대기 슬롯 상태 */
                      <motion.div
                        key="dotted-slot"
                        className="border-2 border-dashed border-slate-300/80 rounded-xl bg-slate-50/30 p-5 text-center flex flex-col items-center justify-center min-h-[70px] transition-colors hover:bg-slate-200/20"
                      >
                        <HelpCircle className="w-5 h-5 text-slate-300 animate-bounce mb-1" />
                        <span className="text-[11px] text-slate-400 font-bold leading-normal">
                          {isNestingQuiz ? (
                            <span>
                              이 퀴즈는 <strong className="text-teal-600 font-extrabold">[2단계 다중 중첩 조립]</strong> 문항입니다!<br />
                              왼쪽에서 알맞은 <strong>바깥쪽 흐름 상자</strong>를 선택해 조립한 후,<br />
                              그 안 구멍 속 알맹이 조각을 차례대로 완성해 보세요! 🧩
                            </span>
                          ) : (
                            <span>
                              왼편에서 알맞은 블록을 골라 <br />
                              코드를 완성판에 조립해 보렴!
                            </span>
                          )}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Action Buttons footer inside workplace */}
              <div className="mt-8 pt-4 border-t border-slate-200/60">
                {status.answered && status.isCorrect ? (
                  /* Answered Correctly -> Next / Learn Card reveals */
                  <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-250 shadow-sm">
                    <h4 className="text-xs font-bold text-teal-800 flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      선생님의 비법 맑고 고운 힌트 요약!
                    </h4>
                    <p className="text-slate-600 text-[11px] font-semibold leading-relaxed">
                      {currentQuiz.explanation}
                    </p>

                    <button
                      onClick={handleNextQuiz}
                      className="w-full mt-2 py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-xl font-bold text-xs tracking-wider transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      {currentQuizIdx < quizzes.length - 1 ? (
                        <>
                          <span>다음 단계 코딩 미션으로 가기 </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <span>수료 및 졸업 졸업장 수여받으러 가기! 🏆</span>
                      )}
                    </button>
                  </div>
                ) : status.answered && !status.isCorrect ? (
                  /* Selected wrong choice -> Retry option */
                  <button
                    onClick={handleResetQuiz}
                    className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl font-bold text-xs tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 shadow"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    다시 곰곰이 생각하며 블록 바구니 풀어보기
                  </button>
                ) : (
                  /* Prompt waiting */
                  <div className="text-center text-[10px] text-slate-400 font-medium select-none">
                    블록을 바르게 조립하면 다음 배움의 성장이 펼쳐집니다!
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
        )}

        {/* Right Sidebar: AI Teacher Dialogue Chatbot (Slide Drawer) */}
        <AnimatePresence>
          {isAiSidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: sessionStorage.getItem('isMobile') ? '100%' : '380px', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="w-full md:max-w-sm flex-shrink-0"
            >
              <AiTeacherSide onClose={() => setIsAiSidebarOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
