import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, RefreshCw, Plus, Zap, Brain, Bot } from "lucide-react";
import { Question } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface AIQuestionGeneratorProps {
  onAddQuestions: (questions: Omit<Question, 'id'>[]) => void;
}

type AIProvider = 'openai' | 'gemini' | 'claude';

interface AIProviderConfig {
  name: string;
  icon: any;
  description: string;
  keyLabel: string;
  keyPlaceholder: string;
  isFree?: boolean;
}

const AI_PROVIDERS: Record<AIProvider, AIProviderConfig> = {
  openai: {
    name: 'OpenAI GPT',
    icon: Brain,
    description: 'GPT-4 and GPT-3.5 models',
    keyLabel: 'OpenAI API Key',
    keyPlaceholder: 'sk-...',
  },
  gemini: {
    name: 'Google Gemini',
    icon: Zap,
    description: 'Free tier available',
    keyLabel: 'Gemini API Key',
    keyPlaceholder: 'AIza...',
    isFree: true,
  },
  claude: {
    name: 'Anthropic Claude',
    icon: Bot,
    description: 'Claude 3 models',
    keyLabel: 'Claude API Key',
    keyPlaceholder: 'sk-ant-...',
  },
};

const SUBJECTS = [
  'Mathematics',
  'Science', 
  'English',
  'History',
  'Art',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Literature',
  'Other'
];

