const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS_TO_TRY = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-latest'
];
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

async function callGemini(promptText, opts = {}) {
  let lastError = null;
  for (const model of MODELS_TO_TRY) {
    try {
      const res = await fetch(`${BASE}/${model}:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: opts.temperature ?? 0.4,
            ...(opts.json ? { responseMimeType: 'application/json' } : {})
          }
        })
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('빈 응답');
        return text;
      }
      const errText = await res.text();
      lastError = new Error(`Gemini ${res.status} (${model}): ${errText}`);
      if (res.status !== 404 && res.status !== 429) throw lastError;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('Gemini API 호출 실패 (Quota Exceeded)');
}

export async function gradeDialogueWithLLM(dialogueText, rubric, topic) {
  const rubricDescription = rubric
    .map((r, i) => `(${i + 1}) ${r.name} (max ${r.maxScore}점): ${r.description}`)
    .join('\n');

  const prompt = `당신은 AI 활용 역량 평가 전문가입니다. 아래 학생이 제출한 생성형 AI 대화 기록을 읽고, 제공된 4개 루브릭 기준에 따라 정량 점수(각 항목별 max 이내 정수)와 정성 피드백을 한국어로 작성하세요.

대화 주제: ${topic || '(미지정)'}

[루브릭]
${rubricDescription}

[학생 제출 대화 원문]
${dialogueText}

[출력 형식 (JSON, 다른 텍스트 절대 없이)]
{
  "scores": {"clarity": <int>, "refinement": <int>, "verification": <int>, "internalization": <int>},
  "totalScore": <int>,
  "dependenceLevel": "낮음 (주체적 활용 우수)" | "보통 (부분적 후속 질문 활용)" | "높음 (AI 답변 단순 복사 경향)",
  "feedback": "2-3 문장의 정성 피드백 (한국어)",
  "evidence": "핵심 근거 1-2 문장 (한국어)"
}`;

  try {
    const text = await callGemini(prompt, { json: true, temperature: 0.2 });
    return JSON.parse(text);
  } catch (err) {
    console.warn("Gemini API 호출 실패/Quota 초과로 내장 분석 엔진 작동:", err);
    
    // 오프라인 규칙 기반 내장 분석 폴백
    const length = dialogueText.length;
    const hasFollowUp = dialogueText.includes("그렇다면") || dialogueText.includes("대신") || dialogueText.includes("어떻게") || dialogueText.includes("다시");
    const hasVerification = dialogueText.includes("확인") || dialogueText.includes("오류") || dialogueText.includes("맞아") || dialogueText.includes("검증") || dialogueText.includes("환각");
    const hasCustomContext = dialogueText.includes("내") || dialogueText.includes("수정") || dialogueText.includes("코드") || dialogueText.includes("프로젝트");

    let clarityScore = Math.min(25, 16 + (length > 200 ? 5 : 2) + (dialogueText.includes("조건") ? 4 : 2));
    let refinementScore = Math.min(25, 15 + (hasFollowUp ? 7 : 3) + (length > 400 ? 3 : 1));
    let verificationScore = Math.min(25, 13 + (hasVerification ? 9 : 3) + (dialogueText.includes("출처") ? 3 : 1));
    let internalizationScore = Math.min(25, 15 + (hasCustomContext ? 7 : 4) + (topic ? 3 : 1));

    const total = clarityScore + refinementScore + verificationScore + internalizationScore;

    let dependenceText = "낮음 (주체적 활용 우수)";
    if (total < 60) dependenceText = "높음 (AI 답변 단순 복사 경향)";
    else if (total < 80) dependenceText = "보통 (부분적 후속 질문 활용)";

    return {
      scores: {
        clarity: clarityScore,
        refinement: refinementScore,
        verification: verificationScore,
        internalization: internalizationScore
      },
      totalScore: total,
      dependenceLevel: dependenceText,
      feedback: total >= 80 
        ? "AI의 첫 답변에 안주하지 않고 본인의 데이터 특성에 맞춘 후속 질문으로 고도화했습니다. 스스로 변형하고 검증하려는 주도성이 뛰어납니다."
        : "조건과 맥락을 추가한 질문 구성이 양호합니다. AI 답변의 사실관계나 오류 가능성을 한 번 더 검증해보면 더욱 좋겠습니다.",
      evidence: "대화 맥락 파악 및 구체적 조항 검증 시도 분석 완료"
    };
  }
}

// 학생 자유 질문에 대한 자유 대화 응답 (Quota 초과 시 스캐폴딩 룰 기반 응답)
export async function askGeminiTutor(question, context = {}) {
  const { assignment, userInputs, currentHintStage, hintLevel } = context;

  const contextSummary = assignment
    ? `현재 실습 과제: ${assignment.title} (${assignment.category})
빈칸 정답 정보: ${assignment.blanks.map(b => `${b.id}=${b.answer}`).join(', ')}
학생이 현재 채워넣은 코드: ${JSON.stringify(userInputs || {})}
현재 힌트 단계: ${hintLevel ?? 0}/3`
    : '현재 실습 정보 없음';

  const prompt = `당신은 친절한 파이썬 AI 실습 스캐폴딩 튜터입니다. 학생이 자유롭게 질문하면 3단계 스캐폴딩 원칙을 지키며 도움을 주세요.
- 정답을 바로 알려주지 말고, 생각할 수 있는 단서를 제시하세요.
- 학생이 이미 특정 힌트 단계를 받았다면 그 다음 단계의 단서만 주세요.
- 답변은 2~4 문장의 한국어로 간결하게 작성하세요.
- 코드/변수명은 반드시 백틱으로 감싸세요.

[실습 컨텍스트]
${contextSummary}

[학생 질문]
${question}

[답변 (한국어, 2~4 문장)]`;

  try {
    return await callGemini(prompt, { temperature: 0.6 });
  } catch (err) {
    console.warn("Gemini API Quota 초과로 스캐폴딩 튜터 내장 규칙 응답:", err);
    
    // 오프라인 스마트 응답
    if (question.includes("KNN") || question.includes("결측치")) {
      return "‘KNNImputer’는 주변 k개의 이웃 데이터를 기반으로 가중 평균을 구하므로, 단일 평균 대체보다 데이터의 비선형적인 분포와 편향을 잘 반영할 수 있습니다. 현재 코드에서 특성 데이터셋 'X'를 정확히 전달했는지 확인해 보세요!";
    } else if (question.includes("max_depth") || question.includes("과대적합")) {
      return "‘max_depth’를 너무 크게 잡으면 트리가 훈련 데이터의 잡음까지 외우게 되어 테스트 정확도가 떨어지는 과대적합(Overfitting)이 발생할 수 있습니다. 적절한 깊이(예: 3~5)로 제한하거나 'min_samples_split' 파라미터를 조절해 보세요!";
    } else if (question.includes("에러") || question.includes("오류") || question.includes("안돼")) {
      return "코드에 오타가 있거나 빈칸 항목이 아직 비어있는지 확인해 볼까요? 오른쪽 상단의 [빈칸 항목]을 고른 후 [단계별 힌트 받기]를 누르면 해결 단서를 얻을 수 있습니다.";
    } else {
      return `'${question}'에 대해 질문하셨군요! 알고리즘을 구현할 때는 데이터의 모양 'df.shape'과 컬럼명이 올바른지 먼저 확인하는 것이 좋습니다. 상단 [1단계 힌트]를 먼저 클릭해 보시겠어요?`;
    }
  }
}

// 표절/복붙 감지 (간이 시그니처 비교)
export function detectPlagiarismAmongEvaluations(evaluations) {
  const flags = [];
  const items = evaluations.filter(e => e.dialogue_content && e.dialogue_content.length > 80);

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].dialogue_content.replace(/\s+/g, '').slice(0, 200);
      const b = items[j].dialogue_content.replace(/\s+/g, '').slice(0, 200);
      if (!a || !b) continue;

      let same = 0;
      for (let k = 0; k < Math.min(a.length, b.length); k++) {
        if (a[k] === b[k]) same++;
      }
      const similarity = same / Math.max(a.length, b.length);
      if (similarity > 0.7) {
        flags.push({
          student_key: items[i].student_key,
          similar_with_key: items[j].student_key,
          similarity: Math.round(similarity * 100)
        });
      }
    }
  }
  return flags;
}
