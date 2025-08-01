import { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
import { Sidebar } from "./Sidebar";
import { TemplateRenderer } from "./TemplateRenderer";
import { ExportPanel } from "./ExportPanel";
import { sampleCaseStudy, colorSchemes } from "../../data/sampleData";
import type { CaseStudyData, ColorScheme, SectionConfig } from "./types";

const defaultSections: SectionConfig[] = [
  { id: "company-header", type: "CompanyHeader", title: "Company Header", enabled: true },
  { id: "table-of-contents", type: "TableOfContents", title: "Table of Contents", enabled: true },
  { id: "company-overview", type: "CompanyOverview", title: "Company Overview", enabled: true },
  { id: "challenges-objectives", type: "ChallengesObjectives", title: "Challenges & Objectives", enabled: true },
  { id: "swot", type: "SWOT", title: "SWOT Analysis", enabled: true },
  { id: "competitor-analysis", type: "CompetitorAnalysis", title: "Competitor Analysis", enabled: true },
  { id: "industry-analysis", type: "IndustryAnalysis", title: "Industry Analysis", enabled: false },
  { id: "cost-structure", type: "CostStructure", title: "Cost Structure", enabled: true },
  { id: "problem-statement", type: "ProblemStatement", title: "Problem Statement", enabled: true },
  { id: "proposed-solutions", type: "ProposedSolutions", title: "Proposed Solutions", enabled: true },
  { id: "recommendations", type: "Recommendations", title: "Recommendations", enabled: true },
  { id: "references", type: "References", title: "References", enabled: true },
  { id: "contact-us", type: "ContactUs", title: "Contact Us", enabled: true }
];

export function CanvaEditor() {
  const [data, setData] = useState<CaseStudyData>(sampleCaseStudy);
  const [colorScheme, setColorScheme] = useState<ColorScheme>(colorSchemes.blueModern);
  const [sections, setSections] = useState<SectionConfig[]>(defaultSections);
  const [selectedTemplate, setSelectedTemplate] = useState("card-layout");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [exportPanelOpen, setExportPanelOpen] = useState(false);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(sections);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSections(items);
  };

  const toggleSection = (sectionId: string) => {
    setSections(sections.map(section => 
      section.id === sectionId 
        ? { ...section, enabled: !section.enabled }
        : section
    ));
  };

  const updateData = (field: string, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const enabledSections = sections.filter(section => section.enabled);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        sections={sections}
        onToggleSection={toggleSection}
        colorScheme={colorScheme}
        onColorSchemeChange={setColorScheme}
        selectedTemplate={selectedTemplate}
        onTemplateChange={setSelectedTemplate}
        data={data}
        onDataChange={updateData}
        onExportClick={() => setExportPanelOpen(true)}
      />

      {/* Main Canvas */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-80' : 'ml-16'}`}>
        <div className="p-8">
          <div className="max-w-5xl mx-auto">
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="case-study-sections">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-6"
                  >
                    {enabledSections.map((section, index) => (
                      <Draggable
                        key={section.id}
                        draggableId={section.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`
                              transition-all duration-200
                              ${snapshot.isDragging ? 'scale-105 shadow-2xl rotate-2' : ''}
                            `}
                          >
                            <TemplateRenderer
                              section={section}
                              data={data}
                              colorScheme={colorScheme}
                              template={selectedTemplate}
                              dragHandleProps={provided.dragHandleProps}
                              isDragging={snapshot.isDragging}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </div>
      </div>

      {/* Export Panel */}
      <ExportPanel
        isOpen={exportPanelOpen}
        onClose={() => setExportPanelOpen(false)}
        data={data}
        sections={enabledSections}
        colorScheme={colorScheme}
        template={selectedTemplate}
      />
    </div>
  );
}

export default CanvaEditor;