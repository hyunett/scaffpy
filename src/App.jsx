import React, { useState } from 'react';
import Navbar from './components/Navbar';
import StudentWorkspace from './components/StudentWorkspace';
import TeacherMonitoring from './components/TeacherMonitoring';
import ContentEditor from './components/ContentEditor';
import AnalyticsReport from './components/AnalyticsReport';
import ProofOfAI from './components/ProofOfAI';
import ProofTeacherDashboard from './components/ProofTeacherDashboard';

import { INITIAL_ASSIGNMENTS, INITIAL_STUDENTS } from './data/mockData';
import { INITIAL_PROOF_STUDENTS, DEFAULT_RUBRIC } from './data/proofMockData';

export default function App() {
  const [mainModule, setMainModule] = useState('scaffold'); // scaffold, proof
  const [activeTab, setActiveTab] = useState('student'); // student, monitoring, editor, analytics, proof_student, proof_teacher
  const [userRole, setUserRole] = useState('student'); // student, teacher

  // 교사 비밀번호 인증 상태
  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState(false);

  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(INITIAL_ASSIGNMENTS[0].id);
  const [students, setStudents] = useState(INITIAL_STUDENTS);

  // Proof of AI 학생 고유키별 히스토리 데이터 상태
  const [proofStudents, setProofStudents] = useState(INITIAL_PROOF_STUDENTS);

  // 교사 커스텀 루브릭 설계 상태
  const [currentRubric, setCurrentRubric] = useState(DEFAULT_RUBRIC);

  const handleStudentStateChange = ({ inputs, hintStage, externalAccess }) => {
    setStudents(prev => prev.map(s => {
      if (s.id === 'stu-1') {
        const filledCount = Object.values(inputs).filter(v => v.trim() !== '').length;
        const progress = Math.round((filledCount / 3) * 100);
        const maxStage = Math.max(...Object.values(hintStage), 0);

        return {
          ...s,
          progress: progress,
          hintLevelUsed: maxStage,
          externalAccess: externalAccess,
          status: externalAccess ? 'warning_ai' : 'active',
          codeSnippet: `X = df.drop(columns=['${inputs.FILL_IN_1 || '...'}'])\ntrain_test_split(${inputs.FILL_IN_2 || '...'})\nmodel = ${inputs.FILL_IN_3 || '...'}`
        };
      }
      return s;
    }));
  };

  const handleDeployAssignment = (newAssignment) => {
    setAssignments(prev => [newAssignment, ...prev]);
    setSelectedAssignmentId(newAssignment.id);
  };

  const handleShareScreen = () => {};

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A0A0A]">
      
      {/* Top Navbar with Module Switcher */}
      <Navbar
        mainModule={mainModule}
        setMainModule={setMainModule}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        assignments={assignments}
        selectedAssignmentId={selectedAssignmentId}
        setSelectedAssignmentId={setSelectedAssignmentId}
        isTeacherAuthenticated={isTeacherAuthenticated}
        setIsTeacherAuthenticated={setIsTeacherAuthenticated}
      />

      {/* Main View */}
      <main className="flex-1">
        {mainModule === 'scaffold' && (
          <>
            {activeTab === 'student' && (
              <StudentWorkspace
                assignments={assignments}
                selectedAssignmentId={selectedAssignmentId}
                setSelectedAssignmentId={setSelectedAssignmentId}
                onStudentStateChange={handleStudentStateChange}
              />
            )}

            {activeTab === 'monitoring' && (
              <TeacherMonitoring
                students={students}
                onShareScreen={handleShareScreen}
                assignments={assignments}
                selectedAssignmentId={selectedAssignmentId}
                setSelectedAssignmentId={setSelectedAssignmentId}
              />
            )}

            {activeTab === 'editor' && (
              <ContentEditor
                onDeployAssignment={handleDeployAssignment}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsReport
                students={students}
              />
            )}
          </>
        )}

        {mainModule === 'proof' && (
          <>
            {(activeTab === 'proof_student' || activeTab === 'student') && (
              <ProofOfAI
                proofStudents={proofStudents}
                setProofStudents={setProofStudents}
                currentRubric={currentRubric}
              />
            )}

            {(activeTab === 'proof_teacher' || activeTab === 'monitoring') && (
              <ProofTeacherDashboard
                proofStudents={proofStudents}
                setProofStudents={setProofStudents}
                currentRubric={currentRubric}
                setCurrentRubric={setCurrentRubric}
              />
            )}
          </>
        )}
      </main>

    </div>
  );
}
