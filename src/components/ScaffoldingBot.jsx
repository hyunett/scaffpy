import React, { useState, useEffect, useRef } from 'react';
import { Lightbulb, ChevronRight, Send } from 'lucide-react';
import { askGeminiTutor } from '../lib/gemini';

export default function ScaffoldingBot({ assignment, code, onHintUsed, currentHintStage }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: `안녕하세요. AI 실습 스캐폴더입니다.\n'${assignment.title}' 실습을 진행하며 도움이 필요할 때 언제든 질문하세요. 정답을 바로 알려주기보다 원리를 스스로 파악하도록 3단계 힌트를 제공합니다.`,
      stage: null,
      timestamp: '실습 시작'
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [selectedBlank, setSelectedBlank] = useState(assignment.blanks[0]?.id || 'FILL_IN_1');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const activeBlankObj = assignment.blanks.find(b => b.id === selectedBlank) || assignment.blanks[0];
  const currentStageForBlank = currentHintStage[selectedBlank] || 0;

  // 메시지가 추가될 때 자동 스크롤
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isChatLoading]);

  const appendMessage = (msg) => {
    setMessages(prev => [...prev, { ...msg, id: Date.now() + Math.random(), timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
  };

  const requestNextHint = () => {
    if (!activeBlankObj) return;

    const nextStage = currentStageForBlank + 1;
    if (nextStage > 3) {
      appendMessage({
        sender: 'ai',
        text: `[${activeBlankObj.label}] 항목에 대한 힌트는 3단계까지 모두 안내되었습니다. 핵심 정답 키워드는 '${activeBlankObj.answer}'입니다. 코드 구문 및 대소문자를 재확인해 보세요.`,
        stage: 3
      });
      return;
    }

    const hintContent = activeBlankObj.hints[nextStage - 1];
    onHintUsed(selectedBlank, nextStage);

    let stageBadge = '';
    if (nextStage === 1) stageBadge = '1단계: 개념 힌트';
    if (nextStage === 2) stageBadge = '2단계: 문법 & 구조 힌트';
    if (nextStage === 3) stageBadge = '3단계: 의세코드 및 예시';

    appendMessage({ sender: 'user', text: `[${activeBlankObj.label}] 빈칸에 대한 ${nextStage}단계 힌트를 요청합니다.` });
    appendMessage({
      sender: 'ai',
      text: hintContent,
      stage: nextStage,
      blankLabel: activeBlankObj.label,
      stageBadge: stageBadge
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputQuestion.trim() || isChatLoading) return;

    const userText = inputQuestion;
    setInputQuestion('');
    setChatError(null);
    appendMessage({ sender: 'user', text: userText });

    setIsChatLoading(true);

    try {
      const reply = await askGeminiTutor(userText, {
        assignment,
        userInputs: code,
        currentHintStage,
        hintLevel: currentStageForBlank
      });
      appendMessage({ sender: 'ai', text: reply });
    } catch (err) {
      console.error(err);
      setChatError(err.message || 'Gemini API 호출 중 오류가 발생했습니다.');
      appendMessage({
        sender: 'ai',
        text: '죄송해요. 잠시 응답이 어렵네요. 잠시 후 다시 시도해 주세요. (API 키 또는 네트워크 상태를 확인해 보세요.)'
      });
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-[#E4E4E7]">

      {/* Bot Header */}
      <div className="p-4 border-b border-[#E4E4E7] bg-white flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-md bg-[#0A0A0A] text-white flex items-center justify-center">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#0A0A0A]">AI 스캐폴딩 힌트 챗봇</h3>
            <p className="text-[11px] text-[#71717A]">단계별 스스로 해결 가이드</p>
          </div>
        </div>
        <span className="eyebrow bg-[#F4F4F5] text-[#0A0A0A] px-2.5 py-1 rounded-md">
          SCAFFOLD
        </span>
      </div>

      {/* Target Blank Selector */}
      <div className="p-3.5 bg-[#FAFAFA] border-b border-[#E4E4E7] space-y-2.5">
        <div className="text-xs font-medium text-[#0A0A0A] flex items-center justify-between">
          <span>도움이 필요한 빈칸 선택</span>
          <span className="eyebrow text-[#71717A]">
            STAGE {currentStageForBlank}/3
          </span>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {assignment.blanks.map((b) => {
            const stage = currentHintStage[b.id] || 0;
            const isSelected = selectedBlank === b.id;

            return (
              <button
                key={b.id}
                onClick={() => setSelectedBlank(b.id)}
                className={`flex items-center justify-between px-3 py-2 rounded-md text-xs transition-all text-left border ${
                  isSelected
                    ? 'bg-white border-[#0A0A0A] text-[#0A0A0A] font-semibold'
                    : 'bg-white border-[#E4E4E7] text-[#52525B] hover:bg-[#F4F4F5]'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F4F4F5] text-[#0A0A0A] font-semibold">
                    {b.id}
                  </span>
                  <span className="font-medium">{b.label}</span>
                </div>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`w-2 h-2 rounded-full ${
                        stage >= step ? 'bg-[#0A0A0A]' : 'bg-[#E4E4E7]'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={requestNextHint}
          disabled={currentStageForBlank >= 3}
          className={`w-full py-2.5 px-3 rounded-md text-xs font-medium flex items-center justify-center space-x-1.5 transition-all ${
            currentStageForBlank >= 3
              ? 'bg-[#F4F4F5] text-[#A1A1AA] cursor-not-allowed'
              : 'bg-[#27272A] hover:bg-[#3F3F46] text-white'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>
            {currentStageForBlank === 0 && `1단계 (개념 힌트) 받기`}
            {currentStageForBlank === 1 && `2단계 (구조/파라미터 힌트) 받기`}
            {currentStageForBlank === 2 && `3단계 (의세코드/예시 힌트) 받기`}
            {currentStageForBlank >= 3 && `모든 힌트 확인 완료`}
          </span>
        </button>
      </div>

      {/* Messages Stream (스크롤 자동) */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
        style={{ scrollBehavior: 'smooth' }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] p-3 rounded-xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#0A0A0A] text-white rounded-br-sm'
                  : 'bg-[#F4F4F5] text-[#0A0A0A] border border-[#E4E4E7] rounded-bl-sm font-medium'
              }`}
            >
              {msg.stageBadge && (
                <div className="mb-1.5 eyebrow bg-white text-[#0A0A0A] border border-[#E4E4E7]">
                  {msg.stageBadge} ({msg.blankLabel})
                </div>
              )}
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
            <span className="text-[10px] text-[#A1A1AA] mt-1 px-1 font-medium">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isChatLoading && (
          <div className="flex items-start">
            <div className="bg-[#F4F4F5] border border-[#E4E4E7] text-[#0A0A0A] rounded-xl rounded-bl-sm p-3 text-xs flex items-center space-x-1.5">
              <div className="w-1.5 h-1.5 bg-[#0A0A0A] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-[#0A0A0A] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-[#0A0A0A] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="text-[#71717A] font-medium">Gemini 생각 중...</span>
            </div>
          </div>
        )}

        {chatError && (
          <div className="bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525B] p-2.5 rounded-md text-[11px] font-medium">
            ⚠ {chatError}
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-[#E4E4E7] bg-white flex items-center space-x-2">
        <input
          ref={inputRef}
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder="챗봇에게 자유롭게 질문해 보세요..."
          className="flex-1 px-3.5 py-2.5 text-xs rounded-full bg-white border border-[#E4E4E7] focus:outline-none focus:border-[#0A0A0A] text-[#0A0A0A] placeholder-[#A1A1AA] font-medium transition-colors"
        />
        <button
          type="submit"
          disabled={isChatLoading}
           className="p-2.5 rounded-full bg-[#27272A] text-white hover:bg-[#3F3F46] transition-colors disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}
