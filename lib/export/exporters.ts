import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, UnderlineType } from 'docx';
import { GeneratedMCQ } from '../types/mcq.types';
import { format } from 'date-fns';

/**
 * Export MCQs to CSV format
 */
export function exportToCSV(mcqs: GeneratedMCQ[]): void {
  const data = mcqs.map(mcq => ({
    Chapter: mcq.chapter || '',
    Subtopic: mcq.subtopic || '',
    Topic: mcq.topic,
    Difficulty: mcq.difficulty,
    Question: cleanTextForExport(mcq.question),
    'Option A': cleanTextForExport(mcq.options.find(o => o.letter === 'A')?.text || ''),
    'Option B': cleanTextForExport(mcq.options.find(o => o.letter === 'B')?.text || ''),
    'Option C': cleanTextForExport(mcq.options.find(o => o.letter === 'C')?.text || ''),
    'Option D': cleanTextForExport(mcq.options.find(o => o.letter === 'D')?.text || ''),
    'Correct Answer': mcq.correctAnswer,
    Explanation: cleanTextForExport(mcq.explanation),
    References: mcq.references.join('; '),
    'Take Home Message': mcq.takeHomeMessage.join('; '),
    Hashtags: mcq.hashtags.join(', '),
    'Generated At': format(new Date(mcq.generatedAt), 'yyyy-MM-dd HH:mm:ss'),
    'AI Provider': mcq.aiProvider,
  }));

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const filename = `MCQs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.csv`;
  downloadBlob(blob, filename);
}

/**
 * Export MCQs to Excel format
 */
