import React, { useState } from 'react';
import { Play, RotateCcw, CheckCircle2, AlertCircle, ShieldAlert, Code2, LineChart, FileSpreadsheet, Terminal, Key, Search } from 'lucide-react';
import ScaffoldingBot from './ScaffoldingBot';

export default function StudentWorkspace({ assignments, selectedAssignmentId, setSelectedAssignmentId, onStudentStateChange }) {
  const currentAssignment = assignments.find(a => a.id === selectedAssignmentId) || assignments[0];

  // 학생 파이썬 실습 고유키 세션
  const [studentKeyInput, setStudentKeyInput] = useState('');
  const [isKeyAuthenticated, setIsKeyAuthenticated] = useState(false);
  const [activeStudentKey, setActiveStudentKey] = useState('');

  const [userInputs, setUserInputs] = useState({
    빈칸1: '',
    빈칸2: '',
    빈칸3: ''
  });

  const [currentHintStage, setCurrentHintStage] = useState({
    빈칸1: 0,
    빈칸2: 0,
    빈칸3: 0
  });

  const [executionResult, setExecutionResult] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [externalAccessSimulated, setExternalAccessSimulated] = useState(false);

  const handleKeySubmit = (e) => {
    e.preventDefault();
    if (!studentKeyInput.trim()) return;
    const key = studentKeyInput.trim().toUpperCase();
    setActiveStudentKey(key);
    setIsKeyAuthenticated(true);
  };

  const handleInputChange = (blankId, val) => {
    const updated = { ...userInputs, [blankId]: val };
    setUserInputs(updated);
    if (onStudentStateChange) {
      onStudentStateChange({ inputs: updated, hintStage: currentHintStage, externalAccess: externalAccessSimulated });
    }
  };

  const handleHintUsed = (blankId, stage) => {
    const updatedStages = { ...currentHintStage, [blankId]: stage };
    setCurrentHintStage(updatedStages);
    if (onStudentStateChange) {
      onStudentStateChange({ inputs: userInputs, hintStage: updatedStages, externalAccess: externalAccessSimulated });
    }
  };

  const toggleExternalAccess = () => {
    const nextVal = !externalAccessSimulated;
    setExternalAccessSimulated(nextVal);
    if (onStudentStateChange) {
      onStudentStateChange({ inputs: userInputs, hintStage: currentHintStage, externalAccess: nextVal });
    }
  };

  const handleRunCode = () => {
    setIsExecuting(true);
    setExecutionResult(null);

    setTimeout(() => {
      setIsExecuting(false);

      const blanks = currentAssignment.blanks;
      let allFilled = true;
      let correctCount = 0;
      let errorMessages = [];

      blanks.forEach(b => {
        const val = (userInputs[b.id] || '').trim();
        if (!val) {
          allFilled = false;
          errorMessages.push(`[${b.id}] (${b.label}) 빈칸이 아직 채워지지 않았습니다.`);
        } else if (val === b.answer || val === `'${b.answer}'` || val === `"${b.answer}"`) {
          correctCount++;
        } else {
          errorMessages.push(`[${b.id}] (${b.label}) 오답 입력: '${val}' (힌트를 참고해 보세요)`);
        }
      });

      if (!allFilled) {
        setExecutionResult({
          status: 'error',
          title: 'SyntaxError & MissingCodeWarning',
          details: errorMessages,
          consoleOutput: `Traceback (most recent call last):\n  File "main.py", line 14, in <module>\n    X = df.drop(columns=[빈칸1])\nNameError: name '빈칸1' is not defined or blank.`
        });
      } else if (correctCount === blanks.length) {
        let metricsOutput = "";
        if (currentAssignment.type === 'classification') {
          metricsOutput = `[PyScaffold System] K-POP 바이럴 분류 모델링 성공!\n데이터셋: 200샘플 분할 완료 (Train 160개 / Test 40개)\n\n바이럴 예측 모델 성능 평가:\nAccuracy Score: 0.9500 (95.0%)\nConfusion Matrix:\n [[18,  2],\n  [ 0, 20]]`;
        } else if (currentAssignment.type === 'regression') {
          metricsOutput = `[PyScaffold System] 카페 일일 매출 회귀 수식 도출 성공!\n회귀 계수(Coefficients): [12.4, -8.2, 5.1]\n\n회귀 예측 모델 성능 평가:\nMean Squared Error (MSE): 14.25 잔\nR² Score: 0.8920 (89.2% 설명력)`;
        } else {
          metricsOutput = `[PyScaffold System] 스포티파이 음악 취향 비지도학습 군집화 성공!\n비지도 KMeans(n_clusters=3) 3개 클러스터 할당 완료\n\n군집별 분포:\n- Group 0 (댄스/팝): 180명\n- Group 1 (발라드/어쿠스틱): 170명\n- Group 2 (힙합/EDM): 150명`;
        }

        setExecutionResult({
          status: 'success',
          type: currentAssignment.type,
          consoleOutput: metricsOutput
        });
      } else {
        setExecutionResult({
          status: 'partial_error',
          title: 'LogicError / LowerAccuracy',
          details: errorMessages,
          consoleOutput: `[PyScaffold System] 코드 실행 중 에러 또는 오답 전달됨.\n` + errorMessages.join('\n')
        });
      }
    }, 800);
  };

  const handleReset = () => {
    setUserInputs({ 빈칸1: '', 빈칸2: '', 빈칸3: '' });
    setExecutionResult(null);
    setIsSubmitted(false);
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-[#ffffff]">
      
      {/* 1. Student Key Input Gate Modal (Unified with Proof design) */}
      {!isKeyAuthenticated && (
        <div className="bg-[#E0F2FE]/40 p-8 rounded-3xl border border-[#BAE6FD] max-w-xl mx-auto text-center space-y-6 shadow-xs my-16">
          <div className="w-14 h-14 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mx-auto shadow-xs">
            <Search className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#0A0A0A] tracking-tight">파이썬 AI 실습 고유키 입력</h2>
            <p className="text-xs text-[#0284C7] font-medium leading-relaxed">
              교사에게 배부받은 고유키(예: STU-2026-MINJUN)를 입력하면 평가 내용과 실습 환경이 연동되어 성장 히스토리가 연속하여 저장됩니다.
            </p>
          </div>

          <form onSubmit={handleKeySubmit} className="space-y-3">
            <input
              type="text"
              value={studentKeyInput}
              onChange={(e) => setStudentKeyInput(e.target.value)}
              placeholder="고유키 입력 (예: STU-2026-MINJUN)"
              className="w-full px-4 py-3 text-sm font-mono font-bold text-center rounded-xl border border-[#BAE6FD] bg-white text-[#0A0A0A] focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            <button
              type="submit"
              className="w-full py-3 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center space-x-2"
            >
              <Key className="w-4 h-4" />
              <span>고유키로 공간 입장하기</span>
            </button>
          </form>

          {/* Quick Sample Key Selection */}
          <div className="pt-4 border-t border-[#BAE6FD] text-xs space-y-2">
            <span className="text-[#0284C7] font-medium text-[11px]">체험용 샘플 키 선택:</span>
            <div className="flex justify-center space-x-2">
              {['STU-2026-MINJUN', 'STU-2026-SEOYEON', 'STU-2026-DOHYUN'].map(k => (
                <button
                  key={k}
                  onClick={() => {
                    setStudentKeyInput(k);
                    setActiveStudentKey(k);
                    setIsKeyAuthenticated(true);
                  }}
                  className="px-2.5 py-1 text-[11px] font-mono font-bold bg-white text-[#0284C7] rounded-lg border border-[#BAE6FD] hover:bg-[#E0F2FE]"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Practice Workspace (Shown when authenticated) */}
      {isKeyAuthenticated && (
        <>
          {/* External Access Alert Banner */}
          <div className="bg-[#FAFAFA] text-[#0A0A0A] px-6 py-2 border-b border-[#E4E4E7] flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center space-x-3 text-xs font-medium min-w-0">
              <span className="font-mono text-[11px] font-bold text-[#0284C7] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full border border-[#BAE6FD]">
                {activeStudentKey}
              </span>
              <ShieldAlert className="w-4 h-4 text-[#0A0A0A] shrink-0 animate-pulse" />
              <span className="truncate text-[#52525B]">
                <strong className="font-bold text-[#0A0A0A]">실시간 외부 접속 감지 작동 중:</strong> 외부 생성형 AI(ChatGPT 등) 접속 시 교사 모니터링 화면에 알림이 전송됩니다.
              </span>
            </div>
            <button
              onClick={toggleExternalAccess}
              className={`px-4 py-1 rounded-full text-xs font-medium transition-all shrink-0 whitespace-nowrap border ${
                externalAccessSimulated
                  ? 'bg-[#27272A] text-white border-[#27272A]'
                  : 'bg-white text-[#0A0A0A] border-[#E4E4E7] hover:border-[#0A0A0A]'
              }`}
            >
              {externalAccessSimulated ? '외부 AI 접속 중' : '외부 AI 접속 시뮬레이션'}
            </button>
          </div>

          {/* Main Grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            
            {/* Left: Code Editor Workspace */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-r border-[#e2e8f0] overflow-y-auto">
              
              {/* Assignment Info Header (Font size scaled appropriately) */}
              <div className="p-4 bg-white border-b border-[#E4E4E7]">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="eyebrow text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded border border-[#BAE6FD] font-bold">{currentAssignment.category}</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA]">/ {currentAssignment.dataNotice}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0A0A0A] tracking-tight leading-snug">
                  {currentAssignment.title}
                </h2>
                <p className="text-xs text-[#52525B] mt-1 leading-relaxed max-w-3xl font-medium">
                  {currentAssignment.description}
                </p>
              </div>

              {/* Editor Action Bar (Slate Gray Buttons) */}
              <div className="px-5 py-2.5 bg-[#27272A] text-white flex items-center justify-between border-b border-[#27272A] shrink-0">
                <div className="flex items-center space-x-2 text-xs">
                  <Code2 className="w-4 h-4 text-white" />
                  <span className="font-mono font-medium">main.py · 파이썬 AI 스켈레톤</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleReset}
                    className="px-3 py-1 text-xs font-medium rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center space-x-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>초기화</span>
                  </button>

                  <button
                    onClick={handleRunCode}
                    disabled={isExecuting}
                    className="px-4 py-1 text-xs font-medium rounded-full bg-white text-[#0A0A0A] hover:bg-[#F4F4F5] flex items-center space-x-1 transition-all"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isExecuting ? '실행 중...' : '파이썬 실행'}</span>
                  </button>

                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitted}
                    className={`px-4 py-1 text-xs font-medium rounded-full flex items-center space-x-1 transition-all ${
                      isSubmitted
                        ? 'bg-white/10 text-[#A1A1AA] cursor-default'
                        : 'border border-white text-white hover:bg-white hover:text-[#0A0A0A]'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isSubmitted ? '제출 완료' : '제출하기'}</span>
                  </button>
                </div>
              </div>

              {/* Code Canvas */}
              <div className="bg-[#0f172a] p-5 font-mono text-xs text-[#ffffff] overflow-x-auto min-h-[340px] leading-relaxed border-b border-white/10">
                <div className="space-y-2">
                  
                  <div className="text-[#60a5fa] mb-2 font-bold"># [PyScaffold AI] {currentAssignment.title}</div>
                  <div className="text-[#cbd5e1]">import pandas as pd</div>
                  {currentAssignment.type === 'classification' && (
                    <>
                      <div className="text-[#cbd5e1]">from sklearn.model_selection import train_test_split</div>
                      <div className="text-[#cbd5e1]">from sklearn.tree import DecisionTreeClassifier</div>
                      <div className="text-[#cbd5e1]">from sklearn.metrics import accuracy_score, confusion_matrix</div>
                    </>
                  )}
                  {currentAssignment.type === 'regression' && (
                    <>
                      <div className="text-[#cbd5e1]">from sklearn.model_selection import train_test_split</div>
                      <div className="text-[#cbd5e1]">from sklearn.linear_model import LinearRegression</div>
                      <div className="text-[#cbd5e1]">from sklearn.metrics import mean_squared_error, r2_score</div>
                    </>
                  )}
                  {currentAssignment.type === 'clustering' && (
                    <>
                      <div className="text-[#cbd5e1]">from sklearn.cluster import KMeans</div>
                    </>
                  )}
                  <br />

                  <div className="text-[#60a5fa]"># 1단계: 실생활 데이터셋 로드</div>
                  <div><span>{"df = pd.read_csv("}</span><span className="text-[#fbbf24]">'dataset.csv'</span><span>)</span></div>
                  <div><span>{"print('데이터셋 모양:', df.shape)"}</span></div>
                  <br />

                  <div className="text-[#60a5fa]"># 2단계: 특성(X) 및 정답(y) / 비지도 모델 세팅</div>
                  <div className="flex items-center flex-wrap gap-1 my-1">
                    <span className="text-white">{"X = df.drop(columns=["}</span>
                    <input
                      type="text"
                      value={userInputs.빈칸1}
                      onChange={(e) => handleInputChange('빈칸1', e.target.value)}
                      placeholder="[빈칸1]"
                      className="bg-white/10 border border-[#3b82f6] rounded-md px-2.5 py-0.5 text-xs text-[#60a5fa] font-bold focus:outline-none focus:ring-1 focus:ring-[#3b82f6] min-w-[140px]"
                    />
                    <span className="text-white">])</span>
                    <span className="text-[10px] text-[#94a3b8] ml-2 font-sans font-medium">← 빈칸1</span>
                  </div>
                  <br />

                  <div className="text-[#60a5fa]"># 3단계: 학습 분할 / 군집 처리</div>
                  <div className="flex items-center flex-wrap gap-1 my-1">
                    <span className="text-white">X_train, X_test, y_train, y_test = </span>
                    <input
                      type="text"
                      value={userInputs.빈칸2}
                      onChange={(e) => handleInputChange('빈칸2', e.target.value)}
                      placeholder="[빈칸2]"
                      className="bg-white/10 border border-[#3b82f6] rounded-md px-2.5 py-0.5 text-xs text-[#60a5fa] font-bold focus:outline-none focus:ring-1 focus:ring-[#3b82f6] min-w-[150px]"
                    />
                    <span className="text-white">(X, y, test_size=0.2)</span>
                    <span className="text-[10px] text-[#94a3b8] ml-2 font-sans font-medium">← 빈칸2</span>
                  </div>
                  <br />

                  <div className="text-[#60a5fa]"># 4단계: 모델 인스턴스 생성 및 fit 학습</div>
                  <div className="flex items-center flex-wrap gap-1 my-1">
                    <span className="text-white">model = </span>
                    <input
                      type="text"
                      value={userInputs.빈칸3}
                      onChange={(e) => handleInputChange('빈칸3', e.target.value)}
                      placeholder="[빈칸3]"
                      className="bg-white/10 border border-[#3b82f6] rounded-md px-2.5 py-0.5 text-xs text-[#60a5fa] font-bold focus:outline-none focus:ring-1 focus:ring-[#3b82f6] min-w-[170px]"
                    />
                    <span className="text-white">()</span>
                    <span className="text-[10px] text-[#94a3b8] ml-2 font-sans font-medium">← 빈칸3</span>
                  </div>
                  <div className="text-white">model.fit(X_train, y_train)</div>

                </div>
              </div>

              {/* Terminal Console */}
              <div className="bg-[#0f172a] p-4 flex-1 text-[#ffffff]">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-[#60a5fa]">
                    <Terminal className="w-4 h-4 text-[#60a5fa]" />
                    <span>파이썬 가상 실행 콘솔 & 성능 시각화</span>
                  </div>
                  {executionResult && (
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                      executionResult.status === 'success' ? 'bg-[#3b82f6]/20 text-[#60a5fa] border border-[#3b82f6]/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {executionResult.status === 'success' ? '실행 성공 (PASS)' : '에러 발생 (FAIL)'}
                    </span>
                  )}
                </div>

                {!executionResult && !isExecuting && (
                  <div className="text-xs text-[#94a3b8] py-6 text-center font-mono">
                    상단의 [파이썬 실행] 버튼을 누르면 AI 모델 학습 결과와 수치가 여기에 나타납니다.
                  </div>
                )}

                {isExecuting && (
                  <div className="py-6 flex items-center justify-center space-x-2 text-xs text-[#60a5fa] font-semibold">
                    <div className="w-4 h-4 border-2 border-[#60a5fa] border-t-transparent rounded-full animate-spin"></div>
                    <span>파이썬 머신러닝 알고리즘 학습 및 검증 진행 중...</span>
                  </div>
                )}

                {executionResult && (
                  <div className="space-y-3 font-mono text-xs">
                    
                    <div className="bg-white/5 p-3.5 rounded-lg border border-white/10 text-white whitespace-pre-wrap leading-relaxed">
                      {executionResult.consoleOutput}
                    </div>

                    {executionResult.status === 'success' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-white/5 p-3.5 rounded-lg border border-[#3b82f6]/30">
                          <div className="text-[11px] font-semibold text-[#60a5fa] flex items-center space-x-1 mb-2">
                            <LineChart className="w-3.5 h-3.5" />
                            <span>AI 모델 성능 평가</span>
                          </div>
                          <div className="text-2xl font-bold text-white">
                            {currentAssignment.type === 'classification' ? '95.0% (정확도)' : currentAssignment.type === 'regression' ? '89.2% (R²)' : '3개 그룹 (군집)'}
                          </div>
                          <p className="text-[10px] text-[#94a3b8] mt-1 font-sans">실생활 데이터 예측 테스트 완료</p>
                        </div>

                        {currentAssignment.type === 'classification' && (
                          <div className="bg-white/5 p-3.5 rounded-lg border border-white/10">
                            <div className="text-[11px] font-semibold text-[#60a5fa] flex items-center space-x-1 mb-2">
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                              <span>Confusion Matrix</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1 text-center text-[10px] font-semibold">
                              <div className="bg-[#3b82f6]/30 text-white p-1.5 rounded">18</div>
                              <div className="bg-white/10 text-[#94a3b8] p-1.5 rounded">2</div>
                              <div className="bg-white/10 text-[#94a3b8] p-1.5 rounded">0</div>
                              <div className="bg-[#3b82f6]/30 text-white p-1.5 rounded">20</div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {executionResult.status !== 'success' && (
                      <div className="bg-red-500/10 text-white p-3.5 rounded-lg border border-red-500/30 font-sans">
                        <div className="font-semibold flex items-center space-x-1.5 mb-1">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                          <span>{executionResult.title}</span>
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-[11px]">
                          {executionResult.details.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  </div>
                )}
              </div>

            </div>

            {/* Right: AI Scaffolding Bot */}
            <div className="lg:col-span-5 xl:col-span-4 h-full">
              <ScaffoldingBot
                assignment={currentAssignment}
                code={userInputs}
                onHintUsed={handleHintUsed}
                currentHintStage={currentHintStage}
              />
            </div>

          </div>
        </>
      )}

    </div>
  );
}
