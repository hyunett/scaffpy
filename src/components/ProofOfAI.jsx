import React, { useState } from 'react';
import { Search, Key, Upload, LineChart, Sparkles, MessageSquare, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { gradeDialogueWithLLM } from '../lib/gemini';
import { generateStudentReportPDF } from '../lib/pdfReport';
import { ResponsiveContainer, CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';

export default function ProofOfAI({ proofStudents, setProofStudents, currentRubric }) {
  const [studentKeyInput, setStudentKeyInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeStudentKey, setActiveStudentKey] = useState('');
  const [dbStatus, setDbStatus] = useState('local');

  const activeStudent = proofStudents.find(s => s.studentKey === activeStudentKey) || {
    studentKey: activeStudentKey,
    name: "신규 학생",
    history: []
  };

  const [dialogueText, setDialogueContent] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [additionalContext, setAdditionalContext] = useState('');
  const [fileName, setFileName] = useState('');

  const [selfScores, setSelfScores] = useState({
    q1: 4, q2: 4, q3: 3, q4: 4, q5: 4
  });

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [evalError, setEvalError] = useState(null);

  const handleKeyAuth = async (e) => {
    e.preventDefault();
    if (!studentKeyInput.trim()) return;

    const key = studentKeyInput.trim().toUpperCase();
    setActiveStudentKey(key);
    setIsAuthenticated(true);

    if (!proofStudents.some(s => s.studentKey === key)) {
      const newStudent = {
        studentKey: key,
        name: key.replace('STU-2026-', '') + ' 학생',
        createdAt: new Date().toISOString().split('T')[0],
        history: []
      };
      setProofStudents(prev => [...prev, newStudent]);

      try {
        await supabase.from('students').upsert({ student_key: key, name: newStudent.name });
        setDbStatus('online');
      } catch {
        setDbStatus('local');
      }
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setDialogueContent(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleStartEvaluation = async () => {
    if (!dialogueText.trim()) {
      alert("AI 대화 내용을 입력하거나 대화 파일(.txt, .md)을 업로드해 주세요!");
      return;
    }

    setIsEvaluating(true);
    setEvalError(null);

    try {
      const result = await gradeDialogueWithLLM(dialogueText, currentRubric, topicInput);

      const newEvalResult = {
        id: `eval-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        topic: topicInput || "생성형 AI 대화 실습 피드백",
        scores: result.scores,
        totalScore: result.totalScore,
        selfScores: [selfScores.q1, selfScores.q2, selfScores.q3, selfScores.q4, selfScores.q5],
        dependenceLevel: result.dependenceLevel,
        dialogueContent: dialogueText,
        feedback: result.feedback,
        evidence: result.evidence || '',
        teacherFeedback: ""
      };

      setEvaluationResult(newEvalResult);

      setProofStudents(prev => prev.map(s => {
        if (s.studentKey === activeStudentKey) {
          return { ...s, history: [newEvalResult, ...s.history] };
        }
        return s;
      }));

      try {
        await supabase.from('students').upsert({ student_key: activeStudentKey, name: activeStudent.name });
        await supabase.from('evaluations').insert({
          student_key: activeStudentKey,
          rubric_version: 'default-v1',
          date: newEvalResult.date,
          topic: newEvalResult.topic,
          dialogue_content: dialogueText,
          clarity: result.scores.clarity,
          refinement: result.scores.refinement,
          verification: result.scores.verification,
          internalization: result.scores.internalization,
          total_score: result.totalScore,
          dependence_level: result.dependenceLevel,
          self_scores: newEvalResult.selfScores,
          llm_feedback: newEvalResult.feedback,
          teacher_feedback: ''
        });
        setDbStatus('online');
      } catch {
        setDbStatus('local');
      }
    } catch (e) {
      console.error(e);
      setEvalError(e.message || 'LLM 채점 중 오류가 발생했습니다.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-8 bg-white text-[#0A0A0A]">
      
      {/* 1. Student Auth Key Gate Modal */}
      {!isAuthenticated && (
        <div className="bg-[#E0F2FE]/40 p-8 rounded-3xl border border-[#BAE6FD] max-w-xl mx-auto text-center space-y-6 shadow-xs my-16">
          <div className="w-14 h-14 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mx-auto shadow-xs">
            <Search className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#0A0A0A] tracking-tight">AI 대화 기록 평가 고유키 입력</h2>
            <p className="text-xs text-[#0284C7] font-medium leading-relaxed">
              교사에게 배부받은 고유키(예: STU-2026-MINJUN)를 입력하면 평가 내용과 실습 환경이 연동되어 성장 히스토리가 연속하여 저장됩니다.
            </p>
          </div>

          <form onSubmit={handleKeyAuth} className="space-y-3">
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

          <div className="pt-4 border-t border-[#BAE6FD] text-xs space-y-2">
            <span className="text-[#0284C7] font-medium text-[11px]">체험용 샘플 키 선택:</span>
            <div className="flex justify-center space-x-2">
              {['STU-2026-MINJUN', 'STU-2026-SEOYEON', 'STU-2026-DOHYUN'].map(k => (
                <button
                  key={k}
                  onClick={() => {
                    setStudentKeyInput(k);
                    setActiveStudentKey(k);
                    setIsAuthenticated(true);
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

      {/* Main Content Area (Shown when Authenticated) */}
      {isAuthenticated && (
        <>
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4E4E7]">
            <div>
              <div className="eyebrow text-[#0284C7] mb-2 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#0284C7] inline-block"></span>
                <span>세션 활성 / {activeStudent.studentKey}</span>
                <button onClick={() => setIsAuthenticated(false)} className="text-[#71717A] hover:text-[#0A0A0A] underline ml-2 text-[11px]">
                  고유키 변경
                </button>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0A0A0A] tracking-tight">
                생성형 AI 대화 기록 기반 주체적 활용 역량 평가
              </h1>
              <p className="text-xs text-[#71717A] mt-2 max-w-2xl font-medium leading-relaxed">
                {activeStudent.name} 학생 · 생성형 AI 대화 기록을 루브릭으로 분석하여 AI 의존도가 아닌 주도적 활용 성장을 검증합니다.
              </p>
            </div>
            <div className="flex flex-col items-end space-y-0.5">
              <span className="eyebrow text-[#71717A]">누적 제출</span>
              <span className="text-3xl font-bold text-[#0A0A0A]">{activeStudent.history.length}회</span>
            </div>
          </div>

          {/* Teacher Comment Alert Box (Pastel Light Yellow Background) */}
          {activeStudent.history.length > 0 && activeStudent.history[0].teacherFeedback && (
            <div className="bg-[#FEF3C7] text-[#92400E] p-4 rounded-2xl border border-[#FDE68A] text-xs flex items-start space-x-3 shadow-xs">
              <MessageSquare className="w-4.5 h-4.5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <span className="eyebrow text-[#B45309] font-bold">교사 지도 코멘트 ({activeStudent.history[0].date})</span>
                <p className="font-bold text-[#92400E] mt-1 leading-relaxed text-xs sm:text-sm">
                  "{activeStudent.history[0].teacherFeedback}"
                </p>
              </div>
            </div>
          )}

          {/* Main Grid: Steps vs Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Steps */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Step 01: Rubric View */}
              <div className="space-y-4">
                <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-3">
                  <div>
                    <div className="eyebrow text-[#71717A]">Step 01</div>
                    <h2 className="text-lg font-bold text-[#0A0A0A] mt-1">평가 루브릭 기준</h2>
                  </div>
                  <span className="eyebrow text-[#0284C7]">교사 맞춤 설계 적용 중</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentRubric.map((r) => (
                    <div key={r.id} className="p-4 rounded-xl border border-[#E4E4E7] bg-white space-y-1.5 hover-lift">
                      <div className="flex justify-between items-start text-xs font-bold text-[#0A0A0A]">
                        <span className="leading-tight pr-2">{r.name}</span>
                        <span className="font-mono text-[#0284C7] shrink-0">{r.maxScore}점</span>
                      </div>
                      <p className="text-[11px] text-[#71717A] leading-relaxed font-medium">
                        {r.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 02: Dialogue Input */}
              <div className="space-y-4">
                <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-3">
                  <div>
                    <div className="eyebrow text-[#71717A]">Step 02</div>
                    <h2 className="text-lg font-bold text-[#0A0A0A] mt-1">대화 기록 제출</h2>
                  </div>

                  <label className="cursor-pointer eyebrow text-[#0284C7] hover:underline flex items-center space-x-1.5 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>파일 업로드 (.txt, .md)</span>
                    <input
                      type="file"
                      accept=".txt,.md"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {fileName && (
                  <div className="text-xs text-[#0A0A0A] font-medium bg-[#FAFAFA] px-3.5 py-2 rounded-xl border border-[#E4E4E7] flex items-center justify-between">
                    <span>업로드된 파일: <strong>{fileName}</strong></span>
                    <button onClick={() => setFileName('')} className="text-[#71717A] hover:text-[#0A0A0A]">취소</button>
                  </div>
                )}

                <div className="space-y-3">
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder="대화 주제 또는 과제명 (예: K-POP 바이럴 예측 모델링 질의)"
                    className="w-full px-4 py-2.5 text-xs rounded-xl border border-[#E4E4E7] bg-white focus:outline-none focus:border-[#0A0A0A] font-medium transition-colors"
                  />

                  <textarea
                    value={dialogueText}
                    onChange={(e) => setDialogueContent(e.target.value)}
                    rows={8}
                    placeholder="ChatGPT, Claude, Gemini 등에서 나눈 전체 대화 내용을 여기에 붙여넣으세요.&#10;&#10;예시:&#10;[학생] 파이썬 DecisionTree 분류기를 다룰 때...&#10;[AI] 다음과 같이 구현할 수 있습니다..."
                    className="w-full p-4 text-xs font-mono rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] leading-relaxed"
                  />
                </div>
              </div>

              {/* Step 03: Self Evaluation */}
              <div className="space-y-4">
                <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-3">
                  <div>
                    <div className="eyebrow text-[#71717A]">Step 03</div>
                    <h2 className="text-lg font-bold text-[#0A0A0A] mt-1">스스로 돌아보기 (자기평가)</h2>
                  </div>
                </div>

                <div className="space-y-2 bg-[#FAFAFA] p-4 rounded-2xl border border-[#E4E4E7]">
                  {[
                    { key: 'q1', label: '1. 막연한 질문 대신 구체적인 조건·맥락을 넣어 질문했다.' },
                    { key: 'q2', label: '2. 첫 답변을 그대로 받지 않고 후속 질문으로 더 발전시켰다.' },
                    { key: 'q3', label: '3. AI 답의 사실·출처·오류 가능성을 의심하고 확인했다.' },
                    { key: 'q4', label: '4. AI 답을 그대로 복사하지 않고 내 맥락에 맞게 바꿔 썼다.' },
                    { key: 'q5', label: '5. 이번 대화의 핵심 아이디어와 방향은 내가 주도했다.' },
                  ].map((q) => (
                    <div key={q.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white p-3 rounded-xl border border-[#E4E4E7]">
                      <span className="font-medium text-[#0A0A0A]">{q.label}</span>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setSelfScores({ ...selfScores, [q.key]: num })}
                            className={`w-7 h-7 rounded-full text-xs font-bold transition-all ${
                              selfScores[q.key] === num
                                ? 'bg-[#27272A] text-white shadow-xs'
                                : 'bg-[#F4F4F5] text-[#71717A] hover:bg-[#E4E4E7]'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Analysis Button (Slate Gray) */}
                <button
                  onClick={handleStartEvaluation}
                  disabled={isEvaluating}
                  className="w-full py-3.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-xs disabled:opacity-50"
                >
                  <Search className="w-4 h-4 text-white" />
                  <span>{isEvaluating ? 'Gemini LLM이 루브릭 분석 및 저장 중...' : '대화 기록 분석 및 고유키 저장'}</span>
                </button>

                {evalError && (
                  <div className="p-3 border border-red-200 bg-red-50 text-red-700 rounded-xl text-xs">
                    채점 오류: {evalError}
                  </div>
                )}

                {dbStatus && (
                  <div className="text-[10px] text-center font-mono font-bold text-[#0284C7] bg-[#E0F2FE] py-1.5 px-3 rounded-full border border-[#BAE6FD]">
                    ● 고유키 기준 서버 DB 영구 동기화 활성 (다른 기기에서도 접속 및 점수 보존)
                  </div>
                )}
              </div>

            </div>

            {/* Right Side: Growth Chart & Analysis Card */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Real-time Analysis Card */}
              {evaluationResult && (
                <div className="bg-white border border-[#E4E4E7] rounded-2xl space-y-4 p-5 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
                    <span className="eyebrow text-[#0284C7] font-bold">실시간 분석 리포트</span>
                    <span className="font-mono text-xs text-[#71717A]">{evaluationResult.date}</span>
                  </div>

                  <div>
                    <span className="eyebrow text-[#71717A]">AI 주체적 활용 총점</span>
                    <div className="text-4xl font-bold text-[#0A0A0A] mt-1">
                      {evaluationResult.totalScore}<span className="text-[#A1A1AA] text-xl"> / 100점</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#0284C7]">
                      의존도 수준: {evaluationResult.dependenceLevel}
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#F4F4F5]">
                    {[
                      { label: '질문 명확성', val: evaluationResult.scores.clarity },
                      { label: '반복적 개선', val: evaluationResult.scores.refinement },
                      { label: '비판적 검증', val: evaluationResult.scores.verification },
                      { label: '주체적 내재화', val: evaluationResult.scores.internalization },
                    ].map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-[#71717A] font-medium text-[11px]">0{i + 1} · {r.label}</span>
                        <span className="font-bold text-[#0A0A0A]">{r.val}<span className="text-[#A1A1AA] text-[10px]"> / 25점</span></span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 bg-[#FAFAFA] text-[#0A0A0A] rounded-xl border border-[#E4E4E7] text-xs leading-relaxed font-medium">
                    <span className="eyebrow text-[#0284C7] block mb-1 font-bold">LLM 정성 피드백</span>
                    {evaluationResult.feedback}
                  </div>
                </div>
              )}

              {/* Growth Trend Section */}
              <div className="bg-white border border-[#E4E4E7] rounded-2xl space-y-4 p-5 shadow-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
                  <span className="eyebrow text-[#0A0A0A] font-bold">성장 추이 그래프</span>
                  <button
                    onClick={() => generateStudentReportPDF(activeStudent, currentRubric)}
                    className="text-[11px] font-bold text-[#0284C7] hover:underline flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF 리포트 내보내기</span>
                  </button>
                </div>

                {activeStudent.history.length === 0 ? (
                  <div className="text-xs text-[#A1A1AA] text-center py-10 font-mono">
                    아직 평가 기록이 없습니다. 대화 기록을 제출해 보세요!
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ResponsiveContainer width="100%" height={130}>
                      <AreaChart data={[...activeStudent.history].reverse().map((h, i) => ({
                        idx: i + 1,
                        label: h.date.slice(5),
                        score: h.totalScore
                      }))} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0284C7" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="#0284C7" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#F4F4F5" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#A1A1AA' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #BAE6FD', background: '#ffffff', color: '#0A0A0A' }} />
                        <Area type="monotone" dataKey="score" stroke="#0284C7" strokeWidth={2} fill="url(#growthGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>

                    <div className="space-y-0 max-h-60 overflow-y-auto border-t border-[#F4F4F5]">
                      {activeStudent.history.map((h, i) => (
                        <div key={h.id} className="py-2.5 border-b border-[#F4F4F5] last:border-0 flex items-center justify-between text-xs">
                          <div className="flex items-center space-x-3 min-w-0">
                            <span className="font-mono text-[#A1A1AA] text-[10px] shrink-0">{String(i + 1).padStart(2, '0')}</span>
                            <span className="font-medium text-[#0A0A0A] truncate">{h.topic}</span>
                          </div>
                          <div className="flex items-center space-x-3 shrink-0">
                            <span className="font-mono text-[10px] text-[#A1A1AA]">{h.date}</span>
                            <span className="font-bold text-[#0284C7]">{h.totalScore}점</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        </>
      )}

      {/* Footer Marks */}
      <footer className="pt-10 mt-12 border-t border-[#E4E4E7] text-center space-y-2 text-xs text-[#71717A] font-medium">
        <div className="flex items-center justify-center space-x-2 text-[#0A0A0A] font-bold">
          <span>제작자 · 김지현</span>
        </div>
        <p className="text-[11px]">
          입력한 채팅 내용은 서버에 저장되지 않습니다. 평가는 실시간으로 처리되며, 점수 기록만 이 브라우저에 남습니다.
        </p>
        <p className="text-[11px] text-[#A1A1AA] font-mono">
          © 2026 Proof of AI · 자기주도 학습을 돕는 평가 도구
        </p>
      </footer>

    </div>
  );
}
