export const DEFAULT_RUBRIC = [
  {
    id: "rubric-1",
    name: "질문의 명확성·구체성",
    maxScore: 25,
    description: "맥락·조건·대상을 갖춘 구체적인 질문을 했는가. 모호한 질문을 반복하지 않았는가."
  },
  {
    id: "rubric-2",
    name: "반복적 개선",
    maxScore: 25,
    description: "첫 답에 만족하지 않고 후속 질문으로 조건을 더해 답을 개선·구체화했는가."
  },
  {
    id: "rubric-3",
    name: "비판적 검증",
    maxScore: 25,
    description: "출처·사실관계·오류 가능성을 점검하고 의심하며 교차 확인하려 했는가."
  },
  {
    id: "rubric-4",
    name: "주체적 활용·내재화",
    maxScore: 25,
    description: "답을 그대로 복사하지 않고 자신의 맥락에 맞게 재구성하고 부족한 부분을 직접 채웠는가."
  }
];

export const INITIAL_PROOF_STUDENTS = [
  {
    studentKey: "STU-2026-MINJUN",
    name: "김민준",
    createdAt: "2026-08-01",
    history: [
      {
        id: "eval-1",
        date: "2026-08-01",
        topic: "파이썬 데이터 전처리 결측치 처리 방법 탐구",
        scores: {
          clarity: 22,
          refinement: 20,
          verification: 21,
          internalization: 23
        },
        totalScore: 86,
        selfScores: [5, 4, 4, 5, 4],
        dependenceLevel: "낮음 (주체적 활용 우수)",
        dialogueContent: `[학생] 파이썬 pandas에서 housing 데이터셋의 결측치를 단순히 mean()으로 채우는 것과 KNNImputer를 사용하는 것의 장단점을 비교해줘. 내 데이터는 소득 수치가 편향되어 있어.
[AI] 소득 수치가 편향된 경우 평균값(mean) 대체는 왜곡을 일으킬 수 있습니다...
[학생] 그렇다면 KNNImputer를 적용할 때 k값을 몇으로 설정하는 것이 가장 일반적이야? k=5일 때와 k=10일 때 성능 차이를 직접 확인할 수 있는 파이썬 코드를 짜줘. 내가 내 데이터 변수명에 맞춰 수정해볼게.
[AI] 아래 코드를 참고하세요...`,
        feedback: "AI의 첫 답변에 만족하지 않고 소득 편향 데이터 특성에 맞춘 후속 질문으로 고도화했습니다. 변수명을 직접 바꾸려는 의도가 높게 평가됩니다.",
        teacherFeedback: "민준 학생, KNNImputer k값 검증 시 Cross Validation도 함께 적용해보면 더욱 깊이 있는 분석이 될 것입니다! 잘했습니다."
      },
      {
        id: "eval-2",
        date: "2026-08-04",
        topic: "Decision Tree hyperparameter tuning 시각화",
        scores: {
          clarity: 24,
          refinement: 23,
          verification: 22,
          internalization: 24
        },
        totalScore: 93,
        selfScores: [5, 5, 4, 5, 5],
        dependenceLevel: "매우 낮음 (높은 주도성)",
        dialogueContent: `[학생] scikit-learn DecisionTreeClassifier의 max_depth 설정에 따른 과대적합(Overfitting)을 예방하는 방법을 알려줘.
[AI] max_depth, min_samples_split 등의 파라미터를 조절하여 과대적합을 막을 수 있습니다...
[학생] 너가 제시한 파라미터 중에 min_samples_leaf=5 로 설정했을 때와 max_depth=3 일 때의 차이가 잘 이해가 안 가. 시각화 예시를 들어서 비교해줄 수 있어?
[AI] 시각화 코드는 다음과 같습니다...
[학생] 답변 고마워. 여기서 가정한 데이터셋 대신 내가 수집한 틱톡 바이럴 데이터셋 컬럼명 'danceability', 'tempo'로 바꿀 때는 이 코드를 어떻게 고쳐야 해? 직접 고쳐볼 테니 검증만 해줘.`,
        feedback: "개념 이해가 부족한 부분에 대해 추가 시각화 자료를 요청하고, 본인의 실생활 프로젝트 컬럼명에 맞추어 직접 수정 후 검증을 요구하는 주체적 활용 능력이 매우 뛰어납니다.",
        teacherFeedback: "스스로 컬럼명을 교체하고 AI에게 검증을 요청한 접근법이 훌륭합니다. 과대적합 완화 효과를 정확히 파악했네요!"
      }
    ]
  },
  {
    studentKey: "STU-2026-SEOYEON",
    name: "이서연",
    createdAt: "2026-08-02",
    history: [
      {
        id: "eval-3",
        date: "2026-08-03",
        topic: "머신러닝 혼동행렬 코드 전체 작성 요청",
        scores: {
          clarity: 12,
          refinement: 10,
          verification: 11,
          internalization: 12
        },
        totalScore: 45,
        selfScores: [2, 2, 1, 2, 2],
        dependenceLevel: "높음 (AI 코드 단순 복사 의존)",
        dialogueContent: `[학생] 머신러닝 혼동행렬 코드 다 짜줘.
[AI] 파이썬 scikit-learn을 이용한 혼동행렬 예제 전체 코드입니다...
[학생] 이거 그대로 복사해서 제출하면 돼?
[AI] 네, 데이터셋 경로만 본인 파일로 변경하시면 됩니다.`,
        feedback: "질문이 단답형으로 모호하며, AI가 생성한 전체 코드를 원리와 구조 이해 없이 그대로 복사하려는 의존적 사용 경향이 관찰됩니다.",
        teacherFeedback: "서연 학생, AI가 짜준 코드를 그대로 제출하기보다 '이 코드가 각 라인별로 어떤 역할을 하는지' AI에게 하나씩 되물어보세요!"
      }
    ]
  },
  {
    studentKey: "STU-2026-DOHYUN",
    name: "박도현",
    createdAt: "2026-08-02",
    history: [
      {
        id: "eval-4",
        date: "2026-08-02",
        topic: "K-Means 군집화 비지도학습 결과 해석 및 지표 검증",
        scores: {
          clarity: 25,
          refinement: 24,
          verification: 25,
          internalization: 24
        },
        totalScore: 98,
        selfScores: [5, 5, 5, 5, 5],
        dependenceLevel: "매우 낮음 (완벽한 주체적 검증)",
        dialogueContent: `[학생] 스포티파이 데이터로 K-Means 군집화를 할 때 엘보우 포인트(Elbow Method)에서 K=3과 K=5의 차이를 분석하는 실습을 하고 있어. 네가 생각하는 적정 K값은 얼마야?
[AI] 실루엣 스코어와 inertia 수치를 고려하면 K=3이 가장 적절해 보입니다.
[학생] 너의 답변에서 실루엣 스코어가 0.62라고 했는데, 이 수치는 어떤 공식으로 도출된 거야? 수치가 환각(Hallucination)인지 확인하려고 해.
[AI] 아, 죄송합니다. 정확한 수치는 데이터셋 계산 결과에 따라 달라지며 0.62는 가상의 예시였습니다...`,
        feedback: "AI 답변의 수치가 환각(Hallucination)일 수 있음을 의심하고 비판적으로 검증하여 정정을 이끌어낸 최고 수준의 AI 활용 역량입니다.",
        teacherFeedback: "AI의 환각 수치를 직접 포착해 정정시킨 점이 대단합니다! 비판적 사고 능력이 돋보입니다."
      }
    ]
  }
];
