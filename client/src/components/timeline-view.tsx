import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  Circle, 
  Clock, 
  AlertCircle, 
  FileText, 
  Users, 
  Target, 
  TrendingUp,
  Calendar,
  User,
  ArrowRight,
  Play,
  Pause,
  RotateCcw
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface TimelineStage {
  id: string;
  title: string;
  description: string;
  status: "completed" | "in-progress" | "pending" | "blocked";
  startDate?: string;
  endDate?: string;
  estimatedDuration?: string;
  assignee?: string;
  dependencies?: string[];
  deliverables?: string[];
  notes?: string;
}

export interface TimelineViewProps {
  caseStudyId: number;
  title: string;
  stages: TimelineStage[];
  currentStage?: string;
  onStageClick?: (stageId: string) => void;
  onStageUpdate?: (stageId: string, updates: Partial<TimelineStage>) => void;
}

const defaultStages: TimelineStage[] = [
  {
    id: "discovery",
    title: "Discovery & Research",
    description: "Initial research, stakeholder interviews, and problem definition",
    status: "completed",
    startDate: "2025-01-15",
    endDate: "2025-01-20",
    estimatedDuration: "5 days",
    assignee: "Research Team",
    deliverables: ["User interviews", "Market analysis", "Problem statement"],
    notes: "Completed comprehensive stakeholder analysis"
  },
  {
    id: "planning",
    title: "Strategy & Planning",
    description: "Define approach, create project roadmap, and set success metrics",
    status: "completed",
    startDate: "2025-01-21",
    endDate: "2025-01-25",
    estimatedDuration: "4 days",
    assignee: "Strategy Team",
    deliverables: ["Project roadmap", "Success metrics", "Resource allocation"],
    notes: "Aligned on key objectives and timeline"
  },
  {
    id: "design",
    title: "Design & Prototyping",
    description: "Create wireframes, prototypes, and design system components",
    status: "in-progress",
    startDate: "2025-01-26",
    estimatedDuration: "7 days",
    assignee: "Design Team",
    deliverables: ["Wireframes", "Prototype", "Design system"],
    notes: "Currently working on high-fidelity prototypes"
  },
  {
    id: "development",
    title: "Development & Implementation",
    description: "Build core features, integrate systems, and conduct testing",
    status: "pending",
    estimatedDuration: "14 days",
    assignee: "Development Team",
    dependencies: ["design"],
    deliverables: ["MVP", "Integration tests", "Documentation"]
  },
  {
    id: "testing",
    title: "Testing & Validation",
    description: "User testing, performance optimization, and quality assurance",
    status: "pending",
    estimatedDuration: "5 days",
    assignee: "QA Team",
    dependencies: ["development"],
    deliverables: ["Test results", "Performance report", "User feedback"]
  },
  {
    id: "launch",
    title: "Launch & Deployment",
    description: "Final preparations, deployment, and go-live activities",
    status: "pending",
    estimatedDuration: "3 days",
    assignee: "Operations Team",
    dependencies: ["testing"],
    deliverables: ["Production deployment", "Launch metrics", "Support documentation"]
  },
  {
    id: "evaluation",
    title: "Results & Evaluation",
    description: "Measure outcomes, gather feedback, and document learnings",
    status: "pending",
    estimatedDuration: "7 days",
    assignee: "Analytics Team",
    dependencies: ["launch"],
    deliverables: ["Results analysis", "ROI report", "Lessons learned"]
  }
];

