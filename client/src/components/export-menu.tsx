import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { FileText, File, Code, Settings, Download } from "lucide-react";

interface ExportMenuProps {
  isOpen: boolean;
  onClose: () => void;
  caseStudyId?: number;
}

export default function ExportMenu({ isOpen, onClose, caseStudyId }: ExportMenuProps) {
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const exportMutation = useMutation({
    mutationFn: async ({ format }: { format: string }) => {
      setIsExporting(true);
      const response = await apiRequest("POST", `/api/case-studies/${caseStudyId}/export`, { format });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Export Complete",
        description: `Your case study has been exported as ${data.format.toUpperCase()}`,
      });
      onClose();
      setIsExporting(false);
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your case study",
        variant: "destructive"
      });
      setIsExporting(false);
    }
  });

  const handleExport = (format: string) => {
    if (!caseStudyId) return;
    exportMutation.mutate({ format });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      
      {/* Menu */}
      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
        <Button
          variant="ghost"
          onClick={() => handleExport('pdf')}
          disabled={isExporting}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-3 justify-start"
        >
          <FileText className="text-error" size={16} />
          <span>Export to PDF</span>
        </Button>
        
        <Button
          variant="ghost"
          onClick={() => handleExport('docx')}
          disabled={isExporting}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-3 justify-start"
        >
          <File className="text-primary" size={16} />
          <span>Export to Word</span>
        </Button>
        
        <Button
          variant="ghost"
          onClick={() => handleExport('html')}
          disabled={isExporting}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-3 justify-start"
        >
          <Code className="text-warning" size={16} />
          <span>Export to HTML</span>
        </Button>
        
        <div className="border-t border-slate-200 my-2"></div>
        
        <Button
          variant="ghost"
          disabled={isExporting}
          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-3 justify-start"
        >
          <Settings className="text-slate-500" size={16} />
          <span>Export Settings</span>
        </Button>
      </div>

      {/* Loading Overlay */}
      {isExporting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="text-slate-700">Exporting case study...</span>
          </div>
        </div>
      )}
    </>
  );
}
