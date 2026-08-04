export const INITIAL_ASSIGNMENTS = [
  {
    id: "assignment-kpop",
    title: "1. K-POP 음원 틱톡 숏폼 바이럴 흥행 성공 여부 예측 (분류 & 혼동행렬)",
    type: "classification",
    category: "머신러닝 / 이진 분류 & 혼동행렬",
    description: "댄스성(danceability), 음량(energy), 템포(tempo) 지표로 틱톡 챌린지 바이럴 히트(1: 성공 / 0: 보통)를 예측하는 Decision Tree 분류 모델을 작성하세요.",
    dataNotice: "kpop_tiktok_hits.csv (200 곡 데이터 준비 완료)",
    skeletonCode: `# [PyScaffold AI] K-POP 음원 바이럴 성공 예측 & 혼동행렬 실습
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, confusion_matrix

# 1단계: 틱톡 K-POP 음원 데이터셋 불러오기
df = pd.read_csv('kpop_tiktok_hits.csv')
print("음원 데이터 예시:\n", df.head(3))

# 2단계: 특성(X)과 정답 바이럴 여부(y) 분리
# 빈칸 1: 정답 레이블 'is_viral'을 제외한 특성(X)을 분리하세요.
X = df.drop(columns=['[빈칸1]'])
y = df['is_viral']

# 3단계: 학습용과 테스트용 데이터 분할 (8:2)
# 빈칸 2: train_test_split 함수로 데이터를 나눕니다.
X_train, X_test, y_train, y_test = [빈칸2](X, y, test_size=0.2, random_state=42)

# 4단계: 의사결정나무 모델 생성 및 학습
# 빈칸 3: DecisionTreeClassifier 인스턴스를 생성하세요.
model = [빈칸3](max_depth=4)
model.fit(X_train, y_train)

# 5단계: 예측 및 혼동행렬(Confusion Matrix) 평가
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
cm = confusion_matrix(y_test, y_pred)

print(f"바이럴 예측 정확도: {acc * 100:.1f}%")
print("혼동행렬 (Confusion Matrix):\n", cm)
`,
    blanks: [
      {
        id: "빈칸1",
        label: "타겟 바이럴 레이블 컬럼명",
        answer: "is_viral",
        hints: [
          "1단계 (개념): 예측하려는 정답 컬럼 'is_viral'을 drop()하여 X 데이터셋을 만듭니다.",
          "2단계 (구조): df.drop(columns=['is_viral']) 형태로 작성합니다.",
          "3단계 (의세코드): 'is_viral'"
        ]
      },
      {
        id: "빈칸2",
        label: "데이터 분할 함수",
        answer: "train_test_split",
        hints: [
          "1단계 (개념): scikit-learn에서 학습/검증 데이터를 나누는 표준 함수는 train_test_split 입니다.",
          "2단계 (구조): train_test_split(X, y, test_size=0.2, random_state=42) 형태로 사용합니다.",
          "3단계 (의세코드): train_test_split"
        ]
      },
      {
        id: "빈칸3",
        label: "분류 모델 생성자",
        answer: "DecisionTreeClassifier",
        hints: [
          "1단계 (개념): 상단에서 import한 의사결정나무 분류기 DecisionTreeClassifier를 사용합니다.",
          "2단계 (구조): DecisionTreeClassifier(max_depth=4) 와 같이 인스턴스를 만듭니다.",
          "3단계 (의세코드): DecisionTreeClassifier"
        ]
      }
    ]
  },
  {
    id: "assignment-cafe",
    title: "2. 시험기간 대학교 앞 카페 아메리카노 하루 판매량 예측 (회귀)",
    type: "regression",
    category: "머신러닝 / 연속값 회귀 (Regression)",
    description: "기온, 시험 D-Day, 도서관 잔석 비율 데이터를 활용해 오늘 카페에서 아메리카노가 몇 잔 팔릴지 연속 수치(잔 수)로 예측하는 선형 회귀(Linear Regression) 모델을 작성하세요.",
    dataNotice: "cafe_americano_sales.csv (365일 판매 기록)",
    skeletonCode: `# [PyScaffold AI] 대학교 앞 카페 아메리카노 일일 매출 회귀 예측
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score

# 1단계: 카페 일일 데이터셋 불러오기
df = pd.read_csv('cafe_americano_sales.csv')

# 2단계: 특성(X)과 타겟 판매량(y) 지정
X = df.drop(columns=['sales_count'])
y = df['sales_count']

# 3단계: 학습/테스트 데이터 분할
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 4단계: 선형 회귀(Linear Regression) 모델 생성 및 학습
# 빈칸 1: LinearRegression 객체를 생성하세요.
model = [빈칸1]()

# 빈칸 2: fit 메서드로 모델을 데이터에 학습시키세요.
model.[빈칸2](X_train, y_train)

# 5단계: 예측 및 회귀 평가 지표(MSE, R2 Score) 계산
y_pred = model.predict(X_test)
mse = mean_squared_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

print(f"평균 제곱 오차(MSE): {mse:.2f}")
print(f"결정계수 R² Score: {r2 * 100:.1f}%")
`,
    blanks: [
      {
        id: "빈칸1",
        label: "선형 회귀 모델 선언",
        answer: "LinearRegression",
        hints: [
          "1단계 (개념): 연속적인 값을 예측하기 위해 LinearRegression() 모델을 사용합니다.",
          "2단계 (구조): sklearn.linear_model에서 가져온 LinearRegression() 인스턴스를 만듭니다.",
          "3단계 (의세코드): LinearRegression"
        ]
      },
      {
        id: "빈칸2",
        label: "모델 학습 함수",
        answer: "fit",
        hints: [
          "1단계 (개념): 머신러닝 모델에 데이터 학습을 수행하는 표준 메소드는 fit입니다.",
          "2단계 (구조): model.fit(X_train, y_train) 주석을 참고해 fit을 채웁니다.",
          "3단계 (의세코드): fit"
        ]
      }
    ]
  },
  {
    id: "assignment-spotify",
    title: "3. 스포티파이 리스너 음악 취향 자동 군집화 (비지도학습 K-Means)",
    type: "clustering",
    category: "머신러닝 / 비지도학습 (K-Means Clustering)",
    description: "정답(레이블)이 없는 유저 선호 음악 데이터(BPM, 어쿠스틱 점수, 비트 강도)를 인공지능이 스스로 3개의 감성 그룹으로 자동 군집화하는 K-Means 비지도학습을 실습하세요.",
    dataNotice: "spotify_listener_features.csv (500 명의 청취 특성)",
    skeletonCode: `# [PyScaffold AI] 스포티파이 리스너 취향 비지도학습 K-Means 군집화
import pandas as pd
from sklearn.cluster import KMeans

# 1단계: 청취자 특성 데이터 불러오기 (정답 레이블 없음)
df = pd.read_csv('spotify_listener_features.csv')
print("유저 특성 표:\n", df.head(3))

# 2단계: K-Means 군집 모델 생성 (그룹 수 n_clusters=3)
# 빈칸 1: 비지도학습 대표 모델 KMeans 인스턴스를 만드세요.
kmeans = [빈칸1](n_clusters=3, random_state=42)

# 3단계: 데이터 군집화 수행 및 유저별 그룹 할당
# 빈칸 2: 비지도학습 예측 및 할당을 위한 fit_predict 메서드를 사용하세요.
df['cluster_id'] = kmeans.[빈칸2](df)

print("군집화 성공! 그룹별 청취자 수:\n", df['cluster_id'].value_counts())
print("각 그룹의 중심점(Cluster Centers):\n", kmeans.cluster_centers_)
`,
    blanks: [
      {
        id: "빈칸1",
        label: "비지도학습 K-Means 클래스",
        answer: "KMeans",
        hints: [
          "1단계 (개념): 비지도학습 군집화를 위해 KMeans(n_clusters=3) 클래스를 호출합니다.",
          "2단계 (구조): sklearn.cluster에서 import한 KMeans 클래스를 작성합니다.",
          "3단계 (의세코드): KMeans"
        ]
      },
      {
        id: "빈칸2",
        label: "군집 학습 및 할당 메서드",
        answer: "fit_predict",
        hints: [
          "1단계 (개념): 비지도학습에서 데이터를 군집 학습하고 그룹 ID를 즉시 반환하는 함수는 fit_predict 입니다.",
          "2단계 (구조): kmeans.fit_predict(df) 형태로 사용합니다.",
          "3단계 (의세코드): fit_predict"
        ]
      }
    ]
  },
  {
    id: "assignment-netflix",
    title: "4. 넷플릭스 신작 오리지널 영화 1000만 관객 흥행 예측 (분류 & 특징 중요도)",
    type: "classification",
    category: "머신러닝 / 분류 & 랜덤 포레스트",
    description: "제작비, 주연배우 인지도, 감독 전작 스코어, 런타임 지표로 신작 넷플릭스 오리지널 영화가 흥행에 성공할지 예측하는 Random Forest 모델을 구현하세요.",
    dataNotice: "netflix_movies.csv (1,200 편 영화 기록)",
    skeletonCode: `# [PyScaffold AI] 넷플릭스 신작 영화 흥행 성공 예측
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

df = pd.read_csv('netflix_movies.csv')
X = df.drop(columns=['is_blockbuster'])
y = df['is_blockbuster']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 빈칸 1: 앙상블 랜덤 포레스트 분류기 생성
model = [빈칸1](n_estimators=100, random_state=42)

# 빈칸 2: 학습 수행
model.[빈칸2](X_train, y_train)

y_pred = model.predict(X_test)
print(f"넷플릭스 흥행 예측 정확도: {accuracy_score(y_test, y_pred) * 100:.1f}%")
`,
    blanks: [
      {
        id: "빈칸1",
        label: "랜덤 포레스트 분류기",
        answer: "RandomForestClassifier",
        hints: [
          "1단계 (개념): 여러 의사결정나무를 묶은 RandomForestClassifier를 사용합니다.",
          "2단계 (구조): RandomForestClassifier(n_estimators=100)",
          "3단계 (의세코드): RandomForestClassifier"
        ]
      },
      {
        id: "빈칸2",
        label: "모델 학습 함수",
        answer: "fit",
        hints: [
          "1단계 (개념): 모델 학습 fit 메서드를 호출하세요.",
          "2단계 (구조): model.fit(X_train, y_train)",
          "3단계 (의세코드): fit"
        ]
      }
    ]
  }
];

