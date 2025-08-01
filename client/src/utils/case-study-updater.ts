import { comprehensiveCaseStudies, generateCaseStudyContent } from "@/data/case-study-content";
import type { CaseStudy } from "@shared/schema";

// Update existing case studies with comprehensive content
export async function updateCaseStudiesWithContent() {
  try {
    const response = await fetch('/api/case-studies');
    const caseStudies: CaseStudy[] = await response.json();
    
    const updates = [];
    
    for (const caseStudy of caseStudies) {
      let contentKey: keyof typeof comprehensiveCaseStudies | null = null;
      
      // Match case studies by title patterns
      if (caseStudy.title.toLowerCase().includes('medtech') || caseStudy.title.toLowerCase().includes('complaint')) {
        contentKey = 'medtech-complaint-handling';
      } else if (caseStudy.title.toLowerCase().includes('craft beer') || caseStudy.title.toLowerCase().includes('china')) {
        contentKey = 'craft-beer-china';
      } else if (caseStudy.title.toLowerCase().includes('digital banking') || caseStudy.title.toLowerCase().includes('reimagining')) {
        contentKey = 'digital-banking';
      } else if (caseStudy.title.toLowerCase().includes('payme') || caseStudy.title.toLowerCase().includes('business')) {
        contentKey = 'payme-business';
      }
      
      if (contentKey) {
        const newContent = generateCaseStudyContent(contentKey);
        const caseData = comprehensiveCaseStudies[contentKey];
        
        if (newContent && caseData) {
          // Create comprehensive 7-section case study content
          const htmlContent = `
            <h1>${caseData.title}</h1>
            <div class="case-study-meta">
              <p><strong>Company:</strong> ${caseData.company}</p>
              <p><strong>Author:</strong> ${caseData.author}</p>
              <p><strong>Industry:</strong> ${caseData.industry}</p>
            </div>
            
            <h2>Problem / Objective</h2>
            <p>${caseData.problem}</p>
            
            <h2>Constraints / Requirements</h2>
            ${Array.isArray(caseData.constraints) 
              ? '<ul>' + caseData.constraints.map(item => `<li>${item}</li>`).join('') + '</ul>'
              : `<p>${caseData.constraints}</p>`
            }
            
            <h2>Approach / Strategy</h2>
            <p>${caseData.approach}</p>
            
            <h2>Solution</h2>
            <div style="white-space: pre-line;">${caseData.solution}</div>
            
            <h2>Implementation / Execution</h2>
            <p>${caseData.implementation}</p>
            
            <h2>Results / Impact</h2>
            ${Array.isArray(caseData.results) 
              ? '<ul>' + caseData.results.map(item => `<li>${item}</li>`).join('') + '</ul>'
              : `<p>${caseData.results}</p>`
            }
            
            <h2>Key Learnings / Next Steps</h2>
            <p>${caseData.keyLearnings}</p>
          `.trim();
          
          updates.push({
            id: caseStudy.id,
            title: caseData.title,
            author: caseData.author, 
            company: caseData.company,
            content: htmlContent,
            lastModified: new Date().toISOString()
          });
        }
      }
    }
    
    // Update case studies with new content
    for (const update of updates) {
      await fetch(`/api/case-studies/${update.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(update)
      });
    }
    
    return { success: true, updated: updates.length };
  } catch (error) {
    console.error('Failed to update case studies:', error);
    return { success: false, error: error.message };
  }
}

// Create missing sample case studies
export async function createMissingSampleCaseStudies() {
  try {
    const response = await fetch('/api/case-studies');
    const existingStudies: CaseStudy[] = await response.json();
    const existingTitles = existingStudies.map(s => s.title.toLowerCase());
    
    const newCaseStudies = [];
    
    Object.entries(comprehensiveCaseStudies).forEach(([key, data]) => {
      const titleExists = existingTitles.some(title => 
        title.includes(data.title.toLowerCase().split(' ').slice(0, 2).join(' '))
      );
      
      if (!titleExists) {
        const htmlContent = `
          <h1>${data.title}</h1>
          <div class="case-study-meta">
            <p><strong>Company:</strong> ${data.company}</p>
            <p><strong>Author:</strong> ${data.author}</p>
            <p><strong>Industry:</strong> ${data.industry}</p>
          </div>
          
          <h2>Problem / Objective</h2>
          <p>${data.problem}</p>
          
          <h2>Constraints / Requirements</h2>
          ${Array.isArray(data.constraints) 
            ? '<ul>' + data.constraints.map(item => `<li>${item}</li>`).join('') + '</ul>'
            : `<p>${data.constraints}</p>`
          }
          
          <h2>Approach / Strategy</h2>
          <p>${data.approach}</p>
          
          <h2>Solution</h2>
          <div style="white-space: pre-line;">${data.solution}</div>
          
          <h2>Implementation / Execution</h2>
          <p>${data.implementation}</p>
          
          <h2>Results / Impact</h2>
          ${Array.isArray(data.results) 
            ? '<ul>' + data.results.map(item => `<li>${item}</li>`).join('') + '</ul>'
            : `<p>${data.results}</p>`
          }
          
          <h2>Key Learnings / Next Steps</h2>
          <p>${data.keyLearnings}</p>
        `.trim();
        
        newCaseStudies.push({
          title: data.title,
          author: data.author,
          company: data.company,
          date: new Date().toISOString().split('T')[0],
          content: htmlContent,
          isArchived: "false"
        });
      }
    });
    
    // Create new case studies
    for (const newStudy of newCaseStudies) {
      await fetch('/api/case-studies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newStudy)
      });
    }
    
    return { success: true, created: newCaseStudies.length };
  } catch (error) {
    console.error('Failed to create case studies:', error);
    return { success: false, error: error.message };
  }
}