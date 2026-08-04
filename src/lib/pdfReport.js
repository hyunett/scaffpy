import { jsPDF } from 'jspdf';

export function generateStudentReportPDF(student, rubric) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  let y = 50;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('Proof of AI - Self-Improvement Report', 50, y);
  y += 24;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Student Key: ${student.studentKey}   Name: ${student.name}   Generated: ${new Date().toISOString().slice(0, 10)}`, 50, y);
  y += 30;

  // Summary
  const latest = student.history[0];
  if (latest) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text('Latest Evaluation Summary', 50, y);
    y += 20;

    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const lines = [
      `Total Score: ${latest.totalScore}/100`,
      `Dependence Level: ${latest.dependenceLevel}`,
      `Topic: ${latest.topic}`,
      `Date: ${latest.date}`,
      `1. 질문 명확성: ${latest.scores.clarity}/25`,
      `2. 반복적 개선: ${latest.scores.refinement}/25`,
      `3. 비판적 검증: ${latest.scores.verification}/25`,
      `4. 주체적 활용: ${latest.scores.internalization}/25`
    ];
    lines.forEach(line => { doc.text(line, 50, y); y += 14; });

    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Feedback', 50, y); y += 14;
    doc.setFont('helvetica', 'normal');
    const feedbackLines = doc.splitTextToSize(latest.feedback, w - 100);
    doc.text(feedbackLines, 50, y); y += feedbackLines.length * 12 + 10;

    if (latest.teacherFeedback) {
      doc.setFont('helvetica', 'bold');
      doc.text('Teacher Comment', 50, y); y += 14;
      doc.setFont('helvetica', 'normal');
      const teacherLines = doc.splitTextToSize(latest.teacherFeedback, w - 100);
      doc.text(teacherLines, 50, y); y += teacherLines.length * 12 + 20;
    }
  }

  // History Timeline
  if (student.history.length > 0) {
    if (y > 700) { doc.addPage(); y = 50; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text('Score History Timeline', 50, y); y += 20;

    student.history.slice().reverse().forEach((h, idx) => {
      if (y > 780) { doc.addPage(); y = 50; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(59, 130, 246);
      doc.text(`#${idx + 1} - ${h.date} - ${h.totalScore}점`, 50, y); y += 14;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      const topicLine = doc.splitTextToSize(`Topic: ${h.topic}`, w - 100);
      doc.text(topicLine, 50, y); y += topicLine.length * 12 + 6;
      y += 8;
    });
  }

  // Footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`© 2026 Proof of AI · 자기주도 학습을 돕는 평가 도구 · Page ${p}/${totalPages}`, 50, doc.internal.pageSize.getHeight() - 24);
  }

  doc.save(`ProofOfAI_${student.studentKey}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
