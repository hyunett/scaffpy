import React, { useState } from 'react';
import { Plus, Send, Check, Code } from 'lucide-react';

export default function ContentEditor({ onDeployAssignment }) {
  const [assignmentTitle, setAssignmentTitle] = useState('5. 자율주행 전기차 배터리 잔량 예측 AI');
  const [category, setCategory] = useState('머신러닝 / 회귀 (Regression)');
  const [dataNotice, setDataNotice] = useState('ev_battery_data.csv (1,000 샘플)');
  const [code, setCode] = useState(`# [PyScaffold AI] 자율주행 전기차 잔여 주행거리 예측 실습
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression

# 1. 차량 센서 데이터 로드
data = pd.read_csv('ev_battery_data.csv')

# 2. 특성 및 배터리 수명 타겟 분리
X = data.drop(columns=['[빈칸1]'])
y = data['remaining_km']

# 3. 학습 및 검증 데이터 분할
X_train, X_test, y_train, y_test = [빈칸2](X, y, test_size=0.2)

# 4. 선형 회귀 모델 학습
model = [빈칸3]()
model.fit(X_train, y_train)

print("전기차 잔여 주행거리 예측 모델 학습 완료!")
`);

  const [blanks, setBlanks] = useState([
    {
      id: "빈칸1",
      label: "타겟 주행거리 컬럼 레이블 (remaining_km)",
      answer: "remaining_km",
      hints: [
        "1단계 개념: 예측 대상인 주행거리 'remaining_km' 컬럼을 drop 해야 합니다.",
        "2단계 구조: df.drop(columns=['remaining_km'])",
        "3단계 의세코드: 'remaining_km'"
      ]
    },
    {
      id: "빈칸2",
      label: "데이터셋 분할 함수",
      answer: "train_test_split",
      hints: [
        "1단계 개념: scikit-learn 분할 함수를 이용하세요.",
        "2단계 구조: train_test_split 사용",
        "3단계 의세코드: train_test_split"
      ]
    },
    {
      id: "빈칸3",
      label: "선형 회귀 모델 생성자",
      answer: "LinearRegression",
      hints: [
        "1단계 개념: LinearRegression 모델을 만드세요.",
        "2단계 구조: LinearRegression()",
        "3단계 의세코드: LinearRegression"
      ]
    }
  ]);

  const [isDeployed, setIsDeployed] = useState(false);

  const handleAddBlank = () => {
    const nextNum = blanks.length + 1;
    const newBlankId = `빈칸${nextNum}`;
    setBlanks([
      ...blanks,
      {
        id: newBlankId,
        label: `빈칸 ${nextNum}`,
        answer: "",
        hints: ["1단계 개념 힌트 작성", "2단계 구조 힌트 작성", "3단계 의세코드 힌트 작성"]
      }
    ]);
  };

  const handleDeploy = () => {
    const newAssignment = {
      id: `assignment-${Date.now()}`,
      title: assignmentTitle,
      type: "regression",
      category: category,
      description: "교사가 직접 작성한 맞춤형 파이썬 AI 실습 스켈레톤 코드 과제입니다.",
      dataNotice: dataNotice,
      skeletonCode: code,
      blanks: blanks
    };

    if (onDeployAssignment) {
      onDeployAssignment(newAssignment);
    }

    setIsDeployed(true);
    setTimeout(() => setIsDeployed(false), 3000);
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto space-y-6 bg-[#ffffff]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#e6e6e6]">
        <div>
          <span className="eyebrow text-[10px] font-bold text-[#000000] uppercase tracking-wider bg-[#dceeb1] px-3 py-1 rounded-full border border-[#000000]/10">
            CONTENT EDITOR
          </span>
          <h1 className="text-2xl font-black text-[#000000] mt-2 tracking-tight">
            파이썬 AI 스켈레톤 코드 제작 & 실시간 배부
          </h1>
          <p className="text-xs text-[#000000]/60 font-medium mt-0.5">
            전체 알고리즘 구조는 미리 구성하고, 학생들이 채울 빈칸과 3단계 힌트를 설정하세요.
          </p>
        </div>

        <button
          onClick={handleDeploy}
          className="px-5 py-2.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-full text-xs font-bold flex items-center space-x-2 shadow-xs transition-all"
        >
          <Send className="w-4 h-4" />
          <span>전체 학생에게 실습 배부하기</span>
        </button>
      </div>

      {isDeployed && (
        <div className="p-4 bg-[#c8e6cd] text-[#000000] rounded-3xl border border-[#000000]/10 flex items-center space-x-2 text-xs font-bold animate-bounce shadow-xs">
          <Check className="w-4 h-4" />
          <span>새 스켈레톤 코드 실습 과제가 모든 학생의 화면 및 메뉴바 주제에 실시간 배부되었습니다.</span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="bg-[#f7f7f5] p-5 rounded-3xl border border-[#e6e6e6] space-y-3">
            <h3 className="text-xs font-bold text-[#000000] uppercase">과제 기본 정보 설정</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[#000000]">실습 제목</label>
                <input
                  type="text"
                  value={assignmentTitle}
                  onChange={(e) => setAssignmentTitle(e.target.value)}
                  className="w-full mt-1.5 px-4 py-2 text-xs rounded-full border border-[#e6e6e6] bg-[#ffffff] text-[#000000] font-medium"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#000000]">분류 / 카테고리</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-1.5 px-4 py-2 text-xs rounded-full border border-[#e6e6e6] bg-[#ffffff] text-[#000000] font-medium"
                />
              </div>
            </div>
          </div>

          {/* Skeleton Python Code Area */}
          <div className="bg-[#1f1d3d] rounded-3xl border border-[#ffffff]/10 overflow-hidden">
            <div className="p-4 bg-[#000000]/30 border-b border-[#ffffff]/10 flex items-center justify-between text-[#ffffff] text-xs">
              <span className="font-mono text-[#dceeb1] font-bold flex items-center gap-1.5">
                <Code className="w-4 h-4 text-[#c5b0f4]" />
                스켈레톤 파이썬 코드 편집기 (`[빈칸N]`으로 지정)
              </span>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={16}
              className="w-full p-5 bg-[#1f1d3d] text-[#ffffff] font-mono text-xs leading-relaxed focus:outline-none border-none resize-none"
            />
          </div>

        </div>

        {/* Right Side (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#000000]">
              빈칸별 3단계 스캐폴딩 힌트 설정 ({blanks.length}개)
            </h3>

            <button
              onClick={handleAddBlank}
              className="px-3.5 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-[#ffffff] text-xs rounded-full font-bold flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>빈칸 추가</span>
            </button>
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {blanks.map((b, idx) => (
              <div key={b.id} className="bg-[#f7f7f5] p-4 rounded-3xl border border-[#e6e6e6] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="eyebrow-label text-xs font-bold px-2.5 py-0.5 bg-[#c5b0f4] text-[#000000] rounded-full border border-[#000000]/10">
                    {b.id}
                  </span>
                  <span className="eyebrow-label text-[10px] text-[#000000]/50 font-bold">KEY</span>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#000000]">빈칸 설명 / 이름</label>
                  <input
                    type="text"
                    value={b.label}
                    onChange={(e) => {
                      const updated = [...blanks];
                      updated[idx].label = e.target.value;
                      setBlanks(updated);
                    }}
                    className="w-full mt-1 px-3.5 py-1.5 text-xs rounded-full border border-[#e6e6e6] bg-[#ffffff] font-medium"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#000000]">정답 (Answer)</label>
                  <input
                    type="text"
                    value={b.answer}
                    onChange={(e) => {
                      const updated = [...blanks];
                      updated[idx].answer = e.target.value;
                      setBlanks(updated);
                    }}
                    className="w-full mt-1 px-3.5 py-1.5 text-xs rounded-full border border-[#e6e6e6] bg-[#ffffff] font-mono text-[#000000] font-bold"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#e6e6e6]">
                  <span className="eyebrow-label text-[10px] font-bold text-[#000000]">HINT STAGES</span>
                  
                  <input
                    type="text"
                    placeholder="1단계 (개념 힌트)"
                    value={b.hints[0] || ''}
                    onChange={(e) => {
                      const updated = [...blanks];
                      updated[idx].hints[0] = e.target.value;
                      setBlanks(updated);
                    }}
                    className="w-full px-3.5 py-1.5 text-[11px] rounded-full border border-[#e6e6e6] bg-[#ffffff] font-medium"
                  />

                  <input
                    type="text"
                    placeholder="2단계 (구조/파라미터 힌트)"
                    value={b.hints[1] || ''}
                    onChange={(e) => {
                      const updated = [...blanks];
                      updated[idx].hints[1] = e.target.value;
                      setBlanks(updated);
                    }}
                    className="w-full px-3.5 py-1.5 text-[11px] rounded-full border border-[#e6e6e6] bg-[#ffffff] font-medium"
                  />

                  <input
                    type="text"
                    placeholder="3단계 (의세코드/예시 힌트)"
                    value={b.hints[2] || ''}
                    onChange={(e) => {
                      const updated = [...blanks];
                      updated[idx].hints[2] = e.target.value;
                      setBlanks(updated);
                    }}
                    className="w-full px-3.5 py-1.5 text-[11px] rounded-full border border-[#e6e6e6] bg-[#ffffff] font-medium"
                  />
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
