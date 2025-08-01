import PptxGenJS from "pptxgenjs";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import archiver from "archiver";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import type { CaseStudy } from "@shared/schema";

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);

export async function exportToPowerPoint(data: CaseStudy & { slideContent?: Array<{
  title: string;
  content: string;
  bulletPoints?: string[];
}> }): Promise<Buffer> {
  const pptx = new PptxGenJS();
  
  // Title slide
  const titleSlide = pptx.addSlide();
  titleSlide.addText(data.title, {
    x: 1,
    y: 1.5,
    w: 8,
    h: 1.5,
    fontSize: 32,
    bold: true,
    color: "2F4F4F",
    align: "center"
  });
  
  titleSlide.addText(`${data.company} | ${data.author}`, {
    x: 1,
    y: 3,
    w: 8,
    h: 0.5,
    fontSize: 18,
    color: "666666",
    align: "center"
  });

  titleSlide.addText(data.date, {
    x: 1,
    y: 3.7,
    w: 8,
    h: 0.5,
    fontSize: 14,
    color: "999999",
    align: "center"
  });

  // Content slides
  if (data.slideContent) {
    for (const slideData of data.slideContent) {
      const slide = pptx.addSlide();
      
      // Section title
      slide.addText(slideData.title, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 1,
        fontSize: 24,
        bold: true,
        color: "2F4F4F"
      });
      
      // Section content
      if (slideData.content) {
        slide.addText(slideData.content, {
          x: 0.5,
          y: 1.8,
          w: 9,
          h: 2.5,
          fontSize: 16,
          color: "333333",
          valign: "top",
          wrap: true
        });
      }
      
      // Bullet points
      if (slideData.bulletPoints && slideData.bulletPoints.length > 0) {
        const bulletText = slideData.bulletPoints.map(point => `• ${point}`).join('\n');
        slide.addText(bulletText, {
          x: 0.5,
          y: 4.5,
          w: 9,
          h: 2.5,
          fontSize: 14,
          color: "555555",
          valign: "top"
        });
      }
    }
  }

  // Summary slide
  const summarySlide = pptx.addSlide();
  summarySlide.addText("Summary & Next Steps", {
    x: 1,
    y: 0.5,
    w: 8,
    h: 1,
    fontSize: 28,
    bold: true,
    color: "2F4F4F",
    align: "center"
  });

  const keyPoints = [
    "✓ Successfully implemented solution",
    "✓ Achieved measurable results", 
    "✓ Demonstrated clear ROI",
    "→ Ready to scale similar implementations"
  ];

  keyPoints.forEach((point, index) => {
    summarySlide.addText(point, {
      x: 1.5,
      y: 2.5 + (index * 0.6),
      w: 7,
      h: 0.5,
      fontSize: 16,
      color: "333333"
    });
  });

  return Buffer.from(await pptx.write("base64"), "base64");
}

export async function exportToPDF(caseStudy: CaseStudy): Promise<Buffer> {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  let yPosition = margin;

  // Helper function to add text with word wrapping
  const addWrappedText = (text: string, fontSize: number = 12, isBold: boolean = false) => {
    pdf.setFontSize(fontSize);
    if (isBold) pdf.setFont("helvetica", "bold");
    else pdf.setFont("helvetica", "normal");
    
    const lines = pdf.splitTextToSize(text, pageWidth - 2 * margin);
    
    lines.forEach((line: string) => {
      if (yPosition > pdf.internal.pageSize.getHeight() - margin) {
        pdf.addPage();
        yPosition = margin;
      }
      pdf.text(line, margin, yPosition);
      yPosition += fontSize * 0.6;
    });
    
    yPosition += 5; // Extra spacing
  };

  // Title page
  pdf.setFontSize(24);
  pdf.setFont("helvetica", "bold");
  pdf.text(caseStudy.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 20;

  pdf.setFontSize(16);
  pdf.setFont("helvetica", "normal");
  pdf.text(`${caseStudy.company} | ${caseStudy.author}`, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 15;

  pdf.setFontSize(12);
  pdf.text(caseStudy.date, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 30;

  // Content sections
  if (caseStudy.content?.sections) {
    for (const section of caseStudy.content.sections) {
      if (yPosition > pdf.internal.pageSize.getHeight() - 100) {
        pdf.addPage();
        yPosition = margin;
      }

      addWrappedText(section.title, 18, true);
      addWrappedText(`[${section.type.toUpperCase()}]`, 10);
      addWrappedText(section.content, 12);
      yPosition += 10;
    }
  }

  return Buffer.from(pdf.output("arraybuffer"));
}

export async function exportToMarkdown(caseStudy: CaseStudy): Promise<string> {
  let markdown = `# ${caseStudy.title}\n\n`;
  markdown += `**Client:** ${caseStudy.company}  \n`;
  markdown += `**Author:** ${caseStudy.author}  \n`;
  markdown += `**Date:** ${caseStudy.date}  \n\n`;

  if (caseStudy.tags && caseStudy.tags.length > 0) {
    markdown += `**Tags:** ${caseStudy.tags.map(tag => `\`${tag}\``).join(", ")}  \n\n`;
  }

  if (caseStudy.category) {
    markdown += `**Category:** ${caseStudy.category}  \n\n`;
  }

  markdown += `---\n\n`;

  if (caseStudy.content?.sections) {
    for (const section of caseStudy.content.sections) {
      markdown += `## ${section.title}\n\n`;
      markdown += `> **Section Type:** ${section.type}\n\n`;
      markdown += `${section.content}\n\n`;
      markdown += `---\n\n`;
    }
  }

  markdown += `## About This Case Study\n\n`;
  markdown += `This case study was created on ${caseStudy.date} by ${caseStudy.author} `;
  markdown += `for ${caseStudy.company}.\n\n`;
  
  if (caseStudy.tags && caseStudy.tags.length > 0) {
    markdown += `**Related topics:** ${caseStudy.tags.join(", ")}\n\n`;
  }

  return markdown;
}

export async function exportToImageZip(caseStudy: CaseStudy): Promise<Buffer> {
  // This is a simplified implementation
  // In a real app, you'd render the case study as HTML and convert to images
  
  const archive = archiver("zip", {
    zlib: { level: 9 }
  });

  const buffers: Buffer[] = [];
  archive.on('data', (data) => buffers.push(data));

  // Create a simple text file as placeholder for now
  const textContent = `Case Study: ${caseStudy.title}\n\nCompany: ${caseStudy.company}\nAuthor: ${caseStudy.author}\nDate: ${caseStudy.date}\n\n`;
  
  archive.append(textContent, { name: `${caseStudy.title.replace(/[^a-zA-Z0-9]/g, '_')}_info.txt` });

  if (caseStudy.content?.sections) {
    caseStudy.content.sections.forEach((section, index) => {
      const sectionText = `${section.title}\n\nType: ${section.type}\n\n${section.content}`;
      archive.append(sectionText, { 
        name: `section_${index + 1}_${section.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt` 
      });
    });
  }

  await archive.finalize();

  return Buffer.concat(buffers);
}