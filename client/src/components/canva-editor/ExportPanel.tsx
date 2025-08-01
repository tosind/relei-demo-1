import { useState } from "react";
import { X, Download, FileText, Image, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CaseStudyData, ColorScheme, SectionConfig } from "./types";

interface ExportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  data: CaseStudyData;
  sections: SectionConfig[];
  colorScheme: ColorScheme;
  template: string;
}

export function ExportPanel({ isOpen, onClose, data, sections, colorScheme, template }: ExportPanelProps) {
  const [exportFormat, setExportFormat] = useState<"pdf" | "image" | "print">("pdf");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      switch (exportFormat) {
        case "pdf":
          // PDF export logic would go here
          console.log("Exporting to PDF...");
          break;
        case "image":
          // Image export logic would go here  
          console.log("Exporting to Image...");
          break;
        case "print":
          // Print logic would go here
          window.print();
          break;
      }
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Export Case Study</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Export Format</h3>
            <div className="grid grid-cols-3 gap-2">
              <Card 
                className={`cursor-pointer transition-colors ${
                  exportFormat === "pdf" ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setExportFormat("pdf")}
              >
                <CardContent className="p-3 text-center">
                  <FileText className="w-6 h-6 mx-auto mb-1 text-gray-600" />
                  <div className="text-xs font-medium">PDF</div>
                </CardContent>
              </Card>
              
              <Card 
                className={`cursor-pointer transition-colors ${
                  exportFormat === "image" ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setExportFormat("image")}
              >
                <CardContent className="p-3 text-center">
                  <Image className="w-6 h-6 mx-auto mb-1 text-gray-600" />
                  <div className="text-xs font-medium">Image</div>
                </CardContent>
              </Card>
              
              <Card 
                className={`cursor-pointer transition-colors ${
                  exportFormat === "print" ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setExportFormat("print")}
              >
                <CardContent className="p-3 text-center">
                  <Printer className="w-6 h-6 mx-auto mb-1 text-gray-600" />
                  <div className="text-xs font-medium">Print</div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Export Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Client:</span>
                <span className="font-medium">{data.clientName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Sections:</span>
                <span className="font-medium">{sections.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Template:</span>
                <span className="font-medium capitalize">{template.replace("-", " ")}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Color Scheme:</span>
                <div className="flex space-x-1">
                  <div 
                    className="w-3 h-3 rounded border"
                    style={{ backgroundColor: colorScheme.primary }}
                  />
                  <div 
                    className="w-3 h-3 rounded border"
                    style={{ backgroundColor: colorScheme.secondary }}
                  />
                  <div 
                    className="w-3 h-3 rounded border"
                    style={{ backgroundColor: colorScheme.accent }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2 p-4 border-t border-gray-200">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleExport} 
            disabled={isExporting}
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </div>
      </div>
    </div>
  );
}