export function exportToExcel(mcqs: GeneratedMCQ[]): void {
  const data = mcqs.map(mcq => ({
    Chapter: mcq.chapter || '',
    Subtopic: mcq.subtopic || '',
    Topic: mcq.topic,
    Difficulty: mcq.difficulty,
    Question: cleanTextForExport(mcq.question),
    'Option A': cleanTextForExport(mcq.options.find(o => o.letter === 'A')?.text || ''),
    'Option B': cleanTextForExport(mcq.options.find(o => o.letter === 'B')?.text || ''),
    'Option C': cleanTextForExport(mcq.options.find(o => o.letter === 'C')?.text || ''),
    'Option D': cleanTextForExport(mcq.options.find(o => o.letter === 'D')?.text || ''),
    'Correct Answer': mcq.correctAnswer,
    Explanation: cleanTextForExport(mcq.explanation),
    References: mcq.references.join('; '),
    'Take Home Message': mcq.takeHomeMessage.join('; '),
    Hashtags: mcq.hashtags.join(', '),
    'Generated At': format(new Date(mcq.generatedAt), 'yyyy-MM-dd HH:mm:ss'),
    'AI Provider': mcq.aiProvider,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'MCQs');

  // Set column widths
  const colWidths = [
    { wch: 20 }, // Chapter
    { wch: 20 }, // Subtopic
    { wch: 25 }, // Topic
    { wch: 10 }, // Difficulty
    { wch: 60 }, // Question
    { wch: 40 }, // Option A
    { wch: 40 }, // Option B
    { wch: 40 }, // Option C
    { wch: 40 }, // Option D
    { wch: 5 },  // Correct Answer
    { wch: 60 }, // Explanation
    { wch: 40 }, // References
    { wch: 60 }, // Take Home Message
    { wch: 30 }, // Hashtags
    { wch: 20 }, // Generated At
    { wch: 10 }, // AI Provider
  ];
  worksheet['!cols'] = colWidths;

  const filename = `MCQs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

/**
 * Export MCQs to DOCX format
 */
export async function exportToDOCX(mcqs: GeneratedMCQ[], includeAnswers: boolean = true): Promise<void> {
  const sections: Paragraph[] = [];

  // Title page
  sections.push(
    new Paragraph({
      text: 'NEET-PG/INICET MCQs',
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      text: `Generated: ${format(new Date(), 'PPpp')}`,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      text: `Total Questions: ${mcqs.length}`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // MCQs
  mcqs.forEach((mcq, index) => {
    // Question header
    sections.push(
      new Paragraph({
        text: `Question ${index + 1}`,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 100 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: 'Topic: ', bold: true }),
          new TextRun(mcq.topic),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({ text: 'Difficulty: ', bold: true }),
          new TextRun(mcq.difficulty),
        ],
      })
    );

    if (mcq.chapter) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: 'Chapter: ', bold: true }),
            new TextRun(mcq.chapter),
          ],
        })
      );
    }

    if (mcq.subtopic) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: 'Subtopic: ', bold: true }),
            new TextRun(mcq.subtopic),
          ],
        })
      );
    }

    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: 'Hashtags: ', bold: true }),
          new TextRun(mcq.hashtags.join(', ')),
        ],
        spacing: { after: 200 },
      })
    );

    // Question text
    sections.push(
      new Paragraph({
        text: mcq.question,
        spacing: { after: 200 },
      })
    );

    // Options
    sections.push(
      new Paragraph({
        text: 'Options:',
        bold: true,
      })
    );

    mcq.options.forEach(option => {
      sections.push(
        new Paragraph({
          text: `${option.letter}) ${option.text}`,
          indent: { left: 400 },
        })
      );
    });

    if (includeAnswers) {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: 'Correct Answer: ', bold: true }),
            new TextRun({ text: mcq.correctAnswer, bold: true, color: '008000' }),
          ],
          spacing: { before: 200, after: 100 },
        })
      );

      // Explanation
      sections.push(
        new Paragraph({
          text: 'Explanation:',
          bold: true,
          spacing: { after: 100 },
        }),
        new Paragraph({
          text: mcq.explanation,
          spacing: { after: 200 },
        })
      );

      // Incorrect Options
      if (mcq.incorrectOptions && mcq.incorrectOptions.length > 0) {
        sections.push(
          new Paragraph({
            text: 'Incorrect Options Explanation:',
            bold: true,
            spacing: { after: 100 },
          })
        );

        mcq.incorrectOptions.forEach(opt => {
          sections.push(
            new Paragraph({
              children: [
                new TextRun({ text: `Option ${opt.letter}: `, bold: true, color: 'DC143C' }),
                new TextRun(opt.reason),
              ],
              indent: { left: 400 },
            })
          );
        });

        sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));
      }

      // References
      if (mcq.references.length > 0) {
        sections.push(
          new Paragraph({
            text: 'References:',
            bold: true,
            spacing: { after: 100 },
          })
        );

        mcq.references.forEach((ref, idx) => {
          sections.push(
            new Paragraph({
              text: `${idx + 1}. ${ref}`,
              indent: { left: 400 },
            })
          );
        });

        sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));
      }

      // Take Home Message
      if (mcq.takeHomeMessage.length > 0) {
        sections.push(
          new Paragraph({
            text: 'Take Home Message:',
            bold: true,
            spacing: { after: 100 },
          })
        );

        mcq.takeHomeMessage.forEach(msg => {
          sections.push(
            new Paragraph({
              text: `• ${msg}`,
              indent: { left: 400 },
            })
          );
        });

        sections.push(new Paragraph({ text: '', spacing: { after: 200 } }));
      }

      // Trap Element
      if (mcq.trapElement) {
        sections.push(
          new Paragraph({
            children: [
              new TextRun({ text: 'Trap Element: ', bold: true }),
              new TextRun(mcq.trapElement),
            ],
            spacing: { after: 200 },
          })
        );
      }
    }

    // Separator
    sections.push(
      new Paragraph({
        text: '─'.repeat(80),
        spacing: { before: 200, after: 300 },
      })
    );
  });

  // Create document
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections,
      },
    ],
  });

  // Generate and download
  const blob = await Packer.toBlob(doc);
  const filename = `MCQs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.docx`;
  downloadBlob(blob, filename);
}

/**
 * Export MCQs to PDF format
 */
export function exportToPDF(mcqs: GeneratedMCQ[], includeAnswers: boolean = true): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - 2 * margin;
  let y = margin;

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('NEET-PG/INICET MCQs', margin, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${format(new Date(), 'PPpp')}`, margin, y);
  doc.text(`Total Questions: ${mcqs.length}`, pageWidth - margin - 40, y);
  y += 10;

  // MCQs
  mcqs.forEach((mcq, index) => {
    // Check if we need a new page
    if (y > pageHeight - 40) {
      doc.addPage();
      y = margin;
    }

    // Question number and topic
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    const questionHeader = `Question ${index + 1}: ${mcq.topic}`;
    doc.text(questionHeader, margin, y);
    y += 7;

    // Difficulty and hashtags
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text(`Difficulty: ${mcq.difficulty}`, margin, y);
    y += 5;

    // Question text
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const questionLines = doc.splitTextToSize(mcq.question, maxWidth);
    doc.text(questionLines, margin, y);
    y += questionLines.length * 5 + 3;

    // Options
    mcq.options.forEach(option => {
      const optionText = `${option.letter}) ${option.text}`;
      const optionLines = doc.splitTextToSize(optionText, maxWidth - 5);
      doc.text(optionLines, margin + 5, y);
      y += optionLines.length * 5 + 2;
    });

    if (includeAnswers) {
      y += 3;

      // Correct answer
      doc.setFont('helvetica', 'bold');
      doc.text(`Correct Answer: ${mcq.correctAnswer}`, margin, y);
      y += 7;

      // Explanation
      doc.setFont('helvetica', 'normal');
      doc.text('Explanation:', margin, y);
      y += 5;
      const explanationLines = doc.splitTextToSize(mcq.explanation, maxWidth - 5);
      doc.text(explanationLines, margin + 5, y);
      y += explanationLines.length * 5 + 3;

      // Take home message
      if (mcq.takeHomeMessage.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text('Take Home Message:', margin, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        mcq.takeHomeMessage.forEach(msg => {
          const msgLines = doc.splitTextToSize(`• ${msg}`, maxWidth - 5);
          doc.text(msgLines, margin + 5, y);
          y += msgLines.length * 5 + 2;
        });
      }
    }

    // Separator
    y += 5;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 10;
  });

  const filename = `MCQs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.pdf`;
  doc.save(filename);
}

/**
 * Export MCQs to plain text format
 */
export function exportToText(mcqs: GeneratedMCQ[], includeAnswers: boolean = true): void {
  let content = `NEET-PG/INICET MCQs\n`;
  content += `Generated: ${format(new Date(), 'PPpp')}\n`;
  content += `Total Questions: ${mcqs.length}\n`;
  content += `${'='.repeat(80)}\n\n`;

  mcqs.forEach((mcq, index) => {
    content += `Question ${index + 1}\n`;
    content += `Topic: ${mcq.topic}\n`;
    content += `Difficulty: ${mcq.difficulty}\n`;
    if (mcq.chapter) content += `Chapter: ${mcq.chapter}\n`;
    if (mcq.subtopic) content += `Subtopic: ${mcq.subtopic}\n`;
    content += `Hashtags: ${mcq.hashtags.join(', ')}\n\n`;

    content += `${mcq.question}\n\n`;

    content += `Options:\n`;
    mcq.options.forEach(option => {
      content += `${option.letter}) ${option.text}\n`;
    });
    content += '\n';

    if (includeAnswers) {
      content += `Correct Answer: ${mcq.correctAnswer}\n\n`;
      content += `Explanation:\n${mcq.explanation}\n\n`;

      if (mcq.references.length > 0) {
        content += `References:\n`;
        mcq.references.forEach((ref, idx) => {
          content += `${idx + 1}. ${ref}\n`;
        });
        content += '\n';
      }

      if (mcq.takeHomeMessage.length > 0) {
        content += `Take Home Message:\n`;
        mcq.takeHomeMessage.forEach(msg => {
          content += `• ${msg}\n`;
        });
        content += '\n';
      }

      if (mcq.trapElement) {
        content += `Trap Element: ${mcq.trapElement}\n\n`;
      }
    }

    content += `${'-'.repeat(80)}\n\n`;
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
  const filename = `MCQs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.txt`;
  downloadBlob(blob, filename);
}

/**
 * Clean text for export (remove extra whitespace, line breaks)
 */
function cleanTextForExport(text: string): string {
  return text
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Helper function to download a blob
 */
function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy MCQs to clipboard
 */
export async function copyToClipboard(mcqs: GeneratedMCQ[], includeAnswers: boolean = true): Promise<void> {
  let content = '';

  mcqs.forEach((mcq, index) => {
    if (index > 0) content += '\n---\n\n';

    content += `Topic: ${mcq.topic}\n`;
    content += `Difficulty: ${mcq.difficulty}\n\n`;
    content += `${mcq.question}\n\n`;

    content += `Options:\n`;
    mcq.options.forEach(option => {
      content += `${option.letter}) ${option.text}\n`;
    });

    if (includeAnswers) {
      content += `\nCorrect Answer: ${mcq.correctAnswer}\n`;
      content += `\nExplanation: ${mcq.explanation}\n`;

      if (mcq.takeHomeMessage.length > 0) {
        content += `\nTake Home Message:\n`;
        mcq.takeHomeMessage.forEach(msg => {
          content += `• ${msg}\n`;
        });
      }
    }
  });

  await navigator.clipboard.writeText(content);
}
