'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Target,
  FileText,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Lightbulb,
  Save,
  Download,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LEARNING_MODULES, ASSESSMENT_STAGES } from '@/data/demo-data';
import type { LearningModule, AssessmentStage } from '@/types';
import { cn } from '@/lib/utils';

const MODULE_ICONS = [
  '🤖', '🧠', '💾', '🔧', '✍️', '▶️', '👁️', '🔍', '⚡', '📊', '🛡️'
];

export default function LearningPathPage() {
  const { learningModules, setLearningModules, updateLearningModule, assessmentStages, updateAssessmentStage, startAssessment, resetAssessment, assessmentActive, assessmentTimer, assessmentPaused, pauseAssessment, resumeAssessment } = useApp();
  const [activeTab, setActiveTab] = useState<'modules' | 'assessment'>('modules');
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [moduleNotes, setModuleNotes] = useState<Record<string, string>>({});

  const completedModules = learningModules.filter(m => m.completed).length;
  const totalModules = learningModules.length;
  const progress = (completedModules / totalModules) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleModule = (id: string) => {
    setExpandedModule(prev => prev === id ? null : id);
  };

  const completeModule = (id: string) => {
    updateLearningModule(id, { completed: true });
  };

  const handleAssessmentStageComplete = (stageId: number) => {
    updateAssessmentStage(stageId, { completed: true });
    // Auto-advance to next stage
    const nextStage = assessmentStages.find(s => s.id === stageId + 1);
    if (nextStage && !nextStage.completed) {
      // Could auto-expand next stage
    }
  };

  const handleNoteChange = (moduleId: string, note: string) => {
    setModuleNotes(prev => ({ ...prev, [moduleId]: note }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white">Learning Path</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Guided journey from understanding agents to mastering agentic procurement workflows.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block w-48">
            <Progress value={progress} className="h-2" />
          </div>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {completedModules}/{totalModules} modules complete
          </span>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{completedModules}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{learningModules.filter(m => !m.completed && learningModules.indexOf(m) === learningModules.findIndex(x => !x.completed)).length}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">In Progress</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-400 dark:text-gray-500">{totalModules - completedModules - (learningModules.filter(m => !m.completed && learningModules.indexOf(m) === learningModules.findIndex(x => !x.completed)).length)}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Remaining</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="modules" className="gap-2">
            <BookOpen className="h-4 w-4" />
            Learning Modules
          </TabsTrigger>
          <TabsTrigger value="assessment" className="gap-2">
            <Target className="h-4 w-4" />
            30-Min Assessment
          </TabsTrigger>
        </TabsList>

        {/* MODULES TAB */}
        <TabsContent value="modules" className="space-y-4">
          <div className="space-y-3">
            {learningModules.map((module, idx) => (
              <Card key={module.id} className={cn(
                'transition-all',
                module.completed && 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10',
                expandedModule === module.id && 'ring-2 ring-blue-500 dark:ring-blue-400'
              )}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Status & Number */}
                    <div className="flex-shrink-0 flex flex-col items-center gap-2">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg',
                        module.completed
                          ? 'bg-green-500 text-white'
                          : expandedModule === module.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-navy-800 text-gray-600 dark:text-gray-400'
                      )}>
                        {module.completed ? <CheckCircle2 className="h-5 w-5" /> : MODULE_ICONS[idx]}
                      </div>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Module {module.order}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h3 className={cn(
                            'font-semibold text-navy-900 dark:text-white',
                            module.completed && 'line-through text-gray-500 dark:text-gray-400'
                          )}>
                            {module.title}
                          </h3>
                          {module.completed && (
                            <Badge variant="default" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Complete
                            </Badge>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleModule(module.id)}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          {expandedModule === module.id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                        </Button>
                      </div>

                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{module.description}</p>

                      {/* Expanded Content */}
                      {expandedModule === module.id && (
                        <div className="mt-4 space-y-4 pt-4 border-t">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label className="font-medium text-sm">Objective</Label>
                              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{module.objective}</p>
                            </div>
                            <div>
                              <Label className="font-medium text-sm">Practical Action</Label>
                              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{module.action}</p>
                            </div>
                          </div>

                          <div>
                            <Label className="font-medium text-sm">Expected Result</Label>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{module.expectedResult}</p>
                          </div>

                          <div>
                            <Label className="font-medium text-sm">Checklist</Label>
                            <div className="space-y-2 mt-2">
                              {module.checklist.map((item, i) => (
                                <label key={i} className="flex items-center gap-2 cursor-pointer">
                                  <Checkbox
                                    checked={false}
                                    onCheckedChange={() => {}}
                                  />
                                  <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label className="font-medium text-sm">Reflection Question</Label>
                            <Textarea
                              value={moduleNotes[module.id] || ''}
                              onChange={(e) => handleNoteChange(module.id, e.target.value)}
                              placeholder="Your thoughts..."
                              className="mt-1 min-h-[80px]"
                              rows={3}
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t">
                            {!module.completed && (
                              <Button onClick={() => completeModule(module.id)} className="gap-2">
                                <CheckCircle2 className="h-4 w-4" />
                                Mark Complete
                              </Button>
                            )}
                            <Button variant="outline" onClick={() => setActiveTab('assessment')} className="gap-2">
                              <Target className="h-4 w-4" />
                              Start Assessment
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ASSESSMENT TAB */}
        <TabsContent value="assessment" className="space-y-6">
          {/* Assessment Header */}
          <Card className={assessmentActive ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    30-Minute Guided Assessment
                  </CardTitle>
                  <CardDescription>
                    Complete all 8 stages to demonstrate your ability to manage and improve an AI agent.
                  </CardDescription>
                </div>
                {assessmentActive ? (
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-lg">
                      <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      <span className="font-mono text-lg font-bold text-amber-800 dark:text-amber-200">
                        {formatTime(assessmentTimer)}
                      </span>
                    </div>
                    {assessmentPaused ? (
                      <Button variant="default" size="sm" onClick={resumeAssessment} className="gap-1">
                        <Play className="h-3 w-3" />
                        Resume
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={pauseAssessment} className="gap-1">
                        <Pause className="h-3 w-3" />
                        Pause
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={resetAssessment} className="gap-1">
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </Button>
                  </div>
                ) : (
                  <Button onClick={startAssessment} className="gap-2" size="lg">
                    <Play className="h-4 w-4" />
                    Start Assessment
                  </Button>
                )}
              </div>
            </CardHeader>
            {assessmentActive && (
              <CardContent>
                <Progress value={((30 * 60 - assessmentTimer) / (30 * 60)) * 100} className="h-3 mb-4" />
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Elapsed: {formatTime(30 * 60 - assessmentTimer)}</span>
                  <span>Remaining: {formatTime(assessmentTimer)}</span>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Stages */}
          <div className="space-y-4">
            {assessmentStages.map((stage, idx) => (
              <Card key={stage.id} className={cn(
                'overflow-hidden transition-all',
                stage.completed && 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10',
                assessmentActive && idx === assessmentStages.findIndex(s => !s.completed) && 'ring-2 ring-blue-500 dark:ring-blue-400'
              )}>
                <CardHeader className={cn(
                  'cursor-pointer',
                  stage.completed && 'bg-green-50 dark:bg-green-900/20'
                )} onClick={() => !stage.completed && assessmentActive && updateAssessmentStage(stage.id, { completed: true })}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                        stage.completed
                          ? 'bg-green-500 text-white'
                          : assessmentActive && idx === assessmentStages.findIndex(s => !s.completed)
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-navy-800 text-gray-500 dark:text-gray-400'
                      )}>
                        {stage.completed ? <CheckCircle2 className="h-4 w-4" /> : stage.id}
                      </div>
                      <div>
                        <h3 className={cn(
                          'font-semibold text-navy-900 dark:text-white',
                          stage.completed && 'line-through text-gray-500 dark:text-gray-400'
                        )}>
                          Stage {stage.id}: {stage.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {stage.durationMinutes} minutes • {stage.objective}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={stage.completed ? 'default' : 'outline'} className="gap-1">
                        {stage.completed ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {stage.completed ? 'Done' : `${stage.durationMinutes} min`}
                      </Badge>
                      <Button variant="ghost" size="icon" className="text-gray-400">
                        <ChevronDown className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="font-medium text-blue-800 dark:text-blue-200 mb-2">Objective</p>
                      <p className="text-blue-700 dark:text-blue-300">{stage.objective}</p>
                    </div>

                    <div>
                      <Label className="font-medium text-sm mb-2 block">Instructions</Label>
                      <ol className="space-y-2">
                        {stage.instructions.map((instruction, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs flex items-center justify-center">
                              {i + 1}
                            </span>
                            {instruction}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <Label className="font-medium text-sm mb-2 block">Completion Checklist</Label>
                      <div className="space-y-2">
                        {stage.checklist.map((item, i) => (
                          <label key={i} className="flex items-center gap-2 cursor-pointer">
                            <Checkbox
                              checked={stage.completed}
                              onCheckedChange={() => {}}
                              disabled
                            />
                            <span className={cn(
                              'text-sm text-gray-700 dark:text-gray-300',
                              stage.completed && 'line-through text-gray-400 dark:text-gray-500'
                            )}>
                              {item}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="font-medium text-sm mb-2 block">Notes</Label>
                      <Textarea
                        value={stage.notes}
                        onChange={(e) => updateAssessmentStage(stage.id, { notes: e.target.value })}
                        placeholder="Record observations, issues, decisions..."
                        className="min-h-[100px]"
                        rows={4}
                        disabled={!assessmentActive}
                      />
                    </div>

                    {stage.completed && (
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-sm font-medium">Stage completed</span>
                      </div>
                    )}

                    {!stage.completed && assessmentActive && idx === assessmentStages.findIndex(s => !s.completed) && (
                      <Button onClick={() => updateAssessmentStage(stage.id, { completed: true })} className="w-full gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Stage Complete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Assessment Complete */}
            {assessmentStages.every(s => s.completed) && (
              <Card className="border-green-500 bg-green-50 dark:bg-green-900/20">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-green-800 dark:text-green-200 mb-2">Assessment Complete!</h3>
                  <p className="text-green-700 dark:text-green-300 mb-6">
                    You&apos;ve completed all 8 stages. Proceed to Evidence &amp; Defence to finalize your capstone record.
                  </p>
                  <div className="flex items-center justify-center gap-4">
                    <Button variant="outline" asChild>
                      <a href="/defence">
                        <FileText className="h-4 w-4 mr-2" />
                        Go to Evidence & Defence
                      </a>
                    </Button>
                    <Button onClick={resetAssessment} variant="ghost" className="gap-2">
                      <RotateCcw className="h-4 w-4" />
                      Reset Assessment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
