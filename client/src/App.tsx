import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { lazy, Suspense } from "react";
import Home from "@/pages/home";
import Upload from "@/pages/upload";
import CaseStudy from "@/pages/case-study";
import CaseStudyOverview from "@/pages/case-study-overview-new";
import TimelinePage from "@/pages/timeline";
import CanvaEditor from "@/components/canva-editor/CanvaEditor";
import BlueModernTemplate from "@/pages/BlueModernTemplate";
import NotFound from "@/pages/not-found";
import CaseStudyEditor from "@/components/case-study-editor";
import SimpleCaseStudyEditor from "@/components/simple-case-study-editor";
import DocumentsPage from "@/pages/documents";
import SettingsPage from "@/pages/settings";

const SlideDeckEditorPage = lazy(() => import("@/pages/slide-deck-editor"));

function Router() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>}>
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/upload" component={Upload} />
      <Route path="/documents" component={DocumentsPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/case-study/:id/edit">
        {(params) => <CaseStudyEditor selectedCaseStudyId={params.id} />}
      </Route>
      <Route path="/case-study/:id/simple">
        {(params) => <SimpleCaseStudyEditor selectedCaseStudyId={params.id} />}
      </Route>
      <Route path="/case-study/:id/slides" component={SlideDeckEditorPage} />
      <Route path="/case-study/:id/one-pager" component={lazy(() => import("@/pages/one-pager"))} />
      <Route path="/case-study/:id/linkedin" component={lazy(() => import("@/pages/linkedin-post"))} />
      <Route path="/case-study/:id/newsletter" component={lazy(() => import("@/pages/email-newsletter"))} />
      <Route path="/case-study/:id/html" component={lazy(() => import("@/pages/html-export"))} />
      <Route path="/case-study/:id" component={CaseStudyOverview} />
      <Route path="/timeline/:id" component={TimelinePage} />
      <Route path="/canva-editor" component={CanvaEditor} />
      <Route path="/blue-modern-template" component={BlueModernTemplate} />
      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="blue" defaultScaling="normal">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
