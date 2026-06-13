/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { sounds } from '../utils/sound';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// Pre-defined student questions to easily click
const PRESETS = [
  { text: '변수가 도대체 뭐야? 🎒', query: '초등학교 5학년 수준에서 엔트리 변수가 무엇인지 쉽고 재밌게 대답해줘!' },
  { text: '교대로 걷는 반복하기! 🔄', query: '반복하기 블록이 왜 중요하고 유용한지 가르쳐줘!' },
  { text: '말하기와 생각하기 차이! 💭', query: '말풍선 종류에 어떤 차이가 있는지 눈높이에 맞춰 설명해줘!' },
  { text: '이동방향 vs 방향이 뭐야? 🧭', query: '이동 방향과 실제 바라보는 회전 방향의 비밀을 가르쳐줘!' }
];

export default function AiTeacherSide({ onClose }: { onClose?: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '안녕 반가워! 🙋‍♂️✨ 나는 너의 친근한 코딩 탐험가 친구이자 AI 파트너인 **코코(COCO)**야! 🐢\n\n코딩 공부를 하다가 막히거나 아리송한 개념(변수, 신호, 흐름 반복, 복제 등)이 있다면 언제든지 나에게 편하게 물어봐! 5학년 친구의 눈높이에 맞춰서 아~주 재미있고 귀엽게 설명해 줄게. 👇 추천 질문을 눌러보거나 타자로 질문해 봐!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    sounds.playClick();
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '연결 오류');
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error: any) {
      console.error(error);
      // Give simulated graceful helpful response if missing API key
      const isApiKeyMissing = error.message?.includes('GEMINI_API_KEY');
      const fallbackReply = isApiKeyMissing
        ? `앗! 코딩 탐험선에 인터넷 신호(API Key)가 아직 충전되지 않아서 실시간 수다는 불가능해! 📡💔\n\n하지만 걱정하지 마! 우측의 **💡 추천 질문**을 클릭하면, 내가 너를 위해 미리 야심차게 준비해둔 코딩 비법 보관함을 즉석에서 열어줄게! 다른 비밀 버튼도 눌러보자! 👇`
        : `어라라! 내가 잠깐 꿀맛 나는 등껍질 영양간식을 먹으러 숨어버렸나 봐! 🍎 조금 있다가 다시 똑같이 콕콕 말 걸어주면 아주 친절하게 알려줄게! ❤️`;

      setMessages((prev) => [...prev, { role: 'assistant', content: fallbackReply }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Preset trigger with simulated replies based on queries
  const handlePresetClick = (preset: typeof PRESETS[0]) => {
    sounds.playClick();
    const text = preset.text;
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setIsLoading(true);

    setTimeout(() => {
      let reply = '';
      if (preset.text.includes('변수')) {
        reply = `**변수**는 정말 정말 편리한 **'이름표가 달린 투명 수납 상자'** 같아! 📦✨
        
쉽게 바나나랑 컵 비유로 알아볼까?
1. 게임 시작할 땐 수납장에 이름표 '동전 개수'를 떡 붙여놓고 그 속에 사탕 0개(0)를 세팅해! 🪙
2. 거북이가 동전을 냠냠 획득하면 수납상자를 열어서 기존 개수에 **"내 점수에 1만큼 더하기"**로 눈금을 쏙 정산하는 거야!
3. 장애물 미사일에 부딪혔을 땐 하트 수납함에 하트 개수를 **"-1만큼 더하기"**해서 깎을 수도 있어.

즉, **상시변하는 소중한 숫자나 문자 단어**를 기억해 놓는 똑똑한 보물 컵이라고 기억해 줘! 🐢🎉`;
      } else if (preset.text.includes('반복')) {
        reply = `하늘색 **[흐름 - 반복하기]** 블록을 안 쓰고 거북이가 10걸음을 씩씩하게 일렬로 걷게 하려면 어떻게 해야 할까? 😱
        
우리는 아마 \`앞으로 1칸 이동하기\` 보라색 블록을 도화지에 **10개나 복사해서** 길 위에 무식하게 1열 횡대로 붙여야만 할 거야! 너무 비효율적이지?
여기에 하늘색 **\`10번 반복하기\`** 지령을 씌우고 그 속에 이동 블록 단 하나만 조립해 장착하면?
컴퓨터가 "좋아! 이 행동을 10번 힘차게 대리로 뺑뺑이 돌려줄게!"라며 뚝딱 자동화 수령을 완수해!

코드가 진짜 귀엽고 줄어드니까 컴퓨터 용량도 가벼워져! 그래서 코딩의 달인들은 항상 반복 지령을 제일 먼저 쓴단다! 🔄🍀`;
      } else if (preset.text.includes('말하기')) {
        reply = `이거 처음 탐험할 때 오답을 많이 내는 헷갈리는 질문이야! 내가 정답의 돋보기를 건네줄게! 👂💡

1. **"~라고 말하기" 블록 (분홍색)**:
   - 만화책 캐릭터 머리 옆에 생기는 보글보글 **'대사 말풍선'**이야!
   - 2초 동안 말하기 블록을 쓰고 연달아서 다른 수다를 붙이면 연극 무대처럼 캐릭터들이 교대로 대화하는 듯한 모습을 꾸밀 수 있어! 💬

2. **"~라고 생각하기" 블록**:
   - 몽실몽실 솜사탕 구름 모양(\`☁️\`) 말풍선이 캐릭터 이마 옆에 동동 띄워져서, 소리는 안 내고 '흐음... 보석 상자가 어디 숨어 있을까?' 조용히 성찰할 때 딱이야!

눈으로 나타나는 모양 전술이 완전히 다르니까, 아기자기한 동화 극을 장식할 때 입맛대로 알맞은 블록을 골라보렴!`;
      } else {
        reply = `오호! 실제로 앞으로 나아가는 화살표 나침반과, 몸 머리가 쳐다보는 기본 회전 방향의 숨겨진 차이점을 눈치챘구나! 완전 5학년 상위 1% 실력인걸? 🧭✨

1. **이동 방향(보라색 화살표)**:
   - 실제로 거북이가 전진 명령을 수락했을 때 **영차영차 미끄러져 갈 진짜 전진 좌표선**이야!
   - 그래서 등껍질 방향이 어디로 뒤틀려 있든 상관없이, 이 나침반 화살표 방향을 향해 조준 사격하듯 걸어가게 되어 있지!

2. **기본 방향 (몸 방향)**:
   - "이동 방향"과 다르게, 캐릭터 그림 자체가 비뚤어지게 도는 회전각이나 전체 비주얼 오리엔테이션을 제어해!

게걸음을 치며 앞으로 나아갈 것인지, 몸 각도 자체를 수려하게 꺾어서 정방향 전진할 것인지의 미세한 비밀이니까! 퀴즈 풀며 다시 한번 쏙 이해해보자! 🐢💖`;
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      setIsLoading(false);
    }, 700);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700/60 text-slate-100 shadow-2xl overflow-hidden">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-400 animate-pulse" />
          <h3 className="font-bold text-sm tracking-tight text-teal-300">🐢 코코의 코딩 힌트방</h3>
        </div>
        {onClose && (
          <button
            onClick={() => { sounds.playClick(); onClose(); }}
            className="p-1.5 rounded-full hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Recommended Presets Drawer */}
      <div className="p-3 bg-slate-800/40 border-b border-slate-800 flex flex-col gap-1.5">
        <span className="text-[11px] font-bold text-amber-300 tracking-wider uppercase mb-1">
          💡 코코에게 코딩 비법 물어보기
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              disabled={isLoading}
              onClick={() => handlePresetClick(p)}
              className="text-left text-[11px] p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/50 rounded-lg text-slate-200 transition duration-150 text-ellipsis overflow-hidden whitespace-nowrap active:scale-95 disabled:opacity-50"
            >
              {p.text}
            </button>
          ))}
        </div>
      </div>

      {/* Dialogue Message Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Sender Flag */}
            <span className="text-[10px] text-slate-400 font-mono mb-1 px-1">
              {m.role === 'user' ? '우리 5학년 단짝 친구 🙋' : '코딩 어시스턴트 코코 🐢💬'}
            </span>

            {/* Bubble */}
            <div
              className={`
                max-w-[88%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-sm
                ${
                  m.role === 'user'
                    ? 'bg-teal-500 text-slate-950 font-bold rounded-tr-none'
                    : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/40'
                }
              `}
            >
              {m.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic font-mono pl-1">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
            코코가 신나게 힌트 지도를 펼치고 있어... 🐢💭
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Dialogue Input Footer */}
      <div className="p-3.5 bg-slate-800 border-t border-slate-700 flex items-center gap-2">
        <input
          type="text"
          value={input}
          disabled={isLoading}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          placeholder="나한테 물어볼 단어를 직접 쳐봐! 예) 변수가 뭐야?"
          className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all disabled:opacity-50"
        />
        <button
          onClick={() => handleSend(input)}
          disabled={isLoading || !input.trim()}
          className="p-2 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-700 text-slate-950 rounded-xl transition duration-150 active:scale-90"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
