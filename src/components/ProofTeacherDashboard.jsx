import React, { useState, useMemo } from 'react';
import { Search, Download, Eye, MessageSquare, Edit3, Key, FileUp, BarChart3, AlertTriangle, Users, TrendingUp } from 'lucide-react';
import { detectPlagiarismAmongEvaluations } from '../lib/gemini';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

export default function ProofTeacherDashboard({
  proofStudents,
  setProofStudents,
  currentRubric,
  setCurrentRubric
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);

  const [teacherCommentInput, setTeacherCommentInput] = useState('');

  const [newStudentName, setNewStudentName] = useState('');
  const [bulkCount, setBulkCount] = useState(5);

  const [bulkStudentText, setBulkStudentText] = useState('');

  const [isEditingRubric, setIsEditingRubric] = useState(false);
  const [rubricDraft, setRubricDraft] = useState(currentRubric);

  const filteredStudents = proofStudents.filter(s =>
    s.name.includes(searchTerm) || s.studentKey.includes(searchTerm)
  );

  // 학급 통계: 최근 점수 분포 & 의존도 비중
  const classStats = useMemo(() => {
    const allEvals = proofStudents.flatMap(s =>
      s.history.map(h => ({ ...h, student_key: s.studentKey, name: s.name }))
    );
    const dist = [
      { range: '0-49', count: 0, color: '#94a3b8' },
      { range: '50-64', count: 0, color: '#a1a1aa' },
      { range: '65-79', count: 0, color: '#71717A' },
      { range: '80-100', count: 0, color: '#0A0A0A' }
    ];
    allEvals.forEach(e => {
      const s = e.totalScore;
      if (s < 50) dist[0].count++;
      else if (s < 65) dist[1].count++;
      else if (s < 80) dist[2].count++;
      else dist[3].count++;
    });
    const dep = { '낮음 (주체적 활용 우수)': 0, '보통 (부분적 후속 질문 활용)': 0, '높음 (AI 답변 단순 복사 경향)': 0 };
    allEvals.forEach(e => { if (dep[e.dependenceLevel] !== undefined) dep[e.dependenceLevel]++; });
    const depPie = [
      { name: '낮음 (주체적)', value: dep['낮음 (주체적 활용 우수)'] || 0, color: '#0A0A0A' },
      { name: '보통 (부분적)', value: dep['보통 (부분적 후속 질문 활용)'] || 0, color: '#71717A' },
      { name: '높음 (의존)', value: dep['높음 (AI 답변 단순 복사 경향)'] || 0, color: '#A1A1AA' }
    ];
    const latestByStudent = proofStudents
      .filter(s => s.history.length > 0)
      .map(s => ({ name: s.name, key: s.studentKey, score: s.history[0].totalScore }));
    const avg = latestByStudent.length > 0
      ? Math.round(latestByStudent.reduce((acc, x) => acc + x.score, 0) / latestByStudent.length)
      : 0;
    return { dist, depPie, avg, latestByStudent, total: allEvals.length };
  }, [proofStudents]);

  // 표절/복붙 감지 결과
  const plagiarismFlags = useMemo(() => {
    const all = proofStudents.flatMap(s =>
      s.history.map(h => ({ ...h, student_key: s.studentKey }))
    );
    return detectPlagiarismAmongEvaluations(all);
  }, [proofStudents]);

  const handleCreateKey = (e) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const name = newStudentName.trim();
    const newKey = `STU-2026-${Date.now().toString().slice(-4)}`;

    setProofStudents(prev => [
      ...prev,
      {
        studentKey: newKey,
        name: name,
        createdAt: new Date().toISOString().split('T')[0],
        history: []
      }
    ]);

    setNewStudentName('');
    alert(`학생 [${name}]의 고유키가 생성되었습니다: ${newKey}`);
  };

  const handleBulkGenerate = () => {
    const newStudents = [];
    const count = parseInt(bulkCount, 10) || 5;

    for (let i = 1; i <= count; i++) {
      const idx = (proofStudents.length + i).toString().padStart(2, '0');
      newStudents.push({
        studentKey: `STU-2026-NUM${idx}`,
        name: `학생 ${idx}번`,
        createdAt: new Date().toISOString().split('T')[0],
        history: []
      });
    }

    setProofStudents(prev => [...prev, ...newStudents]);
    alert(`총 ${count}명의 학급 고유키가 일괄 발급되었습니다!`);
  };

  const handleBulkUploadStudents = () => {
    if (!bulkStudentText.trim()) return;

    const names = bulkStudentText.split('\n').map(n => n.trim()).filter(n => n);
    const created = names.map((name, idx) => ({
      studentKey: `STU-2026-${(Date.now() + idx).toString().slice(-4)}`,
      name: name,
      createdAt: new Date().toISOString().split('T')[0],
      history: []
    }));

    setProofStudents(prev => [...prev, ...created]);
    setBulkStudentText('');
    alert(`명단에 포함된 학생 ${created.length}명이 성공적으로 등록되었습니다.`);
  };

  const handleSaveTeacherComment = () => {
    if (!selectedStudent || !selectedHistoryItem) return;

    setProofStudents(prev => prev.map(s => {
      if (s.studentKey === selectedStudent.studentKey) {
        return {
          ...s,
          history: s.history.map(h => {
            if (h.id === selectedHistoryItem.id) {
              return { ...h, teacherFeedback: teacherCommentInput };
            }
            return h;
          })
        };
      }
      return s;
    }));

    setSelectedHistoryItem({ ...selectedHistoryItem, teacherFeedback: teacherCommentInput });
    alert("교사 피드백이 저장되었으며 해당 학생 접속 화면에 전달됩니다!");
  };

  const handleSaveRubric = () => {
    setCurrentRubric(rubricDraft);
    setIsEditingRubric(false);
    alert("루브릭 평가 기준이 업데이트되어 모든 학생 화면에 적용되었습니다.");
  };

  const handleExportCSV = () => {
    let rows = ["학생고유키,이름,제출날짜,주제,총점,질문명확성,반복개선,비판적검증,주체적내재화,의존도,교사피드백\n"];
    proofStudents.forEach(s => {
      s.history.forEach(h => {
        rows.push(`${s.studentKey},${s.name},${h.date},"${h.topic}",${h.totalScore},${h.scores.clarity},${h.scores.refinement},${h.scores.verification},${h.scores.internalization},"${h.dependenceLevel}","${h.teacherFeedback || ''}"\n`);
      });
    });

    const csvContent = "data:text/csv;charset=utf-8," + rows.join("");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ProofOfAI_학급_AI역량_누적분석.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-10 bg-white text-[#0A0A0A]">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
        <div>
          <div className="eyebrow text-[#71717A] mb-3 flex items-center space-x-2">
            <span className="text-[#0284C7]">●</span>
            <span>교사 관리 콘솔 · 활성 고유키 {proofStudents.length}개</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight">
            학생 고유키 관리, 대화 원문 검증 & 루브릭 커스텀
          </h1>
          <p className="text-xs text-[#71717A] mt-2 max-w-2xl font-medium">
            고유키 발급, 명단 일괄 등록, 교사 피드백 전달, 그리고 우리 학급에 적합한 평가 루브릭 직접 디자인을 한 곳에서.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsEditingRubric(!isEditingRubric)}
            className="px-4 py-2.5 bg-white hover:bg-[#F4F4F5] text-[#0A0A0A] border border-[#E4E4E7] rounded-full text-xs font-medium flex items-center space-x-1.5 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingRubric ? '닫기' : '루브릭 수정 및 설계'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-full text-xs font-medium flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>성적 추세 CSV 다운로드</span>
          </button>
        </div>
      </div>

      {/* Rubric Architect Editor */}
      {isEditingRubric && (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3">
            <div>
              <div className="eyebrow text-[#A1A1AA]">루브릭 아키텍트</div>
              <h3 className="text-lg font-bold text-[#0A0A0A] mt-1">학급 맞춤 평가 설계</h3>
            </div>
            <button
              onClick={handleSaveRubric}
              className="px-4 py-2 bg-[#27272A] text-white rounded-full text-xs font-bold hover:bg-[#3F3F46]"
            >
              변경된 루브릭 저장 적용
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rubricDraft.map((r, idx) => (
              <div key={r.id} className="bg-[#FAFAFA] p-4 rounded-xl border border-[#E4E4E7] space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="eyebrow text-[#0A0A0A]">항목 {idx + 1}</span>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[#71717A]">배점</span>
                    <input
                      type="number"
                      value={r.maxScore}
                      onChange={(e) => {
                        const updated = [...rubricDraft];
                        updated[idx].maxScore = parseInt(e.target.value, 10) || 25;
                        setRubricDraft(updated);
                      }}
                      className="w-14 px-2 py-1 border border-[#E4E4E7] bg-white rounded text-center font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-[#71717A]">항목 명칭</label>
                  <input
                    type="text"
                    value={r.name}
                    onChange={(e) => {
                      const updated = [...rubricDraft];
                      updated[idx].name = e.target.value;
                      setRubricDraft(updated);
                    }}
                    className="w-full mt-1 px-3 py-1.5 border border-[#E4E4E7] bg-white rounded-md font-medium"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-[#71717A]">평가 지침</label>
                  <input
                    type="text"
                    value={r.description}
                    onChange={(e) => {
                      const updated = [...rubricDraft];
                      updated[idx].description = e.target.value;
                      setRubricDraft(updated);
                    }}
                    className="w-full mt-1 px-3 py-1.5 border border-[#E4E4E7] bg-white rounded-md"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Distribution & Bulk Upload Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-[#E4E4E7] rounded-2xl overflow-hidden bg-white">
        <div className="p-5 border-r border-[#E4E4E7] space-y-3">
          <div className="eyebrow text-[#A1A1AA]">고유키 배부 및 생성</div>
          <h3 className="display-heading text-xl text-[#0A0A0A]">학생 고유키 발급</h3>

          <form onSubmit={handleCreateKey} className="flex items-center space-x-2 pt-2">
            <input
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="학생 이름 (예: 홍길동)"
              className="flex-1 px-3 py-2 text-xs rounded-md border border-[#E4E4E7] focus:outline-none focus:border-[#0A0A0A] bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#27272A] text-white text-xs font-medium rounded-md hover:bg-[#3F3F46] shrink-0"
            >
              개별 키 생성
            </button>
          </form>

          <div className="pt-3 border-t border-[#E4E4E7] flex items-center justify-between text-xs">
            <span className="text-[#71717A] font-mono uppercase tracking-wider text-[10px]">일괄 발급</span>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={bulkCount}
                onChange={(e) => setBulkCount(e.target.value)}
                className="w-12 px-2 py-1 text-xs border border-[#E4E4E7] rounded text-center"
              />
              <span className="text-[#71717A]">명</span>
              <button
                onClick={handleBulkGenerate}
                className="px-3 py-1 border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white text-xs font-medium rounded-md transition-all"
              >
                학급 일괄 발급
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className="eyebrow text-[#A1A1AA]">명단 일괄 등록</div>
          <h3 className="display-heading text-xl text-[#0A0A0A]">학생 명단 일괄 업로드</h3>

          <div className="flex items-end space-x-2 pt-2">
            <textarea
              value={bulkStudentText}
              onChange={(e) => setBulkStudentText(e.target.value)}
              rows={3}
              placeholder={'김철수\n이영희\n박지성'}
              className="flex-1 p-2.5 text-xs rounded-md border border-[#E4E4E7] focus:outline-none focus:border-[#0A0A0A] resize-none font-medium bg-white"
            />
            <button
              onClick={handleBulkUploadStudents}
              className="px-4 py-2.5 bg-[#27272A] text-white text-xs font-medium rounded-md hover:bg-[#3F3F46] shrink-0"
            >
              명단 등록
            </button>
          </div>
        </div>
      </div>

      {/* Student List Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E4E7] pb-3">
        <div className="flex items-center space-x-3">
          <span className="eyebrow text-[#0A0A0A]">학급 명단</span>
          <div className="flex items-center space-x-2 border-b border-[#0A0A0A] py-1 w-64">
            <Search className="w-3.5 h-3.5 text-[#71717A]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="이름 또는 고유키로 검색..."
              className="text-xs focus:outline-none bg-transparent w-full text-[#0A0A0A] placeholder-[#A1A1AA]"
            />
          </div>
        </div>

        <div className="text-xs text-[#71717A] font-mono uppercase tracking-wider">
          등록 학생 총 {proofStudents.length}명
        </div>
      </div>

      {/* Student List Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudents.map((s, idx) => {
          const latest = s.history[0];
          const hasHistory = s.history.length > 0;

          return (
            <div
              key={s.studentKey}
              className="bg-white p-5 border border-[#E4E4E7] rounded-2xl space-y-4 hover:border-[#0A0A0A] transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono text-[10px] text-[#A1A1AA]">/{String(idx + 1).padStart(2, '0')}</span>
                    <span className="font-medium text-sm text-[#0A0A0A]">{s.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#71717A]">
                    {s.studentKey}
                  </span>
                </div>

                {hasHistory ? (
                  <div className="space-y-2 pt-3 border-t border-[#F4F4F5] text-xs">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[#71717A] font-mono uppercase tracking-wider text-[10px]">최근 점수</span>
                      <span className="display-heading text-2xl text-[#0A0A0A]">{latest.totalScore}</span>
                    </div>

                    <div className="text-[11px] text-[#52525B] truncate">
                      {latest.topic}
                    </div>

                    <div className="text-[11px] text-[#71717A]">
                      {latest.dependenceLevel}
                    </div>

                    {latest.teacherFeedback && (
                      <div className="text-[10px] text-[#92400E] bg-[#FEF3C7] p-2 rounded font-medium truncate border border-[#FDE68A]">
                        💬 코멘트: "{latest.teacherFeedback}"
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-4 text-xs text-[#A1A1AA] text-center font-mono">
                    // 아직 제출된 기록 없음
                  </div>
                )}
              </div>

              {hasHistory && (
                <button
                  onClick={() => {
                    setSelectedStudent(s);
                    setSelectedHistoryItem(latest);
                    setTeacherCommentInput(latest.teacherFeedback || '');
                  }}
                  className="w-full py-2 border border-[#E4E4E7] hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white text-[#0A0A0A] rounded-md text-xs font-medium flex items-center justify-center space-x-1 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>대화 원문 및 평가 상세 보기</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Class Dashboard Stats with Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Overall Class Metrics */}
        <div className="lg:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-0 border border-[#E4E4E7] rounded-2xl overflow-hidden bg-white">
          <div className="p-5 border-r border-b md:border-b-0 border-[#E4E4E7]">
            <div className="eyebrow text-[#A1A1AA]">학급 평균</div>
            <div className="display-heading text-4xl text-[#0A0A0A] mt-2">{classStats.avg}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] mt-1">/ 100</div>
          </div>
          <div className="p-5 md:border-r border-b md:border-b-0 border-[#E4E4E7]">
            <div className="eyebrow text-[#A1A1AA]">총 제출</div>
            <div className="display-heading text-4xl text-[#0A0A0A] mt-2">{classStats.total}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] mt-1">total</div>
          </div>
          <div className="p-5 md:border-r border-b md:border-b-0 border-[#E4E4E7]">
            <div className="eyebrow text-[#A1A1AA]">표절 의심</div>
            <div className={`display-heading text-4xl mt-2 ${plagiarismFlags.length > 0 ? 'text-[#0A0A0A]' : 'text-[#A1A1AA]'}`}>
              {plagiarismFlags.length}
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] mt-1">pairs</div>
          </div>
          <div className="p-5">
            <div className="eyebrow text-[#A1A1AA]">활성 고유키</div>
            <div className="display-heading text-4xl text-[#0A0A0A] mt-2">{proofStudents.length}</div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#71717A] mt-1">students</div>
          </div>
        </div>

        {/* Score Distribution Histogram */}
        <div className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3">
            <span className="eyebrow text-[#0A0A0A]">학급 점수 분포 히스토그램</span>
            <span className="font-mono text-[10px] text-[#A1A1AA]">N = {classStats.total}</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={classStats.dist} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#F4F4F5" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E4E4E7', background: '#0A0A0A', color: '#FFFFFF' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {classStats.dist.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Dependence Level Pie */}
        <div className="lg:col-span-5 bg-white border border-[#E4E4E7] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3">
            <span className="eyebrow text-[#0A0A0A]">AI 의존도 비중</span>
            <span className="font-mono text-[10px] text-[#A1A1AA]">total</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={classStats.depPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={45} stroke="none">
                {classStats.depPie.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #E4E4E7', background: '#0A0A0A', color: '#FFFFFF' }} />
              <Legend wrapperStyle={{ fontSize: 10, color: '#71717A' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Plagiarism Flags */}
        {plagiarismFlags.length > 0 && (
          <div className="lg:col-span-12 border border-[#0A0A0A] bg-[#0A0A0A] text-white p-5 rounded-2xl space-y-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span className="eyebrow">표절 / 복붙 감지 · {plagiarismFlags.length}개 쌍 의심</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {plagiarismFlags.map((f, i) => (
                <div key={i} className="bg-white/10 border border-white/20 p-3 rounded text-xs flex items-center justify-between">
                  <span className="font-mono">{f.student_key} ↔ {f.similar_with_key}</span>
                  <span className="font-bold">유사도 {f.similarity}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FULL-WIDTH Large Detail Modal */}
      {selectedStudent && selectedHistoryItem && (
        <div className="fixed inset-0 bg-[#0A0A0A]/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-5xl w-full rounded-2xl border border-[#0A0A0A] overflow-hidden shadow-2xl space-y-0 max-h-[90vh] flex flex-col">

            <div className="p-5 bg-white border-b border-[#E4E4E7] flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-md bg-[#0A0A0A] text-white flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <div className="eyebrow text-[#A1A1AA]">대화 원문 검토</div>
                  <h3 className="font-medium text-base text-[#0A0A0A] mt-0.5">
                    {selectedStudent.name} · {selectedStudent.studentKey}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedStudent(null);
                  setSelectedHistoryItem(null);
                }}
                className="px-4 py-1.5 border border-[#E4E4E7] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white text-xs font-medium rounded-full transition-all"
              >
                닫기
              </button>
            </div>

            <div className="p-4 border-b border-[#E4E4E7] grid grid-cols-2 sm:grid-cols-5 gap-0 bg-white shrink-0">
              <div className="px-3 border-r border-[#E4E4E7] last:border-r-0">
                <div className="eyebrow text-[#A1A1AA]">총점</div>
                <div className="display-heading text-3xl text-[#0A0A0A] mt-1">{selectedHistoryItem.totalScore}</div>
              </div>
              <div className="px-3 border-r border-[#E4E4E7] last:border-r-0">
                <div className="eyebrow text-[#A1A1AA]">질문 명확성</div>
                <div className="font-bold text-xl text-[#0A0A0A] mt-1">{selectedHistoryItem.scores.clarity}</div>
              </div>
              <div className="px-3 border-r border-[#E4E4E7] last:border-r-0">
                <div className="eyebrow text-[#A1A1AA]">반복 개선</div>
                <div className="font-bold text-xl text-[#0A0A0A] mt-1">{selectedHistoryItem.scores.refinement}</div>
              </div>
              <div className="px-3 border-r border-[#E4E4E7] last:border-r-0">
                <div className="eyebrow text-[#A1A1AA]">비판 검증</div>
                <div className="font-bold text-xl text-[#0A0A0A] mt-1">{selectedHistoryItem.scores.verification}</div>
              </div>
              <div className="px-3">
                <div className="eyebrow text-[#A1A1AA]">주체 내재화</div>
                <div className="font-bold text-xl text-[#0A0A0A] mt-1">{selectedHistoryItem.scores.internalization}</div>
              </div>
            </div>

            <div className="p-6 bg-[#0A0A0A] text-white font-mono text-xs space-y-3 overflow-y-auto leading-relaxed flex-1">
              <div className="text-[#71717A] font-mono text-[10px] uppercase tracking-wider">// 학생 제출 원본 채팅 로그 (Raw Text)</div>
              <pre className="whitespace-pre-wrap text-[#A1A1AA] font-mono leading-relaxed">
                {selectedHistoryItem.dialogueContent}
              </pre>
            </div>

            <div className="p-5 bg-white border-t border-[#E4E4E7] space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-[#0A0A0A]">교사 지도 코멘트 (학생 화면으로 전달)</span>
                <button
                  onClick={handleSaveTeacherComment}
                  className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-white text-xs font-medium rounded-full"
                >
                  코멘트 저장 및 전달
                </button>
              </div>

              <textarea
                value={teacherCommentInput}
                onChange={(e) => setTeacherCommentInput(e.target.value)}
                rows={2}
                placeholder="학생에게 전달할 지도 조언이나 잘한 점, 개선점을 적어주세요..."
                className="w-full p-3 text-xs rounded-md border border-[#E4E4E7] focus:outline-none focus:border-[#0A0A0A] font-medium"
              />
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="pt-12 mt-8 border-t border-[#E4E4E7]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-6">
          <div className="flex items-center space-x-2 text-[#0A0A0A] font-bold text-sm">
            <span>제작자 · 김지현</span>
            <span className="text-[#A1A1AA]">/</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">v1.0 · 2026</span>
          </div>
          <p className="text-[11px] text-[#71717A] font-mono uppercase tracking-wider text-center">
            Proof of AI · 자기주도 학습을 돕는 평가 도구
          </p>
          <p className="text-[10px] text-[#A1A1AA] font-mono uppercase tracking-wider">
            © 2026
          </p>
        </div>
      </footer>

    </div>
  );
}