export function AIQuestionGenerator({ onAddQuestions }: AIQuestionGeneratorProps) {
  const [provider, setProvider] = useState<AIProvider>('gemini');
  const [apiKeys, setApiKeys] = useLocalStorage('ai_api_keys', {
    openai: '',
    gemini: '',
    claude: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Omit<Question, 'id'>[]>([]);
  const [settings, setSettings] = useState({
    topic: '',
    subject: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    questionType: 'mixed' as 'multiple-choice' | 'true-false' | 'short-answer' | 'mixed',
    count: '5',
    customPrompt: ''
  });
  const { toast } = useToast();

  const updateApiKey = (key: string) => {
    setApiKeys(prev => ({ ...prev, [provider]: key }));
  };

  const currentApiKey = apiKeys[provider];

  const generateWithOpenAI = async (prompt: string) => {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${currentApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an educational AI that generates high-quality quiz questions. Always respond with valid JSON format as requested.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  };

  const generateWithGemini = async (prompt: string) => {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${currentApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  };

  const generateWithClaude = async (prompt: string) => {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': currentApiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.content[0].text;
  };

  const generateQuestions = async () => {
    if (!currentApiKey) {
      toast({
        title: "API Key Required",
        description: `Please enter your ${AI_PROVIDERS[provider].name} API key to generate questions.`,
        variant: "destructive"
      });
      return;
    }

    if (!settings.topic && !settings.customPrompt) {
      toast({
        title: "Topic Required", 
        description: "Please enter a topic or custom prompt.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const prompt = settings.customPrompt || 
        `Generate ${settings.count} ${settings.difficulty} ${settings.questionType === 'mixed' ? 'mixed type' : settings.questionType} questions about ${settings.topic} for ${settings.subject || 'general'} studies.

For each question, provide:
1. The question text
2. For multiple choice: 4 options (A, B, C, D)
3. The correct answer
4. A brief explanation
5. Question type (multiple-choice, true-false, or short-answer)

Return the response as a JSON array with this structure:
[
  {
    "question": "Question text here",
    "type": "multiple-choice",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "explanation": "Explanation here",
    "difficulty": "${settings.difficulty}",
    "subject": "${settings.subject || 'General'}"
  }
]

For true/false questions, use "true" or "false" as correctAnswer.
For short-answer questions, omit the options array.
Ensure questions are educational and accurate.`;

      let content: string;
      
      switch (provider) {
        case 'openai':
          content = await generateWithOpenAI(prompt);
          break;
        case 'gemini':
          content = await generateWithGemini(prompt);
          break;
        case 'claude':
          content = await generateWithClaude(prompt);
          break;
        default:
          throw new Error('Unsupported AI provider');
      }
      
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('Invalid response format from AI');
      }

      const questions = JSON.parse(jsonMatch[0]) as Omit<Question, 'id'>[];
      setGeneratedQuestions(questions);
      
      toast({
        title: "Questions Generated! ✨",
        description: `Successfully generated ${questions.length} questions using ${AI_PROVIDERS[provider].name}.`
      });

    } catch (error) {
      console.error('Error generating questions:', error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate questions. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addAllQuestions = () => {
    onAddQuestions(generatedQuestions);
    setGeneratedQuestions([]);
    toast({
      title: "Questions Added! 🎉",
      description: `Added ${generatedQuestions.length} questions to your question bank.`
    });
  };

  const addSingleQuestion = (index: number) => {
    const question = generatedQuestions[index];
    onAddQuestions([question]);
    setGeneratedQuestions(prev => prev.filter((_, i) => i !== index));
    toast({
      title: "Question Added!",
      description: "Question added to your question bank."
    });
  };

  const currentProvider = AI_PROVIDERS[provider];
  const ProviderIcon = currentProvider.icon;

  return (
    <div className="space-y-6">
      <Card className="gradient-card shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Question Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="provider">AI Provider</Label>
            <Select value={provider} onValueChange={(value: AIProvider) => setProvider(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(AI_PROVIDERS).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex items-center gap-2">
                      <config.icon className="h-4 w-4" />
                      <span>{config.name}</span>
                      {config.isFree && <Badge variant="outline" className="text-xs">Free</Badge>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">{currentProvider.description}</p>
          </div>

          {!currentApiKey && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-yellow-800 dark:text-yellow-200 mb-2">
                <ProviderIcon className="h-4 w-4" />
                <strong>{currentProvider.keyLabel} Required</strong>
                {currentProvider.isFree && <Badge variant="outline" className="text-xs">Free API</Badge>}
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
                {provider === 'gemini' && 'Get your free API key from Google AI Studio (https://aistudio.google.com/app/apikey)'}
                {provider === 'openai' && 'Get your API key from OpenAI Platform (https://platform.openai.com/api-keys)'}
                {provider === 'claude' && 'Get your API key from Anthropic Console (https://console.anthropic.com)'}
              </p>
              <div>
                <Label htmlFor="api-key">{currentProvider.keyLabel}</Label>
                <Input
                  id="api-key"
                  type="password"
                  value={currentApiKey}
                  onChange={(e) => updateApiKey(e.target.value)}
                  placeholder={currentProvider.keyPlaceholder}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Select value={settings.subject} onValueChange={(value) => 
                setSettings(prev => ({ ...prev, subject: value }))
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map(subject => (
                    <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select value={settings.difficulty} onValueChange={(value: 'easy' | 'medium' | 'hard') => 
                setSettings(prev => ({ ...prev, difficulty: value }))
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="question-type">Question Type</Label>
              <Select value={settings.questionType} onValueChange={(value: any) => 
                setSettings(prev => ({ ...prev, questionType: value }))
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mixed">Mixed Types</SelectItem>
                  <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                  <SelectItem value="true-false">True/False</SelectItem>
                  <SelectItem value="short-answer">Short Answer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="count">Number of Questions</Label>
              <Select value={settings.count} onValueChange={(value) => 
                setSettings(prev => ({ ...prev, count: value }))
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Questions</SelectItem>
                  <SelectItem value="5">5 Questions</SelectItem>
                  <SelectItem value="10">10 Questions</SelectItem>
                  <SelectItem value="15">15 Questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="topic">Topic</Label>
            <Input
              id="topic"
              value={settings.topic}
              onChange={(e) => setSettings(prev => ({ ...prev, topic: e.target.value }))}
              placeholder="e.g., World War II, Photosynthesis, Algebra..."
            />
          </div>

          <div>
            <Label htmlFor="custom-prompt">Custom Prompt (Optional)</Label>
            <Textarea
              id="custom-prompt"
              value={settings.customPrompt}
              onChange={(e) => setSettings(prev => ({ ...prev, customPrompt: e.target.value }))}
              placeholder="Enter a custom prompt for more specific question generation..."
              rows={3}
            />
          </div>

          <Button 
            onClick={generateQuestions}
            disabled={isLoading || !currentApiKey}
            className="w-full gradient-primary shadow-primary"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating with {currentProvider.name}...
              </>
            ) : (
              <>
                <ProviderIcon className="h-4 w-4 mr-2" />
                Generate with {currentProvider.name}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedQuestions.length > 0 && (
        <Card className="gradient-card shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generated Questions ({generatedQuestions.length})</span>
              <div className="flex gap-2">
                <Button onClick={() => setGeneratedQuestions([])} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear
                </Button>
                <Button onClick={addAllQuestions} size="sm" className="gradient-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Add All
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {generatedQuestions.map((question, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">{question.subject}</Badge>
                      <Badge variant="outline" className="text-xs capitalize">{question.difficulty}</Badge>
                      <Badge variant="outline" className="text-xs capitalize">{question.type}</Badge>
                    </div>
                    <h4 className="font-medium mb-2">{question.question}</h4>
                    
                    {question.type === 'multiple-choice' && question.options && (
                      <div className="text-sm space-y-1">
                        {question.options.map((option, optIndex) => (
                          <div key={optIndex} className={`pl-4 ${option === question.correctAnswer ? 'text-success font-medium' : 'text-muted-foreground'}`}>
                            {String.fromCharCode(65 + optIndex)}. {option}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {question.type !== 'multiple-choice' && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Answer: </span>
                        <span className="text-success font-medium">{question.correctAnswer}</span>
                      </div>
                    )}
                    
                    {question.explanation && (
                      <div className="text-sm text-muted-foreground mt-2">
                        <span className="font-medium">Explanation: </span>{question.explanation}
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    onClick={() => addSingleQuestion(index)}
                    size="sm"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}