export default function TimelineView({ 
  caseStudyId, 
  title, 
  stages = defaultStages, 
  currentStage,
  onStageClick,
  onStageUpdate 
}: TimelineViewProps) {
  const [selectedStage, setSelectedStage] = useState<string | null>(currentStage || null);
  const [viewMode, setViewMode] = useState<"timeline" | "kanban">("timeline");

  const getStatusIcon = (status: TimelineStage["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "in-progress":
        return <Clock className="w-5 h-5 text-blue-600" />;
      case "blocked":
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TimelineStage["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "in-progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "blocked":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const calculateProgress = () => {
    const completedStages = stages.filter(stage => stage.status === "completed").length;
    return Math.round((completedStages / stages.length) * 100);
  };

  const handleStageClick = (stageId: string) => {
    setSelectedStage(stageId);
    onStageClick?.(stageId);
  };

  const selectedStageData = selectedStage ? stages.find(s => s.id === selectedStage) : null;

  if (viewMode === "kanban") {
    const statusColumns = {
      pending: stages.filter(s => s.status === "pending"),
      "in-progress": stages.filter(s => s.status === "in-progress"),
      completed: stages.filter(s => s.status === "completed"),
      blocked: stages.filter(s => s.status === "blocked")
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{title} - Project Timeline</h2>
            <p className="text-gray-600">Track progress and manage project stages</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === "timeline" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("timeline")}
              >
                Timeline
              </Button>
              <Button
                variant={viewMode === "kanban" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("kanban")}
              >
                Kanban
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {Object.entries(statusColumns).map(([status, stageList]) => (
            <div key={status} className="space-y-4">
              <h3 className="font-semibold text-gray-900 capitalize">
                {status.replace("-", " ")} ({stageList.length})
              </h3>
              <div className="space-y-3">
                {stageList.map((stage) => (
                  <Card
                    key={stage.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedStage === stage.id && "ring-2 ring-blue-500"
                    )}
                    onClick={() => handleStageClick(stage.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        {getStatusIcon(stage.status)}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 text-sm">{stage.title}</h4>
                          <p className="text-xs text-gray-500 mt-1">{stage.description}</p>
                          {stage.assignee && (
                            <div className="flex items-center mt-2 text-xs text-gray-500">
                              <User className="w-3 h-3 mr-1" />
                              {stage.assignee}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title} - Project Timeline</h2>
          <p className="text-gray-600">Track progress and manage project stages</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            Progress: {calculateProgress()}%
          </div>
          <Progress value={calculateProgress()} className="w-32" />
          <div className="flex bg-gray-100 rounded-lg p-1">
            <Button
              variant={viewMode === "timeline" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("timeline")}
            >
              Timeline
            </Button>
            <Button
              variant={viewMode === "kanban" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("kanban")}
            >
              Kanban
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Project Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                
                {/* Timeline Items */}
                <div className="space-y-6">
                  {stages.map((stage, index) => (
                    <div key={stage.id} className="relative flex items-start space-x-4">
                      {/* Timeline Dot */}
                      <div className={cn(
                        "relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-4 bg-white",
                        stage.status === "completed" && "border-green-500",
                        stage.status === "in-progress" && "border-purple-500",
                        stage.status === "blocked" && "border-red-500",
                        stage.status === "pending" && "border-gray-300"
                      )}>
                        {getStatusIcon(stage.status)}
                      </div>

                      {/* Stage Content */}
                      <div 
                        className={cn(
                          "flex-1 cursor-pointer transition-all hover:bg-gray-50 p-4 rounded-lg",
                          selectedStage === stage.id && "bg-blue-50 ring-2 ring-blue-500"
                        )}
                        onClick={() => handleStageClick(stage.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{stage.title}</h3>
                            <p className="text-gray-600 text-sm mt-1">{stage.description}</p>
                            
                            <div className="flex items-center space-x-4 mt-3">
                              <Badge className={getStatusColor(stage.status)}>
                                {stage.status.replace("-", " ")}
                              </Badge>
                              
                              {stage.estimatedDuration && (
                                <div className="flex items-center text-xs text-gray-500">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {stage.estimatedDuration}
                                </div>
                              )}
                              
                              {stage.assignee && (
                                <div className="flex items-center text-xs text-gray-500">
                                  <User className="w-3 h-3 mr-1" />
                                  {stage.assignee}
                                </div>
                              )}
                            </div>

                            {/* Date Range */}
                            {(stage.startDate || stage.endDate) && (
                              <div className="text-xs text-gray-500 mt-2">
                                {stage.startDate && new Date(stage.startDate).toLocaleDateString()}
                                {stage.startDate && stage.endDate && " - "}
                                {stage.endDate && new Date(stage.endDate).toLocaleDateString()}
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center space-x-2 ml-4">
                            {stage.status === "pending" && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStageUpdate?.(stage.id, { 
                                    status: "in-progress",
                                    startDate: new Date().toISOString().split('T')[0]
                                  });
                                }}
                              >
                                <Play className="w-3 h-3 mr-1" />
                                Start
                              </Button>
                            )}
                            {stage.status === "in-progress" && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStageUpdate?.(stage.id, { 
                                    status: "completed",
                                    endDate: new Date().toISOString().split('T')[0]
                                  });
                                }}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Complete
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Connection Arrow */}
                      {index < stages.length - 1 && (
                        <div className="absolute left-6 top-12 transform translate-y-6">
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stage Details */}
        <div className="space-y-6">
          {selectedStageData ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {getStatusIcon(selectedStageData.status)}
                  <span>{selectedStageData.title}</span>
                </CardTitle>
                <CardDescription>{selectedStageData.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Status</h4>
                  <Badge className={getStatusColor(selectedStageData.status)}>
                    {selectedStageData.status.replace("-", " ")}
                  </Badge>
                </div>

                {selectedStageData.assignee && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Assignee</h4>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{selectedStageData.assignee}</span>
                    </div>
                  </div>
                )}

                {selectedStageData.estimatedDuration && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Duration</h4>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-sm">{selectedStageData.estimatedDuration}</span>
                    </div>
                  </div>
                )}

                {selectedStageData.deliverables && selectedStageData.deliverables.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Deliverables</h4>
                    <ul className="space-y-1">
                      {selectedStageData.deliverables.map((deliverable, index) => (
                        <li key={index} className="flex items-center space-x-2 text-sm">
                          <FileText className="w-3 h-3 text-gray-500" />
                          <span>{deliverable}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedStageData.dependencies && selectedStageData.dependencies.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Dependencies</h4>
                    <div className="space-y-1">
                      {selectedStageData.dependencies.map((dep, index) => {
                        const depStage = stages.find(s => s.id === dep);
                        return (
                          <div key={index} className="flex items-center space-x-2 text-sm">
                            <ArrowRight className="w-3 h-3 text-gray-500" />
                            <span>{depStage?.title || dep}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedStageData.notes && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
                    <p className="text-sm text-gray-600">{selectedStageData.notes}</p>
                  </div>
                )}

                <div className="pt-4 border-t space-y-2">
                  {selectedStageData.status === "pending" && (
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={() => onStageUpdate?.(selectedStageData.id, { 
                        status: "in-progress",
                        startDate: new Date().toISOString().split('T')[0]
                      })}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Stage
                    </Button>
                  )}
                  {selectedStageData.status === "in-progress" && (
                    <Button 
                      className="w-full" 
                      size="sm"
                      onClick={() => onStageUpdate?.(selectedStageData.id, { 
                        status: "completed",
                        endDate: new Date().toISOString().split('T')[0]
                      })}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Complete Stage
                    </Button>
                  )}
                  {selectedStageData.status === "completed" && (
                    <Button 
                      className="w-full" 
                      size="sm"
                      variant="outline"
                      onClick={() => onStageUpdate?.(selectedStageData.id, { 
                        status: "in-progress"
                      })}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reopen Stage
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">Select a Stage</h3>
                <p className="text-sm text-gray-600">
                  Click on any timeline stage to view detailed information and manage progress.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Progress Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Completed</span>
                  <span className="font-medium">
                    {stages.filter(s => s.status === "completed").length} / {stages.length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">In Progress</span>
                  <span className="font-medium">
                    {stages.filter(s => s.status === "in-progress").length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Remaining</span>
                  <span className="font-medium">
                    {stages.filter(s => s.status === "pending").length}
                  </span>
                </div>
                {stages.some(s => s.status === "blocked") && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-red-600">Blocked</span>
                    <span className="font-medium text-red-600">
                      {stages.filter(s => s.status === "blocked").length}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}