import React, { useState } from 'react';
import { Terminal, Monitor, FileCode, BarChart3, User, ShieldCheck, BookOpen, Search, ShieldAlert, Lock, Key } from 'lucide-react';

export default function Navbar({
  mainModule,
  setMainModule,
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  assignments,
  selectedAssignmentId,
  setSelectedAssignmentId,
  isTeacherAuthenticated,
  setIsTeacherAuthenticated
}) {
  const [showTeacherAuthModal, setShowTeacherAuthModal] = useState(false);
  const [teacherPassword, setTeacherPassword] = useState('');
  const [authError, setTeacherAuthError] = useState(false);

  // 학생 시점 탭 (학생은 실습 및 대화 제출만 전면에 노출)
  const studentScaffoldTabs = [
    { id: 'student', label: '학생 실습 스캐폴딩', icon: Terminal },
  ];
  const studentProofTabs = [
    { id: 'proof_student', label: 'AI 대화 분석 제출', icon: Search },
  ];

  // 교사(Admin) 시점 탭
  const teacherScaffoldTabs = [
    { id: 'student', label: '학생 실습 미리보기', icon: Terminal },
    { id: 'monitoring', label: '실시간 원격 모니터링', icon: Monitor },
    { id: 'editor', label: '스켈레톤 에디터 & 배부', icon: FileCode },
    { id: 'analytics', label: '사후 리포트 & 통계', icon: BarChart3 },
  ];
  const teacherProofTabs = [
    { id: 'proof_student', label: '대화 제출 뷰어', icon: Search },
    { id: 'proof_teacher', label: '교사 고유키 & 성적 모니터링', icon: ShieldAlert },
  ];

  const currentTabs = isTeacherAuthenticated
    ? (mainModule === 'scaffold' ? teacherScaffoldTabs : teacherProofTabs)
    : (mainModule === 'scaffold' ? studentScaffoldTabs : studentProofTabs);

  const handleTeacherAuthSubmit = (e) => {
    e.preventDefault();
    // 교사 패스워드 검증 (예: teacher1234 또는 admin)
    if (teacherPassword === 'teacher1234' || teacherPassword === 'admin' || teacherPassword === '1234') {
      setIsTeacherAuthenticated(true);
      setUserRole('teacher');
      setShowTeacherAuthModal(false);
      setTeacherPassword('');
      setTeacherAuthError(false);
      if (mainModule === 'scaffold') setActiveTab('monitoring');
      else setActiveTab('proof_teacher');
    } else {
      setTeacherAuthError(true);
    }
  };

  const handleRoleToggle = (targetRole) => {
    if (targetRole === 'teacher') {
      if (!isTeacherAuthenticated) {
        setShowTeacherAuthModal(true);
      } else {
        setUserRole('teacher');
        if (mainModule === 'scaffold') setActiveTab('monitoring');
        else setActiveTab('proof_teacher');
      }
    } else {
      setUserRole('student');
      if (mainModule === 'scaffold') setActiveTab('student');
      else setActiveTab('proof_student');
    }
  };

  return (
    <header className="border-b border-[#E4E4E7] bg-white sticky top-0 z-40">

      {/* Top Utility Bar */}
      <div className="border-b border-[#F4F4F5]">
        <div className="max-w-[1400px] mx-auto px-6 py-1.5 flex items-center justify-between text-[11px]">
          <span className="font-mono text-[#71717A] uppercase tracking-wider">
            v1.0 · AI Education Platform
          </span>
          <div className="hidden md:flex items-center space-x-3 text-[#71717A] font-mono uppercase tracking-wider">
            <span>PyScaffold</span>
            <span className="opacity-30">/</span>
            <span>Proof of AI</span>
          </div>
        </div>
      </div>

      {/* Main Header Row 1: Brand + Page Tabs + Module Switcher + Role */}
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex items-center h-16 justify-between gap-4 flex-wrap">

          {/* Brand Wordmark */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center border border-[#BAE6FD]">
              <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5">
                <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" />
                <path d="M16 16L20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="leading-none">
              <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A1A1AA] mb-1">
                {mainModule === 'scaffold' ? '/pyscaffold' : '/proof'}
              </div>
              <div className="text-base font-bold text-[#0A0A0A] tracking-tight">
                {mainModule === 'scaffold' ? 'PyScaffold AI' : 'Proof of AI'}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 flex-1 min-w-0">
            {currentTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap rounded-md ${
                    isActive
                      ? 'text-[#0A0A0A] bg-[#F4F4F5] font-bold'
                      : 'text-[#71717A] hover:text-[#0A0A0A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Module Switcher */}
          <div className="flex items-center bg-[#F4F4F5] rounded-full p-0.5 shrink-0">
            <button
              onClick={() => { setMainModule('scaffold'); setActiveTab('student'); }}
              className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                mainModule === 'scaffold' ? 'bg-white text-[#0A0A0A] shadow-sm font-bold' : 'text-[#71717A] hover:text-[#0A0A0A]'
              }`}
            >
              PyScaffold
            </button>
            <button
              onClick={() => { setMainModule('proof'); setActiveTab('proof_student'); }}
              className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                mainModule === 'proof' ? 'bg-white text-[#0A0A0A] shadow-sm font-bold' : 'text-[#71717A] hover:text-[#0A0A0A]'
              }`}
            >
              Proof of AI
            </button>
          </div>

          {/* Role Switcher & Teacher Auth Button */}
          <div className="flex items-center space-x-2 shrink-0">
            <div className="flex items-center bg-[#F4F4F5] rounded-full p-0.5">
              <button
                onClick={() => handleRoleToggle('student')}
                className={`flex items-center space-x-1 px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                  userRole === 'student' ? 'bg-white text-[#0A0A0A] shadow-sm font-bold' : 'text-[#71717A] hover:text-[#0A0A0A]'
                }`}
              >
                <User className="w-3 h-3" />
                <span>학생 모드</span>
              </button>
              <button
                onClick={() => handleRoleToggle('teacher')}
                className={`flex items-center space-x-1 px-3 py-1 text-[11px] font-medium rounded-full transition-all ${
                  userRole === 'teacher' ? 'bg-[#27272A] text-white shadow-sm font-bold' : 'text-[#71717A] hover:text-[#0A0A0A]'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>{isTeacherAuthenticated ? '교사 관리자' : '교사 로그인'}</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Row 2: PyScaffold 전용 수업 주제 셀렉트 단일 바 */}
      {mainModule === 'scaffold' && (
        <div className="border-t border-[#F4F4F5] bg-white">
          <div className="max-w-[1400px] mx-auto px-6 py-2 flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-[#71717A]" />
              <span className="eyebrow text-[#71717A]">수업 실습 주제:</span>
            </div>
            <select
              value={selectedAssignmentId}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
              className="bg-white border border-[#E4E4E7] rounded-full px-4 py-1.5 text-xs font-medium text-[#0A0A0A] focus:outline-none focus:border-[#0284C7] cursor-pointer max-w-full min-w-0 truncate flex-1"
            >
              {assignments.map(a => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Teacher Password Auth Modal */}
      {showTeacherAuthModal && (
        <div className="fixed inset-0 bg-[#0A0A0A]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl border border-[#E4E4E7] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#27272A] text-white flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#0A0A0A]">교사 관리자(Admin) 로그인</h3>
                <p className="text-xs text-[#71717A]">실시간 모니터링 및 고유키 관리는 교사 인증이 필요합니다.</p>
              </div>
            </div>

            <form onSubmit={handleTeacherAuthSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0A0A0A] block mb-1">교사 비밀번호 입력</label>
                <input
                  type="password"
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  placeholder="비밀번호 입력 (체험용: teacher1234 또는 admin)"
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-[#E4E4E7] focus:outline-none focus:border-[#0A0A0A] font-medium"
                />
                {authError && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">비밀번호가 올바르지 않습니다. (체험용: teacher1234)</p>
                )}
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTeacherAuthModal(false)}
                  className="flex-1 py-2.5 border border-[#E4E4E7] text-[#0A0A0A] text-xs font-bold rounded-xl hover:bg-[#F4F4F5]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#27272A] text-white text-xs font-bold rounded-xl hover:bg-[#3F3F46]"
                >
                  교사 인증 로그인
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </header>
  );
}
