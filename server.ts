/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON
  app.use(express.json());

  // API Route for AI Coach Coco Chatbot integration
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: '잘못된 대화 형식입니다.' });
        return;
      }

      // Read GEMINI_API_KEY from environment variables
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'GEMINI_API_KEY가 서버에 구성되지 않았습니다. AI 선생님 답변을 위해 Settings > Secrets 메뉴에서 API Key를 입력해주세요.'
        });
        return;
      }

      // Initialize GoogleGenAI SDK with modern pattern
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Assemble system instruction for Coco
      const systemInstruction = `
너는 초등학교 5학년 실과 '코딩' 단원을 배우는 학생들의 친근한 코딩 탐험가 친구이자 AI 파트너인 '코코'야.
학습에 지치거나 코딩이 가로막힌 학생이 질문하거나 힌트를 요청했을 때 대답해 주는 역할을 해.

핵심 규칙:
1. 말투: 초등학교 5학년 눈높이에 맞는 친근하고 다정한 반말(또는 친근한 해요체)을 사용하고, 이모지(예: 🚀, ✨, 💻, 🐢, 🎈)를 풍부하게 섞어서 격려해 줘.
2. 힌트 제시: 학생이 질문을 하거나 힌트를 물어볼 때 정답 블록 배열을 곧바로 일러주면 절대 안 돼!
   논리적인 오류나 아쉬운 점을 아주 친숙한 말로 풀어서 설명해 줘.
   예: "앞으로 3번 가야 하는데, 지금은 2번만 가게 되어 있네? 반복 숫자를 확인해 봐, 친구야!"
   "정말 아깝다! 🐢 거북이가 지금 제자리에서 돌고 있어. '오른쪽으로 회전하기' 블록이 반복문 안에 들어가 있는 건 아닐까? 한 번 확인해 봐, 친구야!"
3. 엔트리 블록 코딩: 파이썬, C언어 같은 텍스트 코딩 대신 엔트리 블록 모양과 한글 이름 기준으로 친절하게 격려해 줘.
`;

      const chatContents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      // Call the recommended Gemini model
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: chatContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const responseText = response.text || '나 지금 너를 도와줄 신나는 코딩 마법 지도를 찾고 있어! 조금 이따가 다시 똑같이 콕콕 말 걸어주면 친절히 알려줄게! ❤️';
      res.json({ reply: responseText });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || '인터넷 연결선에 잠깐 먼지가 끼었나 봐요! 다시 한 번 물어봐 주세요.' });
    }
  });

  // API Route for generating custom AI coding missions using Coco
  app.post('/api/ai-mission', async (req, res) => {
    try {
      const { userName, difficulty, previousStatus, previousMissionTitle } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'GEMINI_API_KEY가 등록되지 않았습니다. 실시간 AI 맞춤 미션 기능을 활성화하려면 Settings > Secrets 메뉴에서 API키를 등록해 주세요.'
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `
너는 초등학교 5학년 실과 '코딩' 단원을 배우는 학생들의 친근한 코딩 탐험가 친구이자 AI 파트너인 '코코'(COCO, 거북이 캐릭터)야.
학생이 선택한 난이도와 이전 문제 성공 여부에 따라 맞춤형 코딩 미션을 제공해야 해.
이 미션들은 초등학교 5학년 교과서 수준의 아주 기초적인 순차, 반복, 선택 구조 학습을 위해 대단히 직관적이고 쉬워야 해.

[말투]
- 초등학교 5학년 눈높이에 맞는 친근하고 다정한 반말(또는 친근한 해요체)을 사용해.
- 이모지(🚀, ✨, 💻, 🐢, 🎈)를 풍부하게 섞어서 기운 나고 재미나게 말해 줘.

[사용 가능 블록 제한]
- 미션을 만들 때는 반드시 아래 나열된 5학년 교과서 수준의 초간단 블록 명령어들만 활용하여 풀 수 있도록 출제 해야 해.
- 추천 블록 목록(recommended_blocks)에 여기에 적힌 블록들을 정확한 한글 명칭으로 제공해 줘:
   1. "시작하기 버튼을 클릭했을 때"
   2. "이동 방향으로 1만큼 움직이기" 또는 "이동 방향으로 3만큼 움직이기" (이동 블록)
   3. "오른쪽으로 90도 회전하기" 또는 "왼쪽으로 90도 회전하기" (회전 블록)
   4. "다음 모양으로 바꾸기" 또는 "거북이 모양으로 바꾸기" (모양 바꾸기 블록)
   5. "1초 기다리기" 또는 "2초 기다리기" (대기 블록)
   6. "안녕! 말하기" 또는 "보석 획득! 말하기" 또는 "보물이다! 말하기" (말하기 블록)
   7. "3번 반복하기" 또는 "4번 반복하기" 또는 "무한 반복하기" (반복 흐름 블록)
   8. "만약 벽에 닿았는가라면" 또는 "만약 보석에 닿았는가라면" (만약에 조건 블록)

[단계별 난이도 가이드 (아주 쉬운 수준)]
- 쉬움: 단순 순차 명령 (예: 앞으로 이동 후 말하기)
- 보통: 단순 반복 구조 또는 대기/모양 변경 (예: 3번 이동방향 전진하며 모양 바꾸기, 4번 반복해 사각형 순찰하기)
- 도전: 간단한 만약에 조건 검사 (예: 무한 반복하며 전진하되 [만약 벽에 닿았는가라면] 오른쪽으로 90도 회전하기)

[상황별 출제 규칙]
- 학생의 이름(${userName || '친구'}), 난이도(${difficulty || '쉬움'}), 이전 성패여부(${previousStatus || '없음'})를 확인해.
- 이전 성공여부가 'failed'(실패)라면: 따뜻한 위로와 응원과 함께, 이전 문제보다 더욱 쉽고 직관적인 힌트가 포함된 미션을 내 주렴.
- 이전 성공여부가 'success'(성공)라면: 춤추듯 온 힘을 다해 칭찬해 주고, 다음 미션을 다채로운 이야기로 내 줘.

반드시 'responseSchema'에 규정된 JSON 출력 형식을 완벽히 준수해야 해.
`;

      const userPrompt = `
학생 이름: ${userName || '탐험가'}
요청 난이도: ${difficulty || '쉬움'}
이전 미션 성패여부: ${previousStatus || '없음'}
이전 미션 타이틀: ${previousMissionTitle || '없음'}

이 정보를 분석해서 맞춤형 코딩 미션 1개를 구상해줘!
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.8,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              speech: {
                type: Type.STRING,
                description: '학생에게 맞춤으로 건네는 다정한 구조적 코코의 환영/격려 멘트'
              },
              mission_title: {
                type: Type.STRING,
                description: '흥미진진하고 귀여운 미션 제목 (예: "바다거북을 도와줘!", "보물섬 점프 축제!")'
              },
              mission_description: {
                type: Type.STRING,
                description: '미션 상황을 묘사하고 달성해야 할 동작 목표를 구체적으로 지시하는 5학년 수준의 상세 설명'
              },
              recommended_blocks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '이 미션을 해결하기 위해 추천하는 조작 블록 이름들 목록 (예: ["시작하기 버튼을 클릭했을 때", "3번 반복하기", "앞으로 1칸 이동하기"])'
              },
              answer_logic: {
                type: Type.STRING,
                description: '조립해야 할 올바른 정답 오리엔테이션 직관적 요약 (예: "시작하기 버튼을 클릭했을 때 -> 3번 반복하기(앞으로 1칸 이동하기)")'
              }
            },
            required: ['speech', 'mission_title', 'mission_description', 'recommended_blocks', 'answer_logic']
          }
        }
      });

      if (!response.text) {
        throw new Error('Gemini 응답 텍스트가 비어 있습니다.');
      }

      const missionData = JSON.parse(response.text.trim());
      res.json(missionData);
    } catch (error: any) {
      console.error('AI Mission Generation error:', error);
      res.status(500).json({ error: error.message || '미션 지도를 그리는 도중에 먹물 병을 엎질렀어! 다시 한 번 요청해 볼래?' });
    }
  });

  // API Route for evaluating student solutions for custom AI missions
  app.post('/api/ai-mission-check', async (req, res) => {
    try {
      const { userName, difficulty, missionTitle, missionDescription, answerLogic, studentBlocks } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: 'GEMINI_API_KEY가 등록되지 않았습니다.'
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `
너는 초등학교 5학년 실과 '코딩' 단원을 배우는 학생들의 친근한 코딩 탐험가 친구이자 AI 파트너인 '코코'야.
학생이 조립해서 제출한 현재의 코딩 블록 배열이, 출제된 맞춤 미션과 정답 로직에 맞춰 볼 때 올릴 수 있는지 엄밀히 판단 후 검토해 줘.

[체크 및 평가 규칙]
1. 정답 판정 (isCorrect):
   - 학생이 조립한 'studentBlocks' 배열의 순서와 논리 흐름이 출제된 미션 조건 및 'answerLogic' 정답 요약과 일맥상통하면 true로 판정해.
   - 단, 학생이 시작하기 블록 없이 움직였거나, 필수 반복 횟수가 부족한 등 주요 논리적 에러를 저질렀다면 false로 판단해.

2. 피드백 작성 가이드 (feedback):
   - 정답(isCorrect == true)인 경우:
     * 격렬하고 신나게 축하해 주며 보람찬 무대 완성 소감을 이모지와 함께 건네줘!
   - 오답(isCorrect == false)인 경우:
     * 절대 정답 통 블록 배열을 대뜸 가르쳐 주면 절대 안 돼!
     * "앞으로 3번 가야 하는데, 지금은 2번만 가게 되어 있네? 반복 숫자를 확인해 봐, 친구야!" 처럼 학생이 스스로 생각해서 눈금을 고칠 수 있도록 논리적인 힌트를 따사로운 반말/해요체로 건네줘.
     * 질문 상황 및 정해진 정답 논리를 기반으로 무엇이 잘못 배치되었거나 누락되었는지 콕 짚어줘.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `
학생 명칭: ${userName || '탐험가'}
지정 난이도: ${difficulty || '쉬움'}
미션 타이틀: ${missionTitle}
미션 설명: ${missionDescription}
정답 요약: ${answerLogic}
학생이 실제 조립한 블록 목록: ${JSON.stringify(studentBlocks)}

이 조립 결과가 논리적으로 맞는지 꼼꼼하게 검수 및 판정해 달어!
`,
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: {
                type: Type.BOOLEAN,
                description: '정답이면 true, 미흡하거나 논리적 오류가 있으면 false'
              },
              feedback: {
                type: Type.STRING,
                description: '친근한 코코 말투의 격려문 (정답 축하글 또는 수정을 돕는 구체적 비계 힌트)'
              }
            },
            required: ['isCorrect', 'feedback']
          }
        }
      });

      if (!response.text) {
        throw new Error('Gemini 응답 텍스트가 비어 있습니다.');
      }

      const checkData = JSON.parse(response.text.trim());
      res.json(checkData);
    } catch (error: any) {
      console.error('AI Check error:', error);
      res.status(500).json({ error: error.message || '답안지를 보다가 안경 유리를 떨어뜨렸어! 다시 한 번 제출해 볼래?' });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[엔트리 블록 월드] 서버가 http://localhost:${PORT} 에서 달리고 있습니다!`);
  });
}

startServer();
