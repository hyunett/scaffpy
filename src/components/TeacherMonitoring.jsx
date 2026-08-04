import React, { useState } from 'react';
import { ShieldAlert, Users, Eye, Share2, CheckCircle2, Zap, Monitor, Cast, X } from 'lucide-react';

export default function TeacherMonitoring({
  students,
  onShareScreen,
  assignments,
  selectedAssignmentId
}) {
  const [filter, setFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [sharedStudent, setSharedStudent] = useState(null);

  const totalStudents = students.length;
  const warningCount = students.filter(s => s.externalAccess || s.status.includes('warning')).length;
  const submittedCount = students.filter(s => s.submitted).length;
  const avgProgress = Math.round(students.reduce((acc, s) => acc + s.progress, 0) / totalStudents);

  const filteredStudents = students.filter(s => {
    if (filter === 'warning') return s.externalAccess || s.status.includes('warning');
    if (filter === 'submitted') return s.submitted;
    if (filter === 'active') return !s.submitted && !s.externalAccess;
    return true;
  });

  const handleShareScreenToClass = (student) => {
    setSharedStudent(student);
    if (onShareScreen) onShareScreen(student);
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 bg-[#ffffff]">
      
      {/* Live Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e6e6e6]">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0284C7] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#0284C7]"></span>
            </span>
            <span className="eyebrow text-[10px] font-bold text-[#0A0A0A]">LIVE REAL-TIME MONITORING</span>
          </div>
          <h1 className="text-2xl font-black text-[#0A0A0A] tracking-tight">
            실시간 교사 원격 모니터링 & AI 이탈 감지 시스템
          </h1>
          <p className="text-xs text-[#71717A] font-medium mt-0.5">
            전체 학급의 파이썬 AI 모델링 실습 화면, 힌트 요청 단계, 외부 생성형 AI 접속 여부를 실시간 추적합니다.
          </p>
        </div>
      </div>

      {/* External Access Warning Banner */}
      {warningCount > 0 && (
        <div className="bg-[#FEF2F2] text-[#0A0A0A] p-4 rounded-2xl border border-[#FCA5A5] flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-pulse-subtle shadow-xs">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2.5 bg-[#0A0A0A] rounded-full text-[#ffffff] shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#FEF2F2]" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-[#0A0A0A] flex items-center gap-2">
                <span>외부 사이트 / 생성형 AI 접속 감지 ({warningCount}명)</span>
                <span className="eyebrow text-[9px] bg-[#0A0A0A] text-[#ffffff] px-2.5 py-0.5 rounded-full font-bold">
                  ALERT
                </span>
              </div>
              <p className="text-xs text-[#71717A] font-medium mt-0.5 truncate">
                학생들이 외부 AI(ChatGPT 등)나 검색 엔진에서 정답 코드를 복사/붙여넣기 하려는 시도가 감지되었습니다.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilter('warning')}
            className="px-4 py-2 bg-[#0A0A0A] hover:bg-[#27272A] text-[#ffffff] rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0"
          >
            위험 학생만 모아보기
          </button>
        </div>
      )}

      {/* Class Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FAFAFA] p-4 rounded-2xl border border-[#E4E4E7] flex items-center justify-between">
          <div>
            <span className="eyebrow text-[10px] font-bold text-[#A1A1AA]">TOTAL STUDENTS</span>
            <div className="text-2xl font-black text-[#0A0A0A] mt-1">{totalStudents}명</div>
            <span className="text-[11px] text-[#71717A] font-medium">접속 상태: 100% 정상</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#0284C7] border border-[#BAE6FD]">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#FAFAFA] p-4 rounded-2xl border border-[#E4E4E7] flex items-center justify-between">
          <div>
            <span className="eyebrow text-[10px] font-bold text-[#A1A1AA]">AVG PROGRESS</span>
            <div className="text-2xl font-black text-[#0A0A0A] mt-1">{avgProgress}%</div>
            <span className="text-[11px] text-[#71717A] font-medium">스켈레톤 코드 작성 중</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#0284C7] border border-[#BAE6FD]">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#FAFAFA] p-4 rounded-2xl border border-[#E4E4E7] flex items-center justify-between">
          <div>
            <span className="eyebrow text-[10px] font-bold text-[#A1A1AA]">SUBMITTED</span>
            <div className="text-2xl font-black text-[#0A0A0A] mt-1">{submittedCount}명 / {totalStudents}명</div>
            <span className="text-[11px] text-[#0A0A0A] font-bold">제출율 {Math.round((submittedCount/totalStudents)*100)}%</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#0284C7] border border-[#BAE6FD]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#FAFAFA] p-4 rounded-2xl border border-[#E4E4E7] flex items-center justify-between">
          <div>
            <span className="eyebrow text-[10px] font-bold text-[#A1A1AA]">WARNINGS</span>
            <div className="text-2xl font-black text-[#0A0A0A] mt-1">{warningCount}명</div>
            <span className="text-[11px] text-[#0A0A0A] font-bold">ChatGPT/검색 시도</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#FEF2F2] flex items-center justify-center text-red-500 border border-red-200">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Shared Screen Active Bar */}
      {sharedStudent && (
        <div className="bg-[#0284C7] text-white p-4 rounded-2xl flex items-center justify-between gap-3 shadow-md animate-bounce-subtle">
          <div className="flex items-center space-x-3">
            <Cast className="w-5 h-5 animate-pulse" />
            <span className="text-xs font-bold">
              📺 [학급 화면 공유 캐스팅 활성] 현재 <strong>{sharedStudent.name}</strong> 학생의 원격 에디터와 실행 결과가 학급 전체로 송출 중입니다.
            </span>
          </div>
          <button
            onClick={() => setSharedStudent(null)}
            className="px-3 py-1 bg-white text-[#0284C7] rounded-full text-xs font-bold hover:bg-[#E0F2FE] flex items-center space-x-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>공유 중단</span>
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center space-x-1 bg-[#FAFAFA] p-1 rounded-full border border-[#E4E4E7]">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs rounded-full font-bold transition-all whitespace-nowrap ${
              filter === 'all' ? 'bg-[#0A0A0A] text-[#ffffff]' : 'text-[#71717A] hover:bg-[#ffffff]'
            }`}
          >
            전체 학생 ({totalStudents})
          </button>
          <button
            onClick={() => setFilter('warning')}
            className={`px-3.5 py-1.5 text-xs rounded-full font-bold transition-all whitespace-nowrap ${
              filter === 'warning' ? 'bg-red-100 text-red-700 border border-red-200' : 'text-[#71717A] hover:bg-[#ffffff]'
            }`}
          >
            이탈/외부 AI 감지 ({warningCount})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3.5 py-1.5 text-xs rounded-full font-bold transition-all whitespace-nowrap ${
              filter === 'active' ? 'bg-white text-[#0A0A0A] border border-[#E4E4E7]' : 'text-[#71717A] hover:bg-[#ffffff]'
            }`}
          >
            실습 진행 중 ({totalStudents - submittedCount - warningCount})
          </button>
          <button
            onClick={() => setFilter('submitted')}
            className={`px-3.5 py-1.5 text-xs rounded-full font-bold transition-all whitespace-nowrap ${
              filter === 'submitted' ? 'bg-white text-[#0A0A0A] border border-[#E4E4E7]' : 'text-[#71717A] hover:bg-[#ffffff]'
            }`}
          >
            제출 완료 ({submittedCount})
          </button>
        </div>
      </div>

      {/* Student Screens Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredStudents.map((stu) => {
          const isWarning = stu.externalAccess || stu.status.includes('warning');

          return (
            <div
              key={stu.id}
              className={`bg-[#0f172a] rounded-2xl border overflow-hidden flex flex-col justify-between transition-all hover:shadow-lg ${
                isWarning
                  ? 'border-red-500 ring-2 ring-red-200'
                  : stu.submitted
                  ? 'border-[#0284C7]'
                  : 'border-[#ffffff]/10'
              }`}
            >
              {/* Student Header */}
              <div className="p-3.5 bg-[#000000]/30 border-b border-[#ffffff]/10 flex items-center justify-between text-[#ffffff]">
                <div className="flex items-center space-x-2">
                  <span className="text-base">{stu.avatar}</span>
                  <div>
                    <span className="text-xs font-bold">{stu.name}</span>
                    <span className="text-[10px] text-[#ffffff]/70 ml-2 font-mono">진도 {stu.progress}%</span>
                  </div>
                </div>

                {isWarning && (
                  <span className="eyebrow text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-red-500 text-white animate-pulse flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    AI 감지
                  </span>
                )}
                {stu.submitted && (
                  <span className="eyebrow text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-[#0284C7] text-white">
                    DONE
                  </span>
                )}
                {!isWarning && !stu.submitted && (
                  <span className="eyebrow text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-[#ffffff]/10 text-[#ffffff]">
                    ACTIVE
                  </span>
                )}
              </div>

              {/* Live Code Thumbnail Screen */}
              <div className="p-3.5 bg-[#0f172a] font-mono text-[11px] text-[#ffffff] space-y-1.5 h-32 overflow-hidden relative">
                {isWarning && (
                  <div className="absolute inset-0 bg-red-500 text-white p-3 text-[10px] flex flex-col items-center justify-center text-center backdrop-blur-xs z-10 font-sans">
                    <ShieldAlert className="w-6 h-6 text-white mb-1" />
                    <span className="font-bold">{stu.externalSite || '외부 생성형 AI 접속 시도'}</span>
                    <p className="text-[9px] font-medium mt-1">교사 경고 신호가 송신되었습니다.</p>
                  </div>
                )}

                <div className="text-[#60a5fa] text-[10px] font-bold"># {stu.name}의 실시간 에디터</div>
                <div className="text-[#ffffff]/80 truncate">{stu.codeSnippet}</div>
                <div className="text-[#60a5fa] text-[10px] pt-1 font-bold">
                  작성 중: {stu.currentBlank} (힌트 {stu.hintLevelUsed}단계)
                </div>
              </div>

              {/* Student Footer Controls */}
              <div className="p-3 bg-[#000000]/40 border-t border-[#ffffff]/10 flex items-center justify-between text-xs text-[#ffffff]/80">
                <span className="eyebrow text-[9px] text-[#ffffff]/60 font-bold">{stu.lastActivity}</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setSelectedStudent(stu)}
                    className="p-1.5 px-2.5 rounded-full bg-[#ffffff]/10 hover:bg-[#ffffff]/20 text-[#ffffff] flex items-center space-x-1 text-[11px] font-bold"
                  >
                    <Eye className="w-3 h-3" />
                    <span>상세</span>
                  </button>
                  <button
                    onClick={() => handleShareScreenToClass(stu)}
                    className="p-1.5 px-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white flex items-center space-x-1 text-[11px] font-bold"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>공유</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Student Screen Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-[#000000]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] text-[#ffffff] max-w-2xl w-full rounded-3xl border border-[#ffffff]/20 overflow-hidden shadow-2xl space-y-0">
            
            <div className="p-4 bg-[#000000]/40 border-b border-[#ffffff]/10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-xl">{selectedStudent.avatar}</span>
                <div>
                  <h3 className="font-bold text-sm text-[#ffffff]">{selectedStudent.name} 학생 실시간 원격 화면</h3>
                  <p className="text-xs text-[#ffffff]/70">진도율: {selectedStudent.progress}% | 힌트 {selectedStudent.hintLevelUsed}단계 도달</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="px-3.5 py-1 bg-[#ffffff]/10 text-xs font-bold text-[#ffffff] hover:bg-[#ffffff]/20 rounded-full"
              >
                닫기
              </button>
            </div>

            <div className="p-4 bg-[#0f172a] font-mono text-xs text-[#ffffff] space-y-2 max-h-80 overflow-y-auto">
              <div className="text-[#60a5fa] font-bold"># [원격 실시간 뷰] {selectedStudent.name}의 파이썬 코드</div>
              <pre className="whitespace-pre-wrap leading-relaxed text-[#ffffff]/80">
                {selectedStudent.codeSnippet}
              </pre>
            </div>

            <div className="p-4 bg-[#000000]/40 border-t border-[#ffffff]/10 flex items-center justify-between">
              <div className="text-xs text-[#ffffff]/80 font-medium">
                오답 발생 횟수: <strong className="text-red-400 font-bold">{selectedStudent.errorCount}회</strong>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    handleShareScreenToClass(selectedStudent);
                    setSelectedStudent(null);
                  }}
                  className="px-4 py-2 bg-[#0284C7] hover:bg-[#0369A1] text-white rounded-full text-xs font-bold flex items-center space-x-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>이 화면 학급 전체에 공유하기</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
