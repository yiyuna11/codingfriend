/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  RotateCcw,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  Trash2,
  Trophy,
  Brain,
  Award,
  BookMarked
} from 'lucide-react';
import { sounds } from '../utils/sound';
import EntryBlock from './EntryBlock';
import { BlockInfo } from '../types';
import TurtleCharacter from './TurtleCharacter';

// Preset local missions for offline/no-API key fallbacks
const OFFLINE_AI_MISSIONS = {
  '쉬움': [
    {
      speech: "안녕 친구야! 🐢 귀여운 산호초 대모험에 초대할게! 이번엔 순서대로 앞으로 걸어가는 간단한 순차 미션이야. 코코가 맛있는 미역 간식을 먹으러 3만큼 앞으로 가야 한단다! 순서대로 차곡차곡 쌓아줘! ✨",
      mission_title: "미역 냠냠 탐험! 🍀",
      mission_description: "코코가 미역이 있는 곳까지 갈 수 있도록 [시작하기 버튼을 클릭했을 때] 블록 밑에 [이동 방향으로 3만큼 움직이기] 블록을 정성껏 차곡차곡 연결해 주렴!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "이동 방향으로 3만큼 움직이기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 이동 방향으로 3만큼 움직이기"
    },
    {
      speech: "우와, 저기 깊은 바닷가 밑에 반짝이는 예쁜 보물이 있어! '이동 방향으로 1만큼 움직이기'와 보물을 보고 알리는 '말하기'를 순서대로 쌓아보자! 💎",
      mission_title: "스마트 보석 발견! 💎",
      mission_description: "앞으로 한 걸음 전진한 뒤, 기쁜 소리로 '보석 획득!'이라고 직접 말하게 만들어 줘! 순서대로 연결하는 게 포인트란다!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "이동 방향으로 1만큼 움직이기", "보석 획득! 말하기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 이동 방향으로 1만큼 움직이기 -> 보석 획득! 말하기"
    }
  ],
  '보통': [
    {
      speech: "우와! 이번엔 반복이라는 마법 상자를 사용해 볼까? 🔄 사각형 모양을 그리며 바다를 예쁘게 순찰해 보고 싶어! 똑같은 행동을 4번이나 길게 붙이기보단 '4번 반복하기'를 씌워봐!",
      mission_title: "정사각형 바다 순찰 🎨",
      mission_description: "[이동 방향으로 1만큼 움직이기]와 [오른쪽으로 90도 회전하기] 블록을 [4번 반복하기] 블록 내부에 쏙 들어가게 조립해 주렴!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "4번 반복하기", "이동 방향으로 1만큼 움직이기", "오른쪽으로 90도 회전하기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 4번 반복하기(이동 방향으로 1만큼 움직이기 -> 오른쪽으로 90도 회전하기)"
    },
    {
      speech: "바다 속에서 모습을 꼬물꼬물 '다음 모양으로 바꾸기'를 이용해 변신하면서 3번 움직이고 기어가보자! 정말 신기할 거야! 🐢",
      mission_title: "변신 꼬물이 헤엄치기 ✨",
      mission_description: "[3번 반복하기] 방에 [이동 방향으로 1만큼 움직이기], [다음 모양으로 바꾸기], [1초 기다리기]를 가지런하게 싹 밀어 넣어 미역국처럼 따끈하게 흐름을 완성해 줘!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "3번 반복하기", "이동 방향으로 1만큼 움직이기", "다음 모양으로 바꾸기", "1초 기다리기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 3번 반복하기(이동 방향으로 1만큼 움직이기 -> 다음 모양으로 바꾸기 -> 1초 기다리기)"
    }
  ],
  '도전': [
    {
      speech: "드디어 최고 단계인 '만약 ~라면' 조건 탐정 모드에 돌입했구나! 🕵️‍♂️✨ 코코가 계속 걷다가 혹시 벽에 쿵 부딪히면 머리가 아프니, 만약 벽에 가로막히지 않게 우회하도록 설계해 봐!",
      mission_title: "지능형 장애물 회피 코코 🚗",
      mission_description: "[무한 반복하기] 방에 [이동 방향으로 1만큼 움직이기]를 걸치고, 그 밑에 [만약 벽에 닿았는가라면] 조건문을 달아 준 뒤 내부에 [오른쪽으로 90도 회전하기]를 조립해 주렴!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "무한 반복하기", "이동 방향으로 1만큼 움직이기", "만약 벽에 닿았는가라면", "오른쪽으로 90도 회전하기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 무한 반복하기 -> 이동 방향으로 1만큼 움직이기 -> 만약 벽에 닿았는가라면 -> 오른쪽으로 90도 회전하기"
    },
    {
      speech: "와! 저 반짝이는 바다 사파이어 보석이 보여? 만약 보석에 가까이 닿았을 때 기쁘게 ‘보석 획득! 말하기’를 외치게 해 줄래? 조건 판단을 무한 전진과 연동해 봐!",
      mission_title: "스마트 보석 레이더 💎",
      mission_description: "[무한 반복하기] 안에 [이동 방향으로 1만큼 움직이기]를 넣고, 후속 동작으로 [만약 보석에 닿았는가라면] 조건방을 얹어 준 뒤, 내부에 [보석 획득! 말하기] 블록을 조각 조립해 줘!",
      recommended_blocks: ["시작하기 버튼을 클릭했을 때", "무한 반복하기", "이동 방향으로 1만큼 움직이기", "만약 보석에 닿았는가라면", "보석 획득! 말하기"],
      answer_logic: "시작하기 버튼을 클릭했을 때 -> 무한 반복하기 -> 이동 방향으로 1만큼 움직이기 -> 만약 보석에 닿았는가라면 -> 보석 획득! 말하기"
    }
  ]
};

// Map raw block string names to styled BlockInfo objects similar to offline game
const makeBlockInfo = (blockName: string): BlockInfo => {
  let category = '기타';
  let color = '#4a5568';
  let isNesting = false;

  const normalized = blockName.toLowerCase();

  if (normalized.includes('시작') || normalized.includes('클릭')) {
    category = '시작';
    color = '#00c73c'; // Entry green
  } else if (normalized.includes('반복') || normalized.includes('무한')) {
    category = '흐름';
    color = '#00b2e2'; // Entry skyblue
    isNesting = true;
  } else if (normalized.includes('만약') || normalized.includes('라면')) {
    category = '흐름';
    color = '#00b2e2'; // Entry skyblue
    isNesting = true;
  } else if (normalized.includes('이동') || normalized.includes('가기') || normalized.includes('회전') || normalized.includes('꺾') || normalized.includes('돌') || normalized.includes('위치') || normalized.includes('정하기')) {
    category = '움직임';
    color = '#9844ff'; // Entry purple
  } else if (normalized.includes('소리') || normalized.includes('사운드') || normalized.includes('재생')) {
    category = '소리';
    color = '#ff6f61'; // Entry red/coral sound
  } else if (normalized.includes('말하기') || normalized.includes('생각') || normalized.includes('숨기기') || normalized.includes('보이기') || normalized.includes('모양')) {
    category = '생김새';
    color = '#ff5ea0'; // Entry pink look
  }

  return {
    name: blockName,
    category,
    color,
    isNesting
  };
};

interface AssembledBlockInstance {
  id: string;
  name: string;
  children?: AssembledBlockInstance[];
}

const makeId = () => 'block-' + Math.random().toString(36).substring(2, 11);

function hasBatchim(name: string): boolean {
  if (!name) return false;
  const lastChar = name.charCodeAt(name.length - 1);
  return (lastChar - 0xac00) % 28 > 0;
}

interface CocoAiRoomProps {
  userName: string;
}