export const INITIAL_STUDENTS = [
  {
    id: "stu-1",
    name: "김민준",
    avatar: "👨‍💻",
    status: "active",
    progress: 80,
    currentBlank: "빈칸3",
    hintLevelUsed: 2,
    codeSnippet: `X = df.drop(columns=['is_viral'])\nX_train, X_test, y_train, y_test = train_test_split(X, y...)\nmodel = DecisionTreeClassifier`,
    submitted: false,
    externalAccess: false,
    lastActivity: "1분 전",
    errorCount: 1,
    score: 88
  },
  {
    id: "stu-2",
    name: "이서연",
    avatar: "👩‍💻",
    status: "warning_ai",
    progress: 40,
    currentBlank: "빈칸1",
    hintLevelUsed: 3,
    codeSnippet: `X = df.drop(columns=['target'])\n# 외부 사이트(ChatGPT) 복사 시도 감지됨`,
    submitted: false,
    externalAccess: true,
    externalSite: "chatgpt.com (생성형 AI 접속 감지됨)",
    lastActivity: "방금 전",
    errorCount: 4,
    score: 62
  },
  {
    id: "stu-3",
    name: "박도현",
    avatar: "🧑‍💻",
    status: "active",
    progress: 100,
    currentBlank: "완료",
    hintLevelUsed: 1,
    codeSnippet: `# 전체 K-POP 바이럴 예측 모델 작성 완료 및 혼동행렬 출력 성공\naccuracy = 95.0%`,
    submitted: true,
    externalAccess: false,
    lastActivity: "3분 전",
    errorCount: 0,
    score: 100
  },
  {
    id: "stu-4",
    name: "최지우",
    avatar: "👩‍🎓",
    status: "active",
    progress: 60,
    currentBlank: "빈칸2",
    hintLevelUsed: 1,
    codeSnippet: `X = df.drop(columns=['is_viral'])\nX_train, X_test = train_test_split...`,
    submitted: false,
    externalAccess: false,
    lastActivity: "2분 전",
    errorCount: 2,
    score: 78
  },
  {
    id: "stu-5",
    name: "정우진",
    avatar: "👨‍🎓",
    status: "idle",
    progress: 20,
    currentBlank: "빈칸1",
    hintLevelUsed: 0,
    codeSnippet: `# 대기 중`,
    submitted: false,
    externalAccess: false,
    lastActivity: "7분 전",
    errorCount: 0,
    score: 55
  },
  {
    id: "stu-6",
    name: "한예은",
    avatar: "👩‍💻",
    status: "warning_external",
    progress: 40,
    currentBlank: "빈칸1",
    hintLevelUsed: 2,
    codeSnippet: `X = df.drop()`,
    submitted: false,
    externalAccess: true,
    externalSite: "stackoverrun.com (외부 검색 접속)",
    lastActivity: "방금 전",
    errorCount: 3,
    score: 68
  },
  {
    id: "stu-7",
    name: "윤건우",
    avatar: "👨‍💻",
    status: "active",
    progress: 80,
    currentBlank: "빈칸3",
    hintLevelUsed: 1,
    codeSnippet: `model = DecisionTreeClassifier()`,
    submitted: false,
    externalAccess: false,
    lastActivity: "1분 전",
    errorCount: 1,
    score: 90
  },
  {
    id: "stu-8",
    name: "강하은",
    avatar: "👩‍🎓",
    status: "active",
    progress: 100,
    currentBlank: "완료",
    hintLevelUsed: 1,
    codeSnippet: `# 카페 매출 예측 선형 회귀 실습 완료 및 R² 지표 계산 완료`,
    submitted: true,
    externalAccess: false,
    lastActivity: "4분 전",
    errorCount: 0,
    score: 96
  }
];

