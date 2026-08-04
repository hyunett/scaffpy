import React, { useState } from 'react';
import { Download, AlertTriangle, Award, BarChart2, CheckCircle2 } from 'lucide-react';
import { MOCK_ANALYTICS } from '../data/mockData';

export default function AnalyticsReport({ students }) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'stu-1');
  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "학생이름,진도율,제출여부,힌트사용단계,외부접속감지,최종점수\n"
      + students.map(s => `${s.name},${s.progress}%,${s.submitted ? '제출' : '미제출'},${s.hintLevelUsed}단계,${s.externalAccess ? '유' : '무'},${s.score}점`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "PyScaffold_AI_수업_사후평가_리포트.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6 bg-white text-[#0A0A0A]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
        <div>
          <span className="eyebrow text-[#71717A] bg-[#F4F4F5] px-3 py-1 rounded-full border border-[#E4E4E7]">
            사후 평가 데이터
          </span>
          <h1 className="text-2xl font-bold text-[#0A0A0A] mt-2 tracking-tight">
            수업 사후 평가 & 오답 구간 데이터 분석 리포트
          </h1>
          <p className="text-xs text-[#71717A] font-medium mt-0.5">
            학생들이 어떤 실생활 AI 알고리즘 파트에서 막혀 힌트를 이용했는지, 반복 오답과 역량을 확인하세요.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-full text-xs font-bold flex items-center space-x-2 shadow-xs transition-all"
        >
          <Download className="w-4 h-4" />
          <span>평가 데이터 CSV 리포트 다운로드</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Heatmap (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAFAFA] p-5 rounded-2xl border border-[#E4E4E7] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-[#F4F4F5] text-[#71717A] rounded-xl border border-[#E4E4E7]">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0A0A0A]">오답 집중 발생 구간 히트맵</h3>
                <p className="text-[11px] text-[#71717A]">학급 전체 학생들이 공통적으로 에러를 겪은 파이썬 로직</p>
              </div>
            </div>
            <span className="eyebrow text-[10px] font-bold text-[#0A0A0A] bg-white px-3 py-1 rounded-full border border-[#E4E4E7]">
              ERR AVG 38.8%
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {MOCK_ANALYTICS.difficultBlanks.map((item, idx) => (
              <div key={idx} className="bg-white p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A0A0A]">{item.name}</span>
                  <div className="flex items-center space-x-3 text-[11px]">
                    <span className="text-[#71717A] font-medium">평균 힌트 이용: <strong className="text-[#0A0A0A]">{item.avgHintStage}단계</strong></span>
                    <span className="font-bold text-[#0A0A0A] bg-[#F4F4F5] px-2.5 py-0.5 rounded-full border border-[#E4E4E7]">오답률 {item.errRate}%</span>
                  </div>
                </div>

                <div className="w-full h-2.5 bg-[#F4F4F5] rounded-full overflow-hidden border border-[#E4E4E7]">
                  <div
                    className="h-full bg-[#27272A] rounded-full transition-all duration-1000"
                    style={{ width: `${item.errRate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hint Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAFAFA] p-5 rounded-2xl border border-[#E4E4E7] space-y-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-[#F4F4F5] text-[#71717A] rounded-xl border border-[#E4E4E7]">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A0A0A]">스캐폴딩 힌트 단계별 사용 비중</h3>
              <p className="text-[11px] text-[#71717A]">학생들이 정답 도달까지 활용한 힌트 수준 분포</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {MOCK_ANALYTICS.hintDistribution.map((h, idx) => (
              <div key={idx} className="bg-white p-3.5 rounded-xl border border-[#E4E4E7] flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#0A0A0A]">{h.level}</span>
                  <p className="text-[10px] text-[#71717A] font-medium mt-0.5">총 {h.count}회 도달 요청됨</p>
                </div>
                <div className="text-right">
                  <span className="eyebrow text-xs font-bold text-[#0A0A0A] bg-[#F4F4F5] px-3 py-1 rounded-full border border-[#E4E4E7]">{h.percentage}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white rounded-xl border border-[#E4E4E7] text-[11px] text-[#52525B] leading-relaxed font-medium">
            <strong className="text-[#0A0A0A]">교사 총평 인사이트:</strong> 전체 학생의 83%가 1~2단계 힌트만으로 실생활 AI 코드를 복습하여 스스로 해결했습니다.
          </div>
        </div>

      </div>

      {/* Individual Student Analysis */}
      <div className="bg-[#FAFAFA] p-5 rounded-2xl border border-[#E4E4E7] space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E4E4E7]">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-[#71717A]" />
            <h3 className="text-lg font-bold text-[#0A0A0A]">개별 학생 AI 실습 역량 상세 분석</h3>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-xs font-bold text-[#0A0A0A]">학생 선택:</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="px-3.5 py-1.5 text-xs rounded-full border border-[#E4E4E7] bg-white font-bold text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A]"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.submitted ? '제출 완료' : '실습 중'})</option>
              ))}
            </select>
          </div>
        </div>

        {selectedStudent && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            
            <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-[#E4E4E7] space-y-3">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{selectedStudent.avatar}</span>
                <div>
                  <h4 className="font-bold text-sm text-[#0A0A0A]">{selectedStudent.name}</h4>
                  <span className="text-[11px] text-[#71717A] font-medium">AI 실습 종합 평가 점수</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E4E4E7]">
                <div className="text-3xl font-bold text-[#0A0A0A]">
                  {selectedStudent.score}점 <span className="text-xs text-[#71717A] font-bold">/ 100점</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#52525B] pt-2 font-medium">
                <div className="flex justify-between">
                  <span>진도율:</span>
                  <strong className="text-[#0A0A0A] font-bold">{selectedStudent.progress}%</strong>
                </div>
                <div className="flex justify-between">
                  <span>힌트 최대 도달 단계:</span>
                  <strong className="text-[#0A0A0A] font-bold">{selectedStudent.hintLevelUsed}단계 사용</strong>
                </div>
                <div className="flex justify-between">
                  <span>외부 사이트 이탈 이력:</span>
                  <strong className={selectedStudent.externalAccess ? 'text-[#0A0A0A] bg-[#FEF2F2] px-2 rounded-full border border-red-200 font-bold' : 'text-[#0A0A0A] bg-[#FAFAFA] px-2 rounded-full border border-[#E4E4E7] font-bold'}>
                    {selectedStudent.externalAccess ? '유 (감지됨)' : '무 (클린)'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="md:col-span-8 bg-white p-5 rounded-2xl border border-[#E4E4E7] space-y-3">
              <h4 className="eyebrow text-xs font-bold text-[#71717A]">
                5대 AI 실습 역량 지표
              </h4>

              <div className="space-y-3">
                {MOCK_ANALYTICS.competencyScores.map((c, idx) => {
                  const userScore = Math.min(100, Math.max(50, c.score + (selectedStudent.score - 80)));

                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#0A0A0A]">{c.category}</span>
                        <span className="font-bold text-[#0A0A0A]">{userScore}점</span>
                      </div>
                      <div className="w-full h-2.5 bg-[#F4F4F5] rounded-full overflow-hidden border border-[#E4E4E7]">
                        <div
                          className="h-full bg-[#27272A] rounded-full"
                          style={{ width: `${userScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