export default function CocoAiRoom({ userName }: CocoAiRoomProps) {
  const [difficulty, setDifficulty] = useState<'쉬움' | '보통' | '도전'>('쉬움');
  const [successCount, setSuccessCount] = useState(0);
  const [showBadgeHelp, setShowBadgeHelp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [previousStatus, setPreviousStatus] = useState<'none' | 'success' | 'failed'>('none');
  const [offlineMissionIdx, setOfflineMissionIdx] = useState(0);

  const [mission, setMission] = useState<{
    speech: string;
    mission_title: string;
    mission_description: string;
    recommended_blocks: string[];
    answer_logic: string;
  } | null>(null);

  const [assembledBlocks, setAssembledBlocks] = useState<AssembledBlockInstance[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [teacherExpression, setTeacherExpression] = useState<'normal' | 'happy' | 'think' | 'sorry'>('normal');

  // Interactive Live Simulator States
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStepIdx, setSimStepIdx] = useState<string | number>(-1);
  const [simTurtlePos, setSimTurtlePos] = useState({ x: 1, y: 2 });
  const [simTurtleAngle, setSimTurtleAngle] = useState(0); // 0 (East/Right), 90 (South/Down), 180 (West/Left), 270 (North/Up)
  const [simSpeech, setSimSpeech] = useState<string | null>(null);
  const [simTrace, setSimTrace] = useState<{ x: number; y: number }[]>([]);
  const [hasCrashed, setHasCrashed] = useState(false);
  const [simTurtleShape, setSimTurtleShape] = useState<'normal' | 'crown' | 'star' | 'hidden'>('normal');
  const [isDragHovered, setIsDragHovered] = useState(false);
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);

  // State configurations missing in conflict
  const [showGridScreen, setShowGridScreen] = useState(true);
  const [simIntervalMs, setSimIntervalMs] = useState(850);
  const simIdRef = useRef(0);

  // Reset visual simulator values
  const resetSimulationState = () => {
    setIsSimulating(false);
    setSimStepIdx(-1);
    setSimTurtlePos({ x: 1, y: 2 });
    setSimTurtleAngle(0);
    setSimSpeech(null);
    setSimTrace([{ x: 1, y: 2 }]);
    setHasCrashed(false);
    setSimTurtleShape('normal');
  };

  // High quality 5th grade textbook offline lessons
  const OFFLINE_MISSIONS: Record<string, Array<{
    speech: string;
    mission_title: string;
    mission_description: string;
    recommended_blocks: string[];
    answer_logic: string;
  }>> = {
    '쉬움': [
      {
        speech: "안녕, 친구야! 코코의 탐험선에 올라탄 걸 환령해! 🐢\n첫 미션은 아주 간단한 이동과 인사하기 코딩이야. 앞길을 가로막는 걸 조심히 비켜가며 목적지까지 전진해볼까?",
        mission_title: "첫 전진과 가벼운 아침 인사! 🌅",
        mission_description: "출발지 (1,2)에서 오른쪽으로 3만큼 움직인 후 도착하면, '도착했어! 🐢 야호!' 하고 큰소리로 인사말을 외치는 코드를 조립해 봐!",
        recommended_blocks: ["시작하기 버튼을 클릭했을 때", "이동 방향으로 3만큼 움직이기", "도착했어! 🐢 야호! 말하기"],
        answer_logic: "시작하기 버튼을 클릭했을 때 -> 이동 방향으로 3만큼 움직이기 -> 도착했어! 🐢 야호! 말하기"
      },
      {
        speech: "와아, 아주 잘해줬어! 이번에는 조각을 요리조리 여러 번 이어 붙이는 '순차 구조' 연습이야. 바다 풀인 [미역]을 채집해보자! 🍀",
        mission_title: "푸른 바다 미역 채집 축제! 🍀",
        mission_description: "출발지 (1,2)에서 동쪽(0도)을 바라보고 있어. 미역이 있는 위치 (4,2)까지 무사히 가려면 [동쪽으로 3만큼] 전진해야 해.\n[시작하기 버튼을 클릭했을 때] 블록 밑에 알맞은 전진 조각을 조립해 봐!",
        recommended_blocks: ["시작하기 버튼을 클릭했을 때", "이동 방향으로 3만큼 움직이기"],
        answer_logic: "시작하기 버튼을 클릭했을 때 -> 이동 방향으로 3만큼 움직이기"
      }
    ],
    '보통': [
      {
        speech: "야호! 한층 높은 단계인 '반복 구조'에 귀여운 발을 담글 시간이네! ⚙\n여러 번 똑같은 블록을 나란히 쌓는 것보다 [몇 번 반복하기] 블록을 쓰면 코드가 훨씬 깔끔해져!",
        mission_title: "빛나는 바다 보물 상자 수색! 💎",
        mission_description: "[보석]이 있는 위치까지 4번 전진하는 코드야.\n[4번 반복하기] 블록 내부의 비어 있는 조립판 구멍 속에 [이동 방향으로 1만큼 움직이기] 조각을 쏙 집어넣어 멋진 반복 코드를 조립해 봐!",
        recommended_blocks: ["시작하기 버튼을 클릭했을 때", "4번 반복하기", "이동 방향으로 1만큼 움직이기", "보석 획득! 말하기"],
        answer_logic: "시작하기 버튼을 클릭했을 때 -> 4번 반복하기(이동 방향으로 1만큼 움직이기) -> 보석 획득! 말하기"
      },
      {
        speech: "훌륭한걸! 반복 구조를 마스터하다니 정말 대단해. 이번에는 꼬마 거북이 코코가 영차영차 사각형 모양으로 순찰을 도는 탐사를 기획해보자!",
        mission_title: "정사각형 모양 바다 순찰단! 📐",
        mission_description: "4번 반복하기 블록을 조립하여 정사각형 모양으로 주변을 한 바퀴 순찰해 보자!\n[4번 반복하기] 블록을 놓고, 그 안에 [이동 방향으로 1만큼 움직이기]와 [오른쪽으로 90도 회전하기] 블록을 차례대로 집어넣어 멋진 탐사선을 가동해 봐!",
        recommended_blocks: ["시작하기 버튼을 클릭했을 때", "4번 반복하기", "이동 방향으로 1만큼 움직이기", "오른쪽으로 90도 회전하기"],
        answer_logic: "시작하기 버튼을 클릭했을 때 -> 4번 반복하기(이동 방향으로 1만큼 움직이기 -> 오른쪽으로 90도 회전하기)"
      }
    ],
    '도전': [
      {
        speech: "흐앗! 마침내 가장 수준 높은 '조건 선택 구조' 관문에 도달했구나, 친구야! 🏆\n자율주행 자동차가 똑똑하게 장애물을 피하듯이, 우리 탐사선도 눈앞에 단단한 [벽(장애물)]이 감지되면 방향을 바꾸게 구현해보자!",
        mission_title: "자율주행 코코 탑승! 장애물 비켜가기 🚧",
        mission_description: "[무한 반복하기] 블록 내부에 [이동 방향으로 1만큼 움직이기]를 놓고, 바로 그 아래에 [만약 벽에 닿았는가라면] 조건 블록을 조립해 줘.\n그리고 조건 블록 안쪽에 [오른쪽으로 90도 회전하기] 조각을 넣어 벽에 닿는 순간 획 돌 수 있게 만들어 봐!",
        recommended_blocks: ["시작하기 버튼을 클릭했을 때", "무한 반복하기", "이동 방향으로 1만큼 움직이기", "만약 벽에 닿았는가라면", "오른쪽으로 90도 회전하기"],
        answer_logic: "시작하기 버튼을 클릭했을 때 -> 무한 반복하기(이동 방향으로 1만큼 움직이기 -> 만약 벽에 닿았는가라면(오른쪽으로 90도 회전하기))"
      }
    ]
  };

  // Asynchronous and Offline-Safe AI Mission fetcher
  const fetchMission = async (diff: '쉬움' | '보통' | '도전', status: 'none' | 'success' | 'failed' = 'none') => {
    sounds.playClick();
    setIsLoading(true);
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    setAssembledBlocks([]);
    resetSimulationState();

    try {
      const response = await fetch('/api/ai-mission', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userName: userName || '친구',
          difficulty: diff,
          previousStatus: status,
          previousMissionTitle: mission?.mission_title || ''
        })
      });

      if (!response.ok) {
        throw new Error('API key or server generation failed');
      }

      const data = await response.json();
      setMission(data);
    } catch (e) {
      console.warn('Using robust offline backup mission list:', e);
      const categoryMissions = OFFLINE_MISSIONS[diff];
      const nextIdx = offlineMissionIdx % categoryMissions.length;
      setOfflineMissionIdx(prev => prev + 1);
      const chosen = categoryMissions[nextIdx];
      setMission(chosen);
    } finally {
      setIsLoading(false);
    }
  };

  // Detect which dynamic items exist based on the current mission info
  const getMissionElements = () => {
    const title = mission?.mission_title || '';
    const desc = mission?.mission_description || '';

    if (title.includes('미역') || desc.includes('미역')) {
      return { target: { x: 4, y: 2 }, jewel: null, obstacle: null, targetEmoji: '🍀' };
    }
    if (title.includes('등대') || desc.includes('등대')) {
      return { target: { x: 2, y: 3 }, jewel: null, obstacle: null, targetEmoji: '🏪' };
    }
    if (title.includes('정사각형') || desc.includes('정사각형') || title.includes('꼬물') || desc.includes('꼬물')) {
      return { target: null, jewel: null, obstacle: null, targetEmoji: '🎨' };
    }
    if (title.includes('벽') || desc.includes('벽')) {
      return { target: null, jewel: null, obstacle: { x: 4, y: 2 }, targetEmoji: '🚧' };
    }
    if (title.includes('보석') || desc.includes('보석') || title.includes('보물') || desc.includes('보물') || title.includes('사파이어')) {
      const isShortMission = desc.includes('1만큼') || title.includes('발견');
      return { target: null, jewel: { x: isShortMission ? 2 : 3, y: 2 }, obstacle: null, targetEmoji: '💎' };
    }
    return { target: { x: 4, y: 2 }, jewel: null, obstacle: null, targetEmoji: '🍀' };
  };

  const elements = getMissionElements();

  // Load mission automatically on trigger or difficulty updates
  useEffect(() => {
    fetchMission(difficulty, 'none');
  }, [difficulty]);

  // Reorder, Insertion and Drop handlers
  const findAndRemoveBlock = (
    nodes: AssembledBlockInstance[],
    targetId: string
  ): { newNodes: AssembledBlockInstance[]; removedBlock: AssembledBlockInstance | null } => {
    let removedBlock: AssembledBlockInstance | null = null;
    const filterAndExtract = (list: AssembledBlockInstance[]): AssembledBlockInstance[] => {
      const nextList: AssembledBlockInstance[] = [];
      for (const node of list) {
        if (node.id === targetId) {
          removedBlock = node;
        } else {
          const childrenResult = node.children && node.children.length > 0 ? filterAndExtract(node.children) : [];
          nextList.push({
            ...node,
            children: childrenResult
          });
        }
      }
      return nextList;
    };
    const newNodes = filterAndExtract(nodes);
    return { newNodes, removedBlock };
  };

  const insertBlockInParent = (
    nodes: AssembledBlockInstance[],
    parentId: string,
    blockToInsert: AssembledBlockInstance
  ): AssembledBlockInstance[] => {
    return nodes.map(node => {
      if (node.id === parentId) {
        return {
          ...node,
          children: [...(node.children || []), blockToInsert]
        };
      }
      if (node.children && node.children.length > 0) {
        return {
          ...node,
          children: insertBlockInParent(node.children, parentId, blockToInsert)
        };
      }
      return node;
    });
  };

  const moveBlockToTopLevel = (blockId: string, targetIdx: number) => {
    setAssembledBlocks(prev => {
      const { newNodes, removedBlock } = findAndRemoveBlock(prev, blockId);
      if (!removedBlock) return prev;
      const copy = [...newNodes];
      copy.splice(targetIdx, 0, removedBlock);
      return copy;
    });
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const moveBlockToNested = (blockId: string, parentId: string) => {
    if (blockId === parentId) return;
    setAssembledBlocks(prev => {
      const { newNodes, removedBlock } = findAndRemoveBlock(prev, blockId);
      if (!removedBlock) return prev;
      return insertBlockInParent(newNodes, parentId, { ...removedBlock, children: removedBlock.children || [] });
    });
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const reorderBlocks = (srcIdx: number, targetIdx: number) => {
    setAssembledBlocks(prev => {
      const copy = [...prev];
      if (srcIdx < 0 || srcIdx >= copy.length || targetIdx < 0 || targetIdx >= copy.length) return prev;
      const [removed] = copy.splice(srcIdx, 1);
      copy.splice(targetIdx, 0, removed);
      return copy;
    });
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const insertBlockAt = (blockName: string, targetIdx: number) => {
    setAssembledBlocks(prev => {
      const copy = [...prev];
      const newBlock: AssembledBlockInstance = {
        id: makeId(),
        name: blockName,
        children: []
      };
      copy.splice(targetIdx, 0, newBlock);
      return copy;
    });
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragHovered(false);
    
    const assembledId = e.dataTransfer.getData('text/assembled-id');
    const srcIndexStr = e.dataTransfer.getData('text/assembled-index');
    const blockName = e.dataTransfer.getData('text/plain');

    if (assembledId) {
      sounds.playClick();
      setAssembledBlocks(prev => {
        const { newNodes, removedBlock } = findAndRemoveBlock(prev, assembledId);
        if (!removedBlock) return prev;
        return [...newNodes, { ...removedBlock, children: removedBlock.children || [] }];
      });
      setFeedback(null);
      setIsCorrect(null);
      setTeacherExpression('normal');
      resetSimulationState();
      return;
    } else if (srcIndexStr !== '') {
      // Dragging within the panel, but let go onto empty drop area: move to end
      const srcIdx = parseInt(srcIndexStr, 10);
      sounds.playClick();
      reorderBlocks(srcIdx, Math.max(0, assembledBlocks.length - 1));
      setDraggedBlockIndex(null);
      return;
    }

    if (blockName && !isChecking && isCorrect !== true) {
      sounds.playClick();
      setAssembledBlocks(prev => [...prev, {
        id: makeId(),
        name: blockName,
        children: []
      }]);
      setFeedback(null);
      setIsCorrect(null);
      setTeacherExpression('normal');
      resetSimulationState();
    }
  };

  // New program execution & Entry mode states
  const updateBlockNameInTree = (nodes: AssembledBlockInstance[], targetId: string, newName: string): AssembledBlockInstance[] => {
    return nodes.map(node => {
      if (node.id === targetId) {
        return { ...node, name: newName };
      }
      if (node.children && node.children.length > 0) {
        return { ...node, children: updateBlockNameInTree(node.children, targetId, newName) };
      }
      return node;
    });
  };

  const updateAssembledBlockParam = (blockId: string, newString: string) => {
    setAssembledBlocks(prev => updateBlockNameInTree(prev, blockId, newString));
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const renderBlockParams = (bName: string, blockId: string) => {
    const blockStr = bName.toLowerCase();

    // 1. Move blocks ("움직이기" / "움직임"):
    if (blockStr.includes('움직이기') || blockStr.includes('이동하기') || blockStr.includes('움직임') || blockStr.includes('이동')) {
      const matchSteps = bName.match(/\d+/);
      const steps = matchSteps ? parseInt(matchSteps[0], 10) : 1;
      
      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <span>이동 방향으로</span>
          <input
            type="number"
            min="1"
            max="15"
            value={steps}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = Math.max(1, Math.min(15, parseInt(e.target.value, 10) || 1));
              updateAssembledBlockParam(blockId, `이동 방향으로 ${val}만큼 움직이기`);
            }}
            className="w-11 h-5 text-center text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 mx-1 cursor-text"
          />
          <span>만큼 움직이기</span>
        </span>
      );
    }

    // 2. Rotation blocks:
    if (blockStr.includes('회전하기') || blockStr.includes('회전')) {
      const isLeft = bName.includes('왼쪽') || bName.includes('좌측');
      const currentDir = isLeft ? '왼쪽' : '오른쪽';
      const parsedDeg = bName.match(/\d+/);
      const currentDeg = parsedDeg ? parseInt(parsedDeg[0], 10) : 90;

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <select
            value={currentDir}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const newDir = e.target.value;
              updateAssembledBlockParam(blockId, `${newDir}으로 ${currentDeg}도 회전하기`);
            }}
            className="h-5 py-0 text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 px-1 cursor-pointer"
          >
            <option value="오른쪽">오른쪽</option>
            <option value="왼쪽">왼쪽</option>
          </select>
          <span>으로</span>
          <input
            type="number"
            min="0"
            max="360"
            step="15"
            value={currentDeg}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = Math.max(0, Math.min(360, parseInt(e.target.value, 10) || 0));
              updateAssembledBlockParam(blockId, `${currentDir}으로 ${val}도 회전하기`);
            }}
            className="w-14 h-5 text-center text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 mx-1 cursor-text"
          />
          <span>도 회전하기</span>
        </span>
      );
    }

    // 3. Direction orientation:
    if (blockStr.includes('정하기')) {
      const parsedDeg = bName.match(/\d+/);
      const currentDeg = parsedDeg ? parseInt(parsedDeg[0], 10) : 180;

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <span>이동 방향을</span>
          <input
            type="number"
            min="0"
            max="360"
            step="15"
            value={currentDeg}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = Math.max(0, Math.min(360, parseInt(e.target.value, 10) || 0));
              updateAssembledBlockParam(blockId, `이동 방향을 ${val}도로 정하기`);
            }}
            className="w-14 h-5 text-center text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 mx-1 cursor-text"
          />
          <span>도로 정하기</span>
        </span>
      );
    }

    // 4. Coordinates goto positions:
    if (blockStr.includes('위치로 이동하기') || blockStr.includes('위치로')) {
      const match = bName.match(/x:\s*(\d+),\s*y:\s*(\d+)/i);
      const xVal = match ? parseInt(match[1], 10) : 1;
      const yVal = match ? parseInt(match[2], 10) : 2;

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <span>x:</span>
          <input
            type="number"
            min="0"
            max="4"
            value={xVal}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const xPort = Math.max(0, Math.min(4, parseInt(e.target.value, 10) || 0));
              updateAssembledBlockParam(blockId, `x: ${xPort}, y: ${yVal} 위치로 이동하기`);
            }}
            className="w-9 h-5 text-center text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 cursor-text"
          />
          <span>, y:</span>
          <input
            type="number"
            min="0"
            max="4"
            value={yVal}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const yPort = Math.max(0, Math.min(4, parseInt(e.target.value, 10) || 0));
              updateAssembledBlockParam(blockId, `x: ${xVal}, y: ${yPort} 위치로 이동하기`);
            }}
            className="w-9 h-5 text-center text-xs font-black bg-purple-800 text-white border border-purple-405/50 rounded focus:outline-none focus:ring-1 focus:ring-purple-300 cursor-text"
          />
          <span> 위치로 이동하기</span>
        </span>
      );
    }

    // 5. Speech blocks: "말하기"
    if (blockStr.includes('말하기')) {
      let currentText = "보석 획득!";
      const matchedQuotes = bName.match(/['"“]([^'"”]+)['"”]/);
      if (matchedQuotes) {
        currentText = matchedQuotes[1];
      } else {
        const parts = bName.split('말하기');
        if (parts[0] && parts[0].trim().length > 0) {
          currentText = parts[0].replace(/[!?,. ]+$/, '').trim();
        }
      }

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm w-full flex-wrap">
          <span>“</span>
          <input
            type="text"
            maxLength={25}
            value={currentText}
            placeholder="할 말 입력..."
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const text = e.target.value || "...";
              updateAssembledBlockParam(blockId, `"${text}" 말하기`);
            }}
            className="flex-1 min-w-[70px] md:min-w-[110px] max-w-[170px] h-5 px-1.5 text-xs font-bold bg-rose-700/85 text-white border border-rose-400/50 rounded placeholder-rose-250 focus:outline-none focus:ring-1 focus:ring-rose-300 cursor-text"
          />
          <span>” 라고 말하기</span>
        </span>
      );
    }

    // 6. Time delay wait blocks:
    if (blockStr.includes('기다리기')) {
      const matchSeconds = bName.match(/(\d+)/);
      const seconds = matchSeconds ? parseInt(matchSeconds[0], 10) : 1;

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <input
            type="number"
            min="1"
            max="10"
            value={seconds}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1));
              updateAssembledBlockParam(blockId, `${val}초 기다리기`);
            }}
            className="w-11 h-5 text-center text-xs font-black bg-cyan-800 text-white border border-cyan-400/50 rounded focus:outline-none focus:ring-1 focus:ring-cyan-300 mx-1 cursor-text"
          />
          <span>초 기다리기</span>
        </span>
      );
    }

    // 7. Repeating blocks (like "4번 반복하기"):
    if (blockStr.includes('반복하기') && !blockStr.includes('무한')) {
      const matchTimes = bName.match(/(\d+)/);
      const times = matchTimes ? parseInt(matchTimes[0], 10) : 4;

      return (
        <span className="flex items-center gap-1 text-xs md:text-sm font-semibold text-white drop-shadow-sm flex-wrap">
          <input
            type="number"
            min="1"
            max="20"
            value={times}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              const val = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1));
              updateAssembledBlockParam(blockId, `${val}번 반복하기`);
            }}
            className="w-11 h-5 text-center text-xs font-black bg-cyan-800 text-white border border-cyan-400/50 rounded focus:outline-none focus:ring-1 focus:ring-cyan-300 mx-1 cursor-text"
          />
          <span>번 반복하기</span>
        </span>
      );
    }

    // Fallback: Default static representation
    return null;
  };

  const handleBlockClick = (blockName: string) => {
    sounds.playClick();
    const newBlock: AssembledBlockInstance = {
      id: makeId(),
      name: blockName,
      children: []
    };
    setAssembledBlocks(prev => [...prev, newBlock]);
    // clear feedback on modification
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const removeBlock = (idToRemove: string) => {
    const removeFromTree = (nodes: AssembledBlockInstance[]): AssembledBlockInstance[] => {
      return nodes
        .filter(node => node.id !== idToRemove)
        .map(node => ({
          ...node,
          children: node.children ? removeFromTree(node.children) : []
        }));
    };

    setAssembledBlocks(prev => removeFromTree(prev));
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const handleRemoveBlock = (index: number) => {
    sounds.playClick();
    setAssembledBlocks(prev => prev.filter((_, i) => i !== index));
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const addNestedBlock = (parentId: string, childBlockName: string) => {
    const newChild: AssembledBlockInstance = {
      id: makeId(),
      name: childBlockName,
      children: []
    };
    
    const insertInTree = (nodes: AssembledBlockInstance[]): AssembledBlockInstance[] => {
      return nodes.map(node => {
        if (node.id === parentId) {
          return {
            ...node,
            children: [...(node.children || []), newChild]
          };
        }
        if (node.children && node.children.length > 0) {
          return {
            ...node,
            children: insertInTree(node.children)
          };
        }
        return node;
      });
    };

    setAssembledBlocks(prev => insertInTree(prev));
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  const handleClearBlocks = () => {
    sounds.playClick();
    setAssembledBlocks([]);
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('normal');
    resetSimulationState();
  };

  // Drag and Drop Event Helpers
  const handleDragStart = (e: React.DragEvent, blockName: string) => {
    e.dataTransfer.setData('text/plain', blockName);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragHovered(true);
  };

  const handleDragLeave = () => {
    setIsDragHovered(false);
  };

  const handleAssembledDragStart = (e: React.DragEvent, id: string, index: number) => {
    setDraggedBlockIndex(index);
    e.dataTransfer.setData('text/assembled-id', id);
    e.dataTransfer.setData('text/assembled-index', index.toString());
  };

  const handleAssembledDrop = (e: React.DragEvent, targetIdx: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const assembledId = e.dataTransfer.getData('text/assembled-id');
    const srcIndexStr = e.dataTransfer.getData('text/assembled-index');
    const newBlockName = e.dataTransfer.getData('text/plain');

    if (assembledId) {
      sounds.playClick();
      moveBlockToTopLevel(assembledId, targetIdx);
    } else if (srcIndexStr !== '') {
      // Reordering an existing block
      const srcIdx = parseInt(srcIndexStr, 10);
      sounds.playClick();
      reorderBlocks(srcIdx, targetIdx);
    } else if (newBlockName && !isChecking && isCorrect !== true) {
      // Inserting a brand new block from basket into target location
      sounds.playClick();
      insertBlockAt(newBlockName, targetIdx);
    }
    
    setDraggedBlockIndex(null);
  };

  // Helper to serialize hierarchical assembled blocks back to string format for backward compatible API verification
  const serializeBlockTree = (blocks: AssembledBlockInstance[]): string[] => {
    const result: string[] = [];
    for (const block of blocks) {
      if (block.children && block.children.length > 0) {
        const nestedSerialized = serializeBlockTree(block.children);
        result.push(`${block.name}(${nestedSerialized.join(' -> ')})`);
      } else {
        result.push(block.name);
      }
    }
    return result;
  };

  // Play continuous visual simulation of assembled blocks on the grid map
  const runSimulationAndCheck = async () => {
    if (!mission || assembledBlocks.length === 0) return;
    
    // Increment simulation ID to invalidate older running threads
    const currentSimId = ++simIdRef.current;
    
    setIsSimulating(true);
    setSimStepIdx(-1);
    setSimTurtlePos({ x: 1, y: 2 });
    setSimTurtleAngle(0);
    setSimSpeech(null);
    setSimTrace([{ x: 1, y: 2 }]);
    setHasCrashed(false);
    setSimTurtleShape('normal');

    let currX = 1;
    let currY = 2;
    let currAngle = 0;
    const points = [{ x: 1, y: 2 }];

    const executeBlocks = async (blocks: AssembledBlockInstance[], depth = 0) => {
      if (depth > 6) return;
      if (simIdRef.current !== currentSimId) return;

      for (const block of blocks) {
        if (simIdRef.current !== currentSimId || hasCrashed) return;

        // Highlight this block of code
        setSimStepIdx(block.id);
        const blockStr = block.name.toLowerCase();

        // If it's a loop block
        if (blockStr.includes('반복하기') && !blockStr.includes('무한')) {
          const matchTimes = blockStr.match(/(\d+)/);
          const times = matchTimes ? parseInt(matchTimes[0], 10) : 4;
          
          setSimSpeech(`🔄 ${times}번 반복을 시작합니다!`);
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, simIntervalMs / 1.5));
          setSimSpeech(null);

          for (let t = 0; t < times; t++) {
            if (simIdRef.current !== currentSimId || hasCrashed) return;
            // Highlight the loop block start of iteration
            setSimStepIdx(block.id);
            await new Promise(resolve => setTimeout(resolve, simIntervalMs / 4));
            
            // Execute the children blocks
            if (block.children && block.children.length > 0) {
              await executeBlocks(block.children, depth + 1);
            }
          }
          continue;
        }

        if (blockStr.includes('무한 반복하기')) {
          setSimSpeech(`🔄 무한 반복 시작! (최대 6회까지만 시뮬레이션할게요)`);
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, simIntervalMs / 1.5));
          setSimSpeech(null);

          // Simulate 6 iterations safely
          for (let t = 0; t < 6; t++) {
            if (simIdRef.current !== currentSimId || hasCrashed) return;
            setSimStepIdx(block.id);
            await new Promise(resolve => setTimeout(resolve, simIntervalMs / 4));

            if (block.children && block.children.length > 0) {
              await executeBlocks(block.children, depth + 1);
            }
          }
          continue;
        }

        if (blockStr.includes('만약') || blockStr.includes('라면')) {
          // Check conditions dynamically based on turtle's current position!
          let conditionIsMet = false;
          if (blockStr.includes('벽')) {
            // Is touching obstacle (wall)
            const isAtObstacle = elements.obstacle && currX === elements.obstacle.x && currY === elements.obstacle.y;
            // grid edge boundary
            const isAtEdge = currX === 0 || currX === 4 || currY === 0 || currY === 4;
            conditionIsMet = !!(isAtObstacle || isAtEdge);
          } else if (blockStr.includes('보석') || blockStr.includes('보물')) {
            conditionIsMet = !!(elements.jewel && currX === elements.jewel.x && currY === elements.jewel.y);
          }

          setSimSpeech(conditionIsMet ? "조건 만족! 안의 행동을 실행합니다!" : "조건 불만족! 넘어갈게요.");
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, simIntervalMs / 1.1));
          setSimSpeech(null);

          if (conditionIsMet && block.children && block.children.length > 0) {
            await executeBlocks(block.children, depth + 1);
          }
          continue;
        }

        // Standard actions
        await new Promise(resolve => setTimeout(resolve, simIntervalMs));
        if (simIdRef.current !== currentSimId || hasCrashed) return;

        if (blockStr.includes('숨기기')) {
          setSimTurtleShape('hidden');
          setSimSpeech("숨기 효과! 👻");
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, 600));
          setSimSpeech(null);
        } else if (blockStr.includes('보이기')) {
          setSimTurtleShape('normal');
          setSimSpeech("나타났다! ⭐");
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, 600));
          setSimSpeech(null);
        } else if (blockStr.includes('모양') || blockStr.includes('바꾸기')) {
          setSimTurtleShape(prev => {
            if (prev === 'normal') return 'crown';
            if (prev === 'crown') return 'star';
            return 'normal';
          });
          setSimSpeech("짜잔! 변신! ✨");
          sounds.playSuccess();
          await new Promise(resolve => setTimeout(resolve, 600));
          setSimSpeech(null);
        } else if (blockStr.includes('소리') || blockStr.includes('재생') || blockStr.includes('사운드')) {
          setSimSpeech("효과음 재생 중 🎶🔊");
          sounds.playSuccess();
          await new Promise(resolve => setTimeout(resolve, 1000));
          setSimSpeech(null);
        } else if (blockStr.includes('정하기')) {
          const matchedAngle = blockStr.match(/\d+/);
          const targetAngle = matchedAngle ? parseInt(matchedAngle[0], 10) : 180;
          currAngle = targetAngle;
          setSimSpeech(`🧭 이동 방향을 ${currAngle}도로 설정 완료!`);
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, 600));
          setSimSpeech(null);
        } else if (blockStr.includes('위치로 이동하기')) {
          const match = blockStr.match(/x:\s*(\d+),\s*y:\s*(\d+)/i);
          if (match) {
            currX = Math.max(0, Math.min(4, parseInt(match[1], 10)));
            currY = Math.max(0, Math.min(4, parseInt(match[2], 10)));
          } else {
            currX = 1;
            currY = 2;
          }
          setSimSpeech(`🚀 (${currX}, ${currY}) 위치로 이동 완료!`);
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, 600));
          setSimSpeech(null);
        } else if (blockStr.includes('기다리기')) {
          const match = blockStr.match(/(\d+)초/);
          const waitSec = match ? parseInt(match[1], 10) : 1;
          setSimSpeech(`⏰ ${waitSec}초 기다리기...`);
          sounds.playClick();
          await new Promise(resolve => setTimeout(resolve, waitSec * 1000));
          setSimSpeech(null);
        } else if (blockStr.includes('말하기')) {
          let speechText = "도착했어! 🐢 야호!";
          const matchedQuotes = blockStr.match(/['"“]([^'"”]+)['"”]/);
          if (matchedQuotes) {
            speechText = matchedQuotes[1];
          } else {
            const parts = blockStr.split('말하기');
            if (parts[0] && parts[0].trim().length > 0) {
              speechText = parts[0].replace(/[!?,. ]+$/, '').trim();
            }
          }
          setSimSpeech(`📢 "${speechText}"`);
          sounds.playSuccess();
          await new Promise(resolve => setTimeout(resolve, 1400));
          setSimSpeech(null);
        } else if (blockStr.includes('회전하기') || blockStr.includes('회전')) {
          const isLeft = blockStr.includes('왼쪽') || blockStr.includes('좌측');
          const parsedDeg = blockStr.match(/\d+/);
          const degree = parsedDeg ? parseInt(parsedDeg[0], 10) : 90;
          
          if (isLeft) {
            currAngle = currAngle - degree;
          } else {
            currAngle = currAngle + degree;
          }
          sounds.playClick();
        } else if (
          blockStr.includes('움직이기') || 
          blockStr.includes('이동하기') || 
          blockStr.includes('움직임') || 
          blockStr.includes('이동')
        ) {
          let steps = 1;
          const parsedNum = blockStr.match(/\d+/);
          if (parsedNum) {
            steps = parseInt(parsedNum[0], 10);
          }
          
          const normAngle = ((currAngle % 360) + 360) % 360;
          for (let s = 0; s < steps; s++) {
            if (normAngle === 0) currX = Math.min(4, currX + 1);
            else if (normAngle === 90) currY = Math.min(4, currY + 1);
            else if (normAngle === 180) currX = Math.max(0, currX - 1);
            else if (normAngle === 270) currY = Math.max(0, currY - 1);
            points.push({ x: currX, y: currY });
            
            setSimTurtlePos({ x: currX, y: currY });
            setSimTrace([...points]);
            await new Promise(resolve => setTimeout(resolve, Math.max(80, simIntervalMs / Math.max(1, steps))));
            if (simIdRef.current !== currentSimId) return;
          }
          sounds.playClick();
        }

        setSimTurtlePos({ x: currX, y: currY });
        setSimTurtleAngle(currAngle);
        setSimTrace([...points]);

        // Check boundary and element crashes
        if (elements.obstacle && currX === elements.obstacle.x && currY === elements.obstacle.y) {
          setHasCrashed(true);
          setSimSpeech("아야! 조심할걸! (장애물과 충돌) 🚧");
          sounds.playError();
          break;
        }
      }
    };

    await executeBlocks(assembledBlocks);

    // Wait and send code to verify if not canceled
    await new Promise(resolve => setTimeout(resolve, 600));
    if (simIdRef.current !== currentSimId) return;
    
    setIsSimulating(false);
    setSimStepIdx(-1);

    // Run actual server verification
    checkSolution();
  };

  const checkSolution = async () => {
    if (!mission || assembledBlocks.length === 0) return;
    setIsChecking(true);
    setFeedback(null);
    setIsCorrect(null);
    setTeacherExpression('think');

    const serialized = serializeBlockTree(assembledBlocks);

    try {
      const response = await fetch('/api/ai-mission-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: userName || '친구',
          difficulty: difficulty,
          missionTitle: mission.mission_title,
          missionDescription: mission.mission_description,
          answerLogic: mission.answer_logic,
          studentBlocks: serialized
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '체크 실패');
      }

      setFeedback(data.feedback);
      setIsCorrect(data.isCorrect);

      if (data.isCorrect) {
        setSuccessCount(prev => prev + 1);
        setPreviousStatus('success');
        setTeacherExpression('happy');
        sounds.playSuccess();
      } else {
        setPreviousStatus('failed');
        setTeacherExpression('sorry');
        sounds.playError();
      }
    } catch (err: any) {
      console.warn('Fallback offline solution checking logic activated:', err);
      // Offline fuzzy check using serialized strings
      const firstIsStart = serialized[0]?.toLowerCase().includes('시작') || serialized[0]?.toLowerCase().includes('클릭');
      const correctWordCount = serialized.filter(b => {
        const cleanB = b.split(' ')[0].toLowerCase().replace(/\(.+$/, '');
        return mission.answer_logic.toLowerCase().includes(cleanB);
      }).length;

      const matchesLogic = firstIsStart && correctWordCount >= Math.min(2, mission.recommended_blocks.length - 1);

      if (matchesLogic) {
        const successSpeech = `우와아아!! 대성공이야, ${userName || '친구'}야! 🏆✨ 너가 완벽하게 조립해 올린 블록 코드 [\n${serialized.join(' ➡️ ')}\n]는 임무 요령에 완벽해! 다음 한 단계 도전을 계속해볼래? 🚀`;
        setFeedback(successSpeech);
        setIsCorrect(true);
        setSuccessCount(prev => prev + 1);
        setPreviousStatus('success');
        setTeacherExpression('happy');
        sounds.playSuccess();
      } else {
        let correctionHelp = `으앙 아쉽지만 코드가 조금 틀렸나 봐! 🐢`;
        if (!firstIsStart) {
          correctionHelp = `시작하기 클릭 단추 [초록색] 블록이 맨 첫 번째 순번으로 잡혀 있어야 코딩 탐험선이 출발할 수 있단다! 꼭대기에 [시작하기 버튼을 클릭했을 때] 조각을 얹어봐!`;
        } else {
          correctionHelp = `목적지에 도달하는 보복 횟수나 꺾어지는 방향(왼쪽 또는 오른쪽 회전)이 엇나갔을 수 있어. 왼쪽 블록 팔레트에서 알맞은 조각들을 다시 골라보자!`;
        }

        setFeedback(correctionHelp);
        setIsCorrect(false);
        setPreviousStatus('failed');
        setTeacherExpression('sorry');
        sounds.playError();
      }
    } finally {
      setIsChecking(false);
    }
  };

  const renderAssembledBlockInstance = (block: AssembledBlockInstance, idx: number, isNested = false) => {
    const bInfo = makeBlockInfo(block.name);
    const isCurrentAction = simStepIdx === block.id;

    // Helper to handle dropping into a nesting block
    const handleNestedDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      const assembledId = e.dataTransfer.getData('text/assembled-id');
      const srcIndexStr = e.dataTransfer.getData('text/assembled-index');
      const newBlockName = e.dataTransfer.getData('text/plain');

      if (assembledId) {
        sounds.playClick();
        moveBlockToNested(assembledId, block.id);
      } else if (newBlockName && !isChecking && isCorrect !== true) {
        sounds.playClick();
        addNestedBlock(block.id, newBlockName);
      }
    };

    const handleNestedDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    // Inner content of the nesting block
    const innerContent = bInfo.isNesting ? (
      <div
        onDragOver={handleNestedDragOver}
        onDrop={handleNestedDrop}
        className="mt-2.5 pl-3 py-3 border-l-4 border-dashed border-sky-400 bg-sky-50 rounded-r-lg transition duration-150 flex flex-col gap-3 min-h-[50px]"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {block.children && block.children.length > 0 ? (
          block.children.map((childBlock, cIdx) => (
            <div key={childBlock.id}>
              {renderAssembledBlockInstance(childBlock, cIdx, true)}
            </div>
          ))
        ) : (
          <div className="text-[11px] text-sky-850 font-black italic flex items-center h-full px-1">
            <span>⚙ 여기에 움직임/생김새 블록을 드래그하거나 클릭하여 조립해 봐!</span>
          </div>
        )}
      </div>
    ) : undefined;

    return (
      <div
        draggable={isCorrect !== true && !isSimulating}
        onDragStart={(e) => {
          e.stopPropagation();
          handleAssembledDragStart(e, block.id, idx);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          
          const assembledId = e.dataTransfer.getData('text/assembled-id');
          const srcIndexStr = e.dataTransfer.getData('text/assembled-index');
          const newBlockName = e.dataTransfer.getData('text/plain');

          if (assembledId) {
            sounds.playClick();
            moveBlockToTopLevel(assembledId, idx);
          } else if (srcIndexStr !== '') {
            const srcIdx = parseInt(srcIndexStr, 10);
            sounds.playClick();
            reorderBlocks(srcIdx, idx);
          } else if (newBlockName && !isChecking && isCorrect !== true) {
            sounds.playClick();
            insertBlockAt(newBlockName, idx);
          }
        }}
        className={`
          relative group transition-all duration-200
          ${isCurrentAction ? 'ring-4 ring-amber-400 scale-[1.01] z-20' : ''}
          ${isNested ? 'ml-1' : ''}
          ${draggedBlockIndex === idx && !isNested ? 'opacity-40 border-2 border-dashed border-sky-400' : ''}
        `}
        onClick={(e) => {
          e.stopPropagation();
          if (isCorrect !== true && !isSimulating) {
            sounds.playClick();
            removeBlock(block.id);
          }
        }}
        title={isNested ? "클릭하면 조립 칸에서 바로 쏙 빠져나가 지워져요!" : "지우고 싶으면 가볍게 마우스로 클릭해 봐! ❌"}
      >
        {!isNested && (
          <span className="absolute -left-6 top-3 bg-slate-200 text-slate-600 text-[9px] font-black px-1.5 py-0.5 rounded border border-slate-300">
            #{idx + 1}
          </span>
        )}
        <EntryBlock
          block={bInfo}
          isInteractive={false}
          showJigsawSlots={!isNested}
          puzzleSlotBg="bg-slate-150"
          innerContent={innerContent}
        >
          {renderBlockParams(block.name, block.id)}
        </EntryBlock>
        
        {isCorrect !== true && !isSimulating && (
          <span className="absolute right-3 top-3.5 opacity-0 group-hover:opacity-100 bg-rose-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded shadow whitespace-nowrap transition cursor-pointer select-none">
            지우기 ❌
          </span>
        )}
      </div>
    );
  };

  const handleNextMission = () => {
    sounds.playClick();
    fetchMission(difficulty, 'success');
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-sky-50/20" id="coco-ai-arena">
      
      {/* Top Controls panel - ultra cute & modern */}
      <div className="bg-white rounded-3xl border-4 border-amber-300 shadow-lg p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookMarked className="w-8 h-8 text-amber-500 shrink-0" />
          <div>
            <h2 className="font-black text-slate-800 text-lg leading-tight flex items-center gap-1.5">
              <span>🐢 코코의 실시간 인공지능 코딩 교실</span>
            </h2>
            <p className="text-[11px] text-slate-500 font-bold mt-0.5">
              거북이 탐험가 코코가 친구를 위해 매번 색다르고 재미있는 5학년 실과 맞춤 퀴즈를 직접 발급해 줘! 💕
            </p>
          </div>
        </div>

        {/* Difficulty Controls */}
        <div className="flex items-center gap-1.5 self-stretch md:self-auto shrink-0 bg-slate-50 p-1.5 rounded-2xl border-2 border-slate-200">
          {(['쉬움', '보통', '도전'] as const).map((diff) => (
            <button
              key={diff}
              disabled={isLoading || isChecking}
              onClick={() => { sounds.playClick(); setDifficulty(diff); }}
              className={`
                flex-1 md:flex-initial px-4 py-2 text-xs font-black rounded-xl transition duration-155 cursor-pointer flex flex-col items-center justify-center min-w-[75px]
                ${difficulty === diff
                  ? 'bg-amber-400 text-slate-950 border-2 border-amber-500 shadow-md font-black scale-102'
                  : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
                }
              `}
            >
              <span className="block text-[11px]">
                {diff === '쉬움' ? '⭐ 기초' : diff === '보통' ? '⚙️ 보통' : '🔥 도전'}
              </span>
              <span className="block text-[8px] opacity-75 font-bold">
                {diff === '쉬움' ? '순차이동' : diff === '보통' ? '반복수정' : '조건제어'}
              </span>
            </button>
          ))}
        </div>

        {/* Dynamic Achievements badge */}
        <div className="relative">
          <button
            onClick={() => { sounds.playClick(); setShowBadgeHelp(!showBadgeHelp); }}
            className="w-full bg-teal-50 hover:bg-teal-100 rounded-2xl border-2 border-teal-300 px-4 py-2 text-center shrink-0 flex items-center justify-between gap-2 shadow-sm animate-bounce cursor-pointer transition active:scale-95"
            title="클릭해서 AI 뱃지의 역할을 알아보세요!"
          >
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-teal-600" />
              <div className="text-left">
                <span className="block text-[8px] font-black text-teal-600 font-mono tracking-wide">성공 뱃지 수령증</span>
                <span className="text-xs font-serif font-black text-slate-800">🎖️ AI 뱃지: {successCount}개</span>
              </div>
            </div>
            <span className="text-[10px] text-teal-500 font-black bg-white rounded-full w-4 h-4 flex items-center justify-center border border-teal-200">?</span>
          </button>

          {/* AI Badge helper popover balloon */}
          <AnimatePresence>
            {showBadgeHelp && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-72 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-2xl p-4.5 shadow-xl border-4 border-white z-50 text-left"
              >
                <div className="relative">
                  {/* Speech bubble pointer hook */}
                  <div className="absolute -top-6 right-6 w-3 h-3 bg-teal-500 rotate-45 border-l-2 border-t-2 border-white pointer-events-none" />
                  <h4 className="text-xs font-black flex items-center gap-1 mb-1 text-yellow-200">
                    <Trophy className="w-4 h-4 shrink-0 fill-current" />
                    AI 뱃지의 엄청난 역할! ⭐
                  </h4>
                  <p className="text-[10px] font-bold leading-relaxed opacity-95">
                    AI 코딩 교실 문제를 바르게 풀 때마다 받는 이 귀중한 뱃지는, 친구가 **자율주행차나 안전 신호등처럼 상황을 척척 탐지하는 인공지능 센서 회로 제어력**을 획득했음을 증명해 줍니다!
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-white/20 flex items-center justify-between gap-2 text-[9px] font-black text-yellow-100">
                    <span>🐢 코코가 추천하는 AI 캡틴 자격증!</span>
                    <button
                      onClick={() => setShowBadgeHelp(false)}
                      className="px-2 py-0.5 bg-white/25 hover:bg-white/40 rounded text-white cursor-pointer"
                    >
                      닫기
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 🔴 GIANT PROMINENT PROBLEM DIALOGUE CARD - EXTREMELY VISIBLE */}
      <div className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-250 rounded-[35px] border-8 border-white shadow-xl p-5 md:p-8 flex flex-col xl:flex-row gap-6 items-stretch relative overflow-hidden" id="prominent-mission-card">
        {/* Soft floating background light effect */}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-white/20 pointer-events-none" />

        {/* Dynamic character portrait */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center gap-1.5 bg-white/70 p-4 rounded-3xl border-2 border-amber-400/50 min-w-[140px] text-center">
          <div className="relative">
            <TurtleCharacter
              size={64}
              rotation={isCorrect ? 90 : 0}
              isMoving={isChecking || isCorrect === true}
            />
            {isCorrect === true && (
              <span className="absolute -top-4 -right-4 text-2xl animate-bounce">💖</span>
            )}
            {isChecking && (
              <span className="absolute -bottom-2 -right-2 text-sm bg-slate-900 text-white rounded-full p-0.5 animate-spin">🔎</span>
            )}
          </div>
          <span className="text-[10px] font-black text-teal-700 mt-2">🐢 AI 동반자 코코</span>
        </div>

        {/* Bubble Speech Section */}
        <div className="flex-1 flex flex-col justify-center space-y-2">
          {isLoading ? (
            <div className="h-24 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-8 h-8 text-slate-800 animate-spin" />
              <span className="text-xs text-slate-800 font-black">코코가 네 실력에 맞춰서 새로운 미션 카드를 적어오고 있어... 🐢💭</span>
            </div>
          ) : (
            <div className="bg-white/90 rounded-2xl p-4 border border-amber-300 relative h-full flex flex-col justify-center shadow-inner">
              <span className="text-[9.5px] font-black text-amber-700 block mb-1 tracking-wider uppercase">
                💬 코코가 건네는 상냥한 코딩 대화
              </span>
              <p className="text-xs md:text-sm text-slate-800 font-bold leading-relaxed whitespace-pre-line select-text">
                {mission?.speech}
              </p>
            </div>
          )}
        </div>

        {/* Quest requirements side panel - Large and Deep Dark contrast to attract the eye */}
        {!isLoading && mission && (
          <div className="w-full xl:w-96 flex-shrink-0 bg-slate-900 text-slate-100 p-5 rounded-3xl border-4 border-slate-750 flex flex-col justify-between shadow-2xl">
            <div>
              <span className="inline-block text-[10px] font-black text-slate-950 bg-amber-400 px-3 py-1 rounded-full uppercase tracking-widest mb-3 animate-pulse">
                🎯 꼭 해결해야 할 무대 임무
              </span>
              
              {/* LARGE TEXT HEADER FOR THE MISSION QUESTION */}
              <h1 className="font-extrabold text-base md:text-lg text-white mb-2 leading-snug border-b-2 border-slate-850 pb-2">
                📢 {mission.mission_title}
              </h1>

              {/* DYNAMIC SITUATION QUESTION DETAIL */}
              <p className="text-xs text-amber-200 leading-relaxed font-bold whitespace-pre-line select-text">
                {mission.mission_description}
              </p>
            </div>

            {/* Recommended palette tags Shelf */}
            <div className="mt-4 pt-4 border-t-2 border-slate-800">
              <span className="text-[10px] font-black text-slate-400 block mb-2">
                💡 추천 조립 블록 (이 블록들을 잘 활용해 봐):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {mission.recommended_blocks.map((b, i) => (
                  <span
                    key={i}
                    className="text-[9px] px-2.5 py-1 rounded-xl bg-slate-800 border-2 border-slate-700 text-teal-300 font-black"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Assembly Work Desk & VISUAL SIMULATION STAGE MULTI-LAYOUT */}
      {!isLoading && mission && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          
          {/* Column 2: Block Palette Selection (Basket) - Rendered visually in the middle */}
          <div className="xl:order-2 xl:col-span-3 bg-white rounded-[35px] border-4 border-slate-200 shadow-sm p-4 md:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-150 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-teal-500 block animate-pulse" />
                  <h3 className="font-black text-slate-800 text-md tracking-tight">
                    🧺 코코의 코딩 블록 바구니
                  </h3>
                </div>
                <span className="text-[9px] font-black text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">
                  드래그 또는 클릭해서 조립!
                </span>
              </div>

              <span className="text-[10px] text-slate-400 font-bold block mb-4">
                👇 아래 블록들을 꾹 누른 채로 오른쪽 조립판으로 끌어다 넣거나(드래그), 콕 터치해 봐!
              </span>

              <div className="space-y-2.5 flex flex-col overflow-y-auto max-h-[620px] pr-1 py-1 custom-scrollbar">
                {(() => {
                  const baseCommon = [
                    "이동 방향으로 1만큼 움직이기",
                    "오른쪽으로 90도 회전하기",
                    "왼쪽으로 90도 회전하기",
                    "다음 모양으로 바꾸기",
                    "모양 숨기기",
                    "모양 보이기",
                    "소리 재생하기",
                    "1초 기다리기",
                    "이동 방향을 180도로 정하기",
                    "x: 1, y: 2 위치로 이동하기",
                    "보석 획득! 말하기"
                  ];
                  
                  const seen = new Set<string>();
                  const result: string[] = [];
                  
                  // Add recommended blocks first
                  mission.recommended_blocks.forEach(b => {
                    const trimmed = b.trim();
                    if (trimmed && !seen.has(trimmed)) {
                      seen.add(trimmed);
                      result.push(b);
                    }
                  });
                  
                  // Add common blocks next
                  baseCommon.forEach(c => {
                    if (!seen.has(c)) {
                      seen.add(c);
                      result.push(c);
                    }
                  });
                  
                  return result.map((blockName, i) => {
                    const bInfo = makeBlockInfo(blockName);
                    return (
                      <div
                        key={i}
                        draggable={isCorrect !== true && !isChecking}
                        onDragStart={(e) => handleDragStart(e, blockName)}
                        className="group cursor-grab active:cursor-grabbing transform hover:scale-[1.01] transition"
                        title="이 블록을 드래그해서 오른쪽 조립판으로 옮겨봐!"
                      >
                        <EntryBlock
                          block={bInfo}
                          isInteractive={isCorrect !== true && !isChecking}
                          onClick={() => handleBlockClick(blockName)}
                        />
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Little tips */}
            <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100 text-[10px] text-teal-800 font-bold leading-relaxed mt-4">
              ✨ 5학년 실과 교과서 Tip:<br />
              코딩할 때는 명령어가 실행되는 **순서(순차)**와 특정 횟수만큼 동작을 **반복(반복)**하는 것이 대단히 중요해!
            </div>
          </div>

          {/* Column 1: Live Ocean Playground Simulator Grid Stage! - Rendered visually on the left */}
          <div className="xl:order-1 xl:col-span-5 bg-slate-50 rounded-[35px] border-4 border-slate-350 shadow-xl overflow-hidden flex flex-col justify-between">
            {/* App/Game title bar header resembling real Entry player */}
            <div className="bg-slate-200 px-5 py-3.5 border-b-2 border-slate-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-450 block" />
                  <span className="w-3 h-3 rounded-full bg-amber-400 block" />
                  <span className="w-3 h-3 rounded-full bg-teal-400 block" />
                </div>
                <span className="text-xs font-black text-slate-700 font-sans tracking-tight ml-1.5">
                  🖥️ 엔트리 실행 화면 (Entry Player Studio)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-block w-2.5 h-2.5 rounded-full ${isSimulating ? 'bg-emerald-500 animate-ping' : 'bg-slate-405'}`} />
                <span className="text-[10.5px] font-mono font-black text-slate-600">
                  {isSimulating ? '실행중 (RUN)' : '정지됨 (IDLE)'}
                </span>
              </div>
            </div>

            {/* Main Arena viewport */}
            <div className="p-5 flex-1 flex flex-col justify-center items-center bg-blue-50/20">
              <div className="w-full text-center mb-3">
                <p className="text-[10.5px] text-slate-500 font-bold leading-relaxed">
                  🐢 거북이 코코의 5x5 바다 탐사 보드판을 실제 엔트리 작품처럼 조종하고 전후좌우 동작을 확인해봐!
                </p>
              </div>

              {/* Enlarged 5x5 Grid Wrapper with customizable layout and coordinate axis options! */}
              <div 
                className={`
                  relative w-full max-w-[420px] md:max-w-[450px] aspect-square bg-[#d9e9f9] rounded-2xl border-4 border-sky-300 shadow-inner overflow-hidden p-3.5 flex flex-col justify-between
                  transition-all duration-300
                `}
                style={{
                  backgroundImage: showGridScreen 
                    ? 'radial-gradient(rgba(14, 165, 233, 0.15) 1.5px, transparent 1.5px)' 
                    : 'none',
                  backgroundSize: '24px 24px',
                }}
              >
                {/* Coordinate Center Axis line overlays like Entry's standard sheet */}
                {showGridScreen && (
                  <>
                    {/* Center vertical Y=0 axis line */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 border-l border-dashed border-sky-400/40 z-0 pointer-events-none" />
                    {/* Center horizontal X=0 axis line */}
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 border-t border-dashed border-sky-400/40 z-0 pointer-events-none" />
                    {/* Coordinates guide label badges */}
                    <div className="absolute top-1 left-1 bg-white/70 backdrop-blur-xs px-1 rounded-xs border border-sky-200 text-[8px] font-mono text-sky-700 pointer-events-none">
                      Y: 120
                    </div>
                    <div className="absolute bottom-1 left-1 bg-white/70 backdrop-blur-xs px-1 rounded-xs border border-sky-200 text-[8px] font-mono text-sky-700 pointer-events-none">
                      Y: -120
                    </div>
                    <div className="absolute top-1 right-1 bg-white/70 backdrop-blur-xs px-1 rounded-xs border border-sky-200 text-[8px] font-mono text-sky-700 pointer-events-none">
                      X: 160
                    </div>
                    <div className="absolute top-1 left-10 lg:left-12 bg-white/70 backdrop-blur-xs px-1 rounded-xs border border-sky-200 text-[8px] font-mono text-sky-700 pointer-events-none">
                      X: -160
                    </div>
                  </>
                )}

                {/* Grid grid container */}
                <div className="grid grid-cols-5 gap-2 relative w-full h-full z-10">
                  {/* Visual Trail SVG Tracing */}
                  {simTrace.length > 1 && (
                    <svg className="absolute inset-0 pointer-events-none w-full h-full opacity-70 z-10">
                      <polyline
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={simTrace
                          .map(p => `${p.x * 20 + 10}% ${p.y * 20 + 10}%`)
                          .join(' ')}
                        strokeDasharray="4 4"
                        className="animate-pulse"
                      />
                    </svg>
                  )}

                  {Array.from({ length: 5 }).map((_, y) => (
                    <React.Fragment key={y}>
                      {Array.from({ length: 5 }).map((_, x) => {
                        const isTurtleHere = simTurtlePos.x === x && simTurtlePos.y === y;
                        const isStartHere = x === 1 && y === 2;
                        const isTargetHere = elements.target && elements.target.x === x && elements.target.y === y;
                        const isObstacleHere = elements.obstacle && elements.obstacle.x === x && elements.obstacle.y === y;
                        const isJewelHere = elements.jewel && elements.jewel.x === x && elements.jewel.y === y;

                        // Entry style pixel translation helper
                        const EntryX = (x - 2) * 80;
                        const EntryY = (2 - y) * 60;

                        return (
                          <div
                            key={x}
                            className={`
                              relative rounded-xl border flex flex-col items-center justify-center transition-all duration-300 aspect-square select-none
                              ${isTurtleHere 
                                ? 'bg-sky-200/90 border-sky-500 z-20 shadow-lg scale-102 ring-4 ring-sky-300' 
                                : isObstacleHere
                                ? 'bg-red-50/90 border-red-350'
                                : isTargetHere || isJewelHere
                                ? 'bg-emerald-50/90 border-emerald-350 animate-pulse ring-2 ring-emerald-300'
                                : 'bg-white/85 border-sky-100/60 hover:bg-white'
                              }
                            `}
                          >
                            {/* Anchor Grid coordinate number */}
                            {showGridScreen && (
                              <span className="absolute bottom-0.5 right-1 text-[7.5px] text-sky-600/70 font-mono scale-[0.8] select-none pointer-events-none">
                                ({EntryX},{EntryY})
                              </span>
                            )}

                            {/* Grid Index label top left */}
                            <span className="absolute top-0.5 left-1 text-[7.5px] text-slate-400 font-mono select-none pointer-events-none">
                              {x},{y}
                            </span>

                            {isStartHere && !isTurtleHere && (
                              <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[8px] bg-sky-100/90 text-sky-700 px-1 py-0.5 rounded border border-sky-200 font-black select-none pointer-events-none">
                                시작위치
                              </span>
                            )}

                            {isTargetHere && (
                              <span className="text-2xl animate-bounce drop-shadow">
                                {elements.targetEmoji || '🍀'}
                              </span>
                            )}

                            {isObstacleHere && (
                              <span className="text-2xl animate-pulse">
                                {elements.targetEmoji || '🚧'}
                              </span>
                            )}

                            {isJewelHere && (
                              <span className="text-2xl animate-bounce drop-shadow">
                                {elements.targetEmoji || '💎'}
                              </span>
                            )}

                            {isTurtleHere && (
                              <div className="relative z-30 flex items-center justify-center">
                                {/* 🔴 Entry-Style Movement Direction (이동 방향) Red Arrow Indicator Line */}
                                <div
                                  style={{
                                    transform: `rotate(${simTurtleAngle}deg)`,
                                  }}
                                  className="absolute w-12 h-1 flex items-center justify-end pointer-events-none transition-transform duration-300 z-20"
                                >
                                  {/* Red line vector */}
                                  <div className="w-8 h-[2px] bg-rose-500 opacity-80 shadow-xs" />
                                  {/* Red arrow head */}
                                  <div className="w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[6px] border-l-rose-500 opacity-80" />
                                </div>

                                {/* Scale Turtle Coco up considerably for excellent visibility! */}
                                <TurtleCharacter
                                  size={46}
                                  rotation={simTurtleAngle + 90}
                                  shape={simTurtleShape}
                                  isMoving={isSimulating}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}

                  {/* Balloon speech on grid */}
                  <AnimatePresence>
                    {simSpeech && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute bottom-2 left-2 right-2 bg-slate-900 border-2 border-slate-700 text-white shadow-xl text-center py-2.5 px-4 rounded-xl text-xs font-black z-30 select-text"
                      >
                        💬 코코: {simSpeech}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Real-time coordinates dashboard board readout */}
              <div className="w-full max-w-[420px] md:max-w-[450px] mt-4 bg-slate-900 text-slate-100 p-3 rounded-2xl border-2 border-slate-700 font-mono text-[10px] md:text-xs">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-center">
                  <div className="bg-slate-800 py-1.5 px-2.5 rounded-lg border border-slate-700">
                    <span className="text-slate-400 block text-[9px] font-sans">이름(Entity)</span>
                    <span className="text-teal-400 font-black">🐢 코코</span>
                  </div>
                  <div className="bg-slate-800 py-1.5 px-2.5 rounded-lg border border-slate-700">
                    <span className="text-slate-400 block text-[9px] font-sans">좌표 (X)</span>
                    <span className="text-amber-300 font-bold">{(simTurtlePos.x - 2) * 80}</span>
                  </div>
                  <div className="bg-slate-800 py-1.5 px-2.5 rounded-lg border border-slate-700">
                    <span className="text-slate-400 block text-[9px] font-sans">좌표 (Y)</span>
                    <span className="text-amber-300 font-bold">{(2 - simTurtlePos.y) * 60}</span>
                  </div>
                  <div className="bg-slate-800 py-1.5 px-2.5 rounded-lg border border-slate-700">
                    <span className="text-slate-400 block text-[9px] font-sans">방향 (Angle)</span>
                    <span className="text-teal-300 font-bold">{simTurtleAngle}°도</span>
                  </div>
                </div>
                <div className="mt-2 text-center text-slate-400 font-sans text-[9px] font-bold">
                  {isSimulating ? (
                    <span className="text-emerald-400 animate-pulse">
                      ⚡ 대기 중인 블록 {assembledBlocks.length}개 중 [{simStepIdx + 1}번째] 명령 조각을 실행하고 있어요!
                    </span>
                  ) : (
                    <span>💤 정지 상태 - 조립 완료 후 아래 🎮 실행 단추를 눌러주세요.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Official Entry controller bezel bar */}
            <div className="bg-slate-200 p-4 border-t border-slate-350 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
              {/* Execute and Stop buttons */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                {isSimulating ? (
                  <button
                    onClick={() => { sounds.playClick(); simIdRef.current++; resetSimulationState(); }}
                    className="flex-1 sm:flex-initial py-2 px-4 bg-rose-500 hover:bg-rose-400 text-white rounded-xl font-black text-xs cursor-pointer shadow-md transition duration-150 active:scale-95 flex items-center justify-center gap-1.5"
                    title="프로그램을 즉시 종료하고 정지합니다"
                  >
                    <span className="inline-block w-2.5 h-2.5 bg-white rounded-xs animate-ping" />
                    <span>⏹️ 정지하기</span>
                  </button>
                ) : (
                  <button
                    disabled={assembledBlocks.length === 0}
                    onClick={runSimulationAndCheck}
                    className="flex-1 sm:flex-initial py-2 px-4 bg-teal-500 hover:bg-teal-400 text-white disabled:bg-slate-300 disabled:text-slate-400 rounded-xl font-black text-xs cursor-pointer shadow-md transition duration-150 active:scale-95 flex items-center justify-center gap-1.5"
                    title="조립한 블록 코드들을 기동합니다"
                  >
                    <span>▶️ 시작하기</span>
                  </button>
                )}

                <button
                  onClick={resetSimulationState}
                  className="py-2 px-3.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl font-bold text-xs cursor-pointer transition duration-150 flex items-center justify-center gap-1"
                  title="바다 위치를 처음 시작 위치(1,2)로 복귀시킵니다"
                >
                  <span>🔄 처음으로</span>
                </button>
              </div>

              {/* Grid show trigger */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <label className="flex items-center gap-1.5 text-xs text-slate-755 font-black cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={showGridScreen}
                    onChange={(e) => { sounds.playClick(); setShowGridScreen(e.target.checked); }}
                    className="rounded-md border-slate-300 text-sky-600 focus:ring-sky-450 w-4 h-4 cursor-pointer"
                  />
                  <span>📍 모눈 격자 표시</span>
                </label>
              </div>

              {/* Simulation Speed Segment controls */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-300 w-full sm:w-auto">
                <span className="text-[9px] font-black text-slate-500 px-1 font-sans">속도:</span>
                {([
                  { label: '🐌 느림', value: 1500 },
                  { label: '🚗 보통', value: 850 },
                  { label: '⚡ 빠름', value: 350 }
                ] as const).map((spd) => (
                  <button
                    key={spd.value}
                    onClick={() => { sounds.playClick(); setSimIntervalMs(spd.value); }}
                    className={`
                      text-[9.5px] px-2 py-1 rounded-lg font-black transition duration-100 cursor-pointer
                      ${simIntervalMs === spd.value 
                        ? 'bg-sky-500 text-white shadow-xs' 
                        : 'text-slate-600 hover:bg-slate-100'
                      }
                    `}
                  >
                    {spd.label.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Right Workshop assembly canvas */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              xl:order-3 xl:col-span-4 rounded-[35px] border-4 p-5 md:p-6 flex flex-col justify-between min-h-[400px] transition-all duration-200 shadow-lg
              ${isDragHovered 
                ? 'bg-amber-50/80 border-dashed border-amber-400 ring-4 ring-amber-300/30' 
                : 'bg-slate-100 border-slate-300'
              }
            `}
            id="assembly-drop-zone"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <span className="text-[11px] font-black text-slate-650 uppercase tracking-widest font-mono flex items-center gap-1.5">
                  💻 내 블록 조립판 (ENTRY)
                </span>
                <button
                  disabled={assembledBlocks.length === 0 || isChecking || isCorrect === true || isSimulating}
                  onClick={handleClearBlocks}
                  className="flex items-center gap-1 text-[10px] font-black text-rose-600 hover:text-rose-500 transition duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>조립판 비우기 🧹</span>
                </button>
              </div>

              {/* Stack representation of assembled elements */}
              <div className="space-y-3 relative pl-3 border-l-4 border-dashed border-slate-300">
                {assembledBlocks.length === 0 ? (
                  <div className="border-4 border-dashed border-slate-300 bg-white p-10 rounded-2xl text-center flex flex-col items-center justify-center min-h-[220px]">
                    <HelpCircle className="w-12 h-12 text-slate-300 animate-bounce mb-3" />
                    <span className="text-xs text-slate-400 font-black leading-relaxed">
                      현재 조립판이 깨끗하게 비어 있어!<br />
                      <span className="text-teal-600">왼쪽의 블록들을 꾹 잡고 이쪽으로 끌어서 놓거나(드래그)</span>, 가볍게 터치해서 나란히 연결해 봐! ✨
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {assembledBlocks.map((block, idx) => renderAssembledBlockInstance(block, idx))}
                  </div>
                )}
              </div>
            </div>

            {/* Submitting evaluate region */}
            <div className="mt-8 pt-4 border-t-2 border-slate-200">
              {isCorrect === true ? (
                <div className="space-y-4 bg-white p-5 rounded-3xl border-4 border-emerald-300 shadow-md">
                  <h4 className="text-xs font-black text-emerald-800 flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="w-5 h-5 text-emerald-500 animate-bounce" />
                    🎉 거북이 코코의 칭찬 상장 수여!
                  </h4>
                  <p className="text-slate-600 text-xs font-semibold leading-relaxed whitespace-pre-line select-text font-medium">
                    {feedback}
                  </p>

                  {/* Highlighted AI Captain Congratulation Frame */}
                  <div className="bg-gradient-to-r from-amber-500/10 via-teal-500/10 to-emerald-500/10 rounded-2xl p-4.5 border-2 border-teal-250 text-left relative overflow-hidden">
                    <span className="absolute bottom-1 right-2 text-3xl opacity-25 pointer-events-none select-none">👑</span>
                    <p className="text-xs font-black text-teal-850">
                      좋아요! 이제 {userName || '친구'}{hasBatchim(userName || '친구') ? '이' : ''}만의 프로그램을 만들 준비가 되었어요! 🚀🐢
                    </p>
                    <p className="text-[10px] text-slate-500 font-bold mt-1 leading-normal">
                      인공지능 코코 코딩 교실 미션을 멋지게 통과하며 총 **{successCount + 1}개**의 AI 뱃지 가치를 드높였습니다! 세상 모든 복잡한 조건 제어와 센싱을 풀어낼 기초와 추진력을 다졌으니 이제 자유로운 모험을 나설 수 있게 되었습니다!
                    </p>
                  </div>

                  <button
                    onClick={handleNextMission}
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-xs tracking-wider transition duration-150 cursor-pointer flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                  >
                    <span>새로운 AI 탐험 미션 발급하기 ➡️</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedback && isCorrect === false && (
                    <div className="px-4 py-3.5 bg-rose-50 text-rose-850 border-4 border-rose-100 rounded-2xl text-[11px] font-semibold leading-relaxed">
                      <div className="flex gap-2 items-start">
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-xs mb-1 text-rose-900">💡 코코의 친절한 코딩 힌트 정거장</p>
                          <p className="whitespace-pre-line leading-relaxed select-text">{feedback}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dramatic Play / Submit trigger */}
                  <button
                    disabled={assembledBlocks.length === 0 || isChecking || isSimulating}
                    onClick={runSimulationAndCheck}
                    className={`
                      w-full py-4.5 text-xs font-black tracking-widest rounded-2xl shadow-lg transition-all duration-155 cursor-pointer flex items-center justify-center gap-2
                      ${isSimulating
                        ? 'bg-amber-400 text-slate-950 animate-pulse cursor-not-allowed border-b-4 border-amber-600'
                        : isChecking
                        ? 'bg-slate-350 text-slate-600 cursor-not-allowed'
                        : assembledBlocks.length === 0
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-slate-900 text-amber-300 hover:bg-slate-800 hover:text-white border-b-4 border-slate-950'
                      }
                    `}
                  >
                    <Brain className="w-5 h-5 fill-current" />
                    <span>
                      {isSimulating
                        ? '거북이 코코가 바다를 건너가고 있어... 🐢🌊'
                        : isChecking
                        ? '코코가 코드를 검사하고 있어... 🧐🔎'
                        : '🎬 코드 전송 및 시뮬레이션 가동! 🚀'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
