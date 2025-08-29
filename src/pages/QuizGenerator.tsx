import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Shuffle, CheckCircle, X, Plus, Sparkles } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData, Question } from "@/types";
import { QuestionForm } from "@/components/QuestionForm";
import { AIQuestionGenerator } from "@/components/AIQuestionGenerator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

export default function QuizGenerator() {
  const [appData, setAppData] = useLocalStorage<AppData>('studentLifeData', initialData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [quizSettings, setQuizSettings] = useState({
    subject: 'all',
    difficulty: 'all',
    type: 'all'
  });
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [score, setScore] = useState(0);

  const addQuestion = (newQuestion: Omit<Question, 'id'>) => {
    const questionWithId = { ...newQuestion, id: Date.now().toString() };
    setAppData(prev => ({
      ...prev,
      questions: [...prev.questions, questionWithId]
    }));
    setIsDialogOpen(false);
  };

  const addMultipleQuestions = (newQuestions: Omit<Question, 'id'>[]) => {
    const questionsWithIds = newQuestions.map((q, index) => ({ 
      ...q, 
      id: (Date.now() + index).toString() 
    }));
    setAppData(prev => ({
      ...prev,
      questions: [...prev.questions, ...questionsWithIds]
    }));
  };

  const startQuiz = () => {
    let questions = appData.questions;
    
    if (quizSettings.subject !== 'all') {
      questions = questions.filter(q => q.subject === quizSettings.subject);
    }
    if (quizSettings.difficulty !== 'all') {
      questions = questions.filter(q => q.difficulty === quizSettings.difficulty);
    }
    if (quizSettings.type !== 'all') {
      questions = questions.filter(q => q.type === quizSettings.type);
    }
    
    // Shuffle questions
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setFilteredQuestions(shuffled);
    setCurrentQuestionIndex(0);
    setQuizStarted(true);
    setScore(0);
    setShowResult(false);
  };

  const submitAnswer = () => {
    const currentQuestion = filteredQuestions[currentQuestionIndex];
    const answer = currentQuestion.type === 'short-answer' ? userAnswer : selectedAnswer;
    const correct = answer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim();
    
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setUserAnswer('');
      setShowResult(false);
    } else {
      // Quiz finished
      setQuizStarted(false);
    }
  };

  const resetQuiz = () => {
    setQuizStarted(false);
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setUserAnswer('');
    setShowResult(false);
    setScore(0);
  };

  const currentQuestion = filteredQuestions[currentQuestionIndex];
  const subjects = [...new Set(appData.questions.map(q => q.subject))];

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Q&A Generator 🧠</h1>
          <p className="text-muted-foreground">Practice with custom quiz questions or generate them with AI</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary shadow-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Question</DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="manual" className="space-y-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="ai">
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI Generate
                </TabsTrigger>
              </TabsList>
              <TabsContent value="manual">
                <QuestionForm
                  onSubmit={addQuestion}
                  onCancel={() => setIsDialogOpen(false)}
                />
              </TabsContent>
              <TabsContent value="ai">
                <AIQuestionGenerator
                  onAddQuestions={(questions) => {
                    addMultipleQuestions(questions);
                    setIsDialogOpen(false);
                  }}
                />
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {!quizStarted ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="gradient-card shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Quiz Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Select value={quizSettings.subject} onValueChange={(value) => 
                  setQuizSettings(prev => ({ ...prev, subject: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {subjects.map(subject => (
                      <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={quizSettings.difficulty} onValueChange={(value) => 
                  setQuizSettings(prev => ({ ...prev, difficulty: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Difficulties</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="type">Question Type</Label>
                <Select value={quizSettings.type} onValueChange={(value) => 
                  setQuizSettings(prev => ({ ...prev, type: value }))
                }>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                    <SelectItem value="true-false">True/False</SelectItem>
                    <SelectItem value="short-answer">Short Answer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={startQuiz}
                className="w-full gradient-primary shadow-primary"
                disabled={appData.questions.length === 0}
              >
                <Shuffle className="h-4 w-4 mr-2" />
                Start Quiz
              </Button>
              
              {appData.questions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center">
                  Add some questions first to start a quiz
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="gradient-card shadow-soft">
            <CardHeader>
              <CardTitle>Question Bank</CardTitle>
            </CardHeader>
            <CardContent>
              {appData.questions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No questions yet</p>
                  <p className="text-sm">Add your first question to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{appData.questions.length}</div>
                      <div className="text-muted-foreground">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{subjects.length}</div>
                      <div className="text-muted-foreground">Subjects</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {appData.questions.filter(q => q.difficulty === 'hard').length}
                      </div>
                      <div className="text-muted-foreground">Hard</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {appData.questions.slice(0, 3).map(question => (
                      <div key={question.id} className="p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-medium truncate flex-1 mr-2">
                            {question.question}
                          </p>
                          <div className="flex gap-1">
                            <Badge variant="outline" className="text-xs">
                              {question.subject}
                            </Badge>
                            <Badge variant="outline" className="text-xs capitalize">
                              {question.difficulty}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                    {appData.questions.length > 3 && (
                      <p className="text-sm text-muted-foreground text-center">
                        And {appData.questions.length - 3} more questions...
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="gradient-card shadow-soft max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Question {currentQuestionIndex + 1} of {filteredQuestions.length}</span>
              <div className="flex gap-2">
                <Badge variant="outline">{currentQuestion?.subject}</Badge>
                <Badge variant="outline" className="capitalize">{currentQuestion?.difficulty}</Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentQuestion && (
              <>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">{currentQuestion.question}</h3>
                  
                  {currentQuestion.type === 'multiple-choice' && currentQuestion.options && (
                    <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                      {currentQuestion.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={option} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`}>{option}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                  
                  {currentQuestion.type === 'true-false' && (
                    <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="true" id="true" />
                        <Label htmlFor="true">True</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="false" id="false" />
                        <Label htmlFor="false">False</Label>
                      </div>
                    </RadioGroup>
                  )}
                  
                  {currentQuestion.type === 'short-answer' && (
                    <Input
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Type your answer here..."
                    />
                  )}
                </div>

                {showResult && (
                  <div className={`p-4 rounded-lg ${isCorrect ? 'bg-success-light' : 'bg-destructive/10'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : (
                        <X className="h-5 w-5 text-destructive" />
                      )}
                      <span className={`font-semibold ${isCorrect ? 'text-success' : 'text-destructive'}`}>
                        {isCorrect ? 'Correct!' : 'Incorrect'}
                      </span>
                    </div>
                    {!isCorrect && (
                      <p className="text-sm">
                        Correct answer: <strong>{currentQuestion.correctAnswer}</strong>
                      </p>
                    )}
                    {currentQuestion.explanation && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {currentQuestion.explanation}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Score: {score}/{currentQuestionIndex + (showResult ? 1 : 0)}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={resetQuiz}>
                      Exit Quiz
                    </Button>
                    
                    {!showResult ? (
                      <Button 
                        onClick={submitAnswer}
                        disabled={
                          (currentQuestion.type === 'short-answer' && !userAnswer.trim()) ||
                          (currentQuestion.type !== 'short-answer' && !selectedAnswer)
                        }
                      >
                        Submit Answer
                      </Button>
                    ) : (
                      <Button onClick={nextQuestion}>
                        {currentQuestionIndex < filteredQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {!quizStarted && filteredQuestions.length > 0 && (
        <Card className="gradient-card shadow-soft max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <h3 className="text-xl font-semibold mb-2">Quiz Complete!</h3>
            <div className="text-3xl font-bold text-primary mb-2">
              {score}/{filteredQuestions.length}
            </div>
            <p className="text-muted-foreground mb-4">
              {Math.round((score / filteredQuestions.length) * 100)}% correct
            </p>
            <Button onClick={resetQuiz} className="gradient-primary shadow-primary">
              Take Another Quiz
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}