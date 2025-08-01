import UnifiedCaseStudyEditor from "./unified-case-study-editor";

interface CaseStudyEditorProps {
  selectedCaseStudyId?: string;
}

export default function CaseStudyEditor({ selectedCaseStudyId }: CaseStudyEditorProps) {
  return <UnifiedCaseStudyEditor selectedCaseStudyId={selectedCaseStudyId} />;
}