export const MOCK_ANALYTICS = {
  difficultBlanks: [
    { name: "1. K-POP 틱톡 바이럴: train_test_split 파라미터 전달", errRate: 58, avgHintStage: 2.2 },
    { name: "2. 카페 판매량 회귀: LinearRegression 모델 선언 및 fit()", errRate: 42, avgHintStage: 1.7 },
    { name: "3. 스포티파이 군집화: KMeans fit_predict 비지도학습", errRate: 35, avgHintStage: 1.5 },
    { name: "4. 넷플릭스 흥행: RandomForestClassifier 인스턴스", errRate: 20, avgHintStage: 1.1 }
  ],
  hintDistribution: [
    { level: "1단계 (개념 힌트)", count: 22, percentage: 48 },
    { level: "2단계 (구조/파라미터 힌트)", count: 16, percentage: 35 },
    { level: "3단계 (의세코드/정답 힌트)", count: 8, percentage: 17 }
  ],
  competencyScores: [
    { category: "실생활 데이터셋 분석력", score: 85 },
    { category: "분류 / 회귀 모델 이해도", score: 78 },
    { category: "혼동행렬 & 평가 지표 해석", score: 92 },
    { category: "에러 자가 스캐폴딩 แก้", score: 88 },
    { category: "비지도학습 군집화 개념", score: 81 }
  ]
};
