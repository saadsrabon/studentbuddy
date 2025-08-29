import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play, Pause, RotateCcw, Coffee, BookOpen, TrendingUp } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData, StudySession } from "@/types";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

// Pomodoro presets
const PRESETS = {
  pomodoro: { focus: 25, break: 5, longBreak: 15 },
  extended: { focus: 45, break: 10, longBreak: 20 },
  short: { focus: 15, break: 3, longBreak: 10 },
  custom: { focus: 25, break: 5, longBreak: 15 }
};

export default function StudyTimer() {
  const [appData, setAppData] = useLocalStorage<AppData>('studentLifeData', initialData);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [currentMode, setCurrentMode] = useState<'focus' | 'break' | 'longBreak'>('focus');
  const [sessions, setSessions] = useState(0);
  const [preset, setPreset] = useState('pomodoro');
  const [customTimes, setCustomTimes] = useState(PRESETS.pomodoro);
  const [selectedSubject, setSelectedSubject] = useState('');
  const intervalRef = useRef<NodeJS.Timeout>();
  const { toast } = useToast();

  const currentPreset = preset === 'custom' ? customTimes : PRESETS[preset as keyof typeof PRESETS];
  const totalTime = currentMode === 'focus' 
    ? currentPreset.focus * 60 
    : currentMode === 'break' 
    ? currentPreset.break * 60 
    : currentPreset.longBreak * 60;

  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      handleTimerComplete();
    }
  }, [timeLeft, isRunning]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    // Save session to data
    const newSession: StudySession = {
      id: Date.now().toString(),
      subject: selectedSubject || 'General',
      duration: currentMode === 'focus' ? currentPreset.focus : 
                currentMode === 'break' ? currentPreset.break : currentPreset.longBreak,
      date: new Date().toISOString(),
      type: currentMode,
      completed: true
    };

    setAppData(prev => ({
      ...prev,
      studySessions: [...prev.studySessions, newSession]
    }));

    if (currentMode === 'focus') {
      setSessions(prev => prev + 1);
      toast({
        title: "Focus session complete! 🎉",
        description: `Great job! Take a ${sessions + 1 === 4 ? 'long' : 'short'} break.`
      });
      
      // Switch to break
      if (sessions + 1 === 4) {
        setCurrentMode('longBreak');
        setTimeLeft(currentPreset.longBreak * 60);
        setSessions(0);
      } else {
        setCurrentMode('break');
        setTimeLeft(currentPreset.break * 60);
      }
    } else {
      toast({
        title: "Break time over! ⏰",
        description: "Ready to focus again?"
      });
      setCurrentMode('focus');
      setTimeLeft(currentPreset.focus * 60);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setCurrentMode('focus');
    setTimeLeft(currentPreset.focus * 60);
    setSessions(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateCustomTime = (type: 'focus' | 'break' | 'longBreak', value: string) => {
    const minutes = parseInt(value) || 0;
    setCustomTimes(prev => ({ ...prev, [type]: minutes }));
    
    if (currentMode === type && !isRunning) {
      setTimeLeft(minutes * 60);
    }
  };

  const subjects = [...new Set(appData.classes.map(c => c.subject))];
  const todaySessions = appData.studySessions.filter(session => {
    const today = new Date().toDateString();
    return new Date(session.date).toDateString() === today;
  });
  const todayFocusTime = todaySessions
    .filter(s => s.type === 'focus')
    .reduce((total, s) => total + s.duration, 0);

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold">Study Timer ⏰</h1>
        <p className="text-muted-foreground">Stay focused with the Pomodoro Technique</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="gradient-card shadow-soft">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold capitalize">
                    {currentMode === 'longBreak' ? 'Long Break' : currentMode} Time
                  </h2>
                  <div className="flex items-center justify-center gap-2">
                    {currentMode === 'focus' ? (
                      <BookOpen className="h-5 w-5 text-primary" />
                    ) : (
                      <Coffee className="h-5 w-5 text-accent" />
                    )}
                    <span className="text-sm text-muted-foreground">
                      Session {sessions + 1}/4
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="text-6xl font-bold text-primary animate-float">
                    {formatTime(timeLeft)}
                  </div>
                  
                  <Progress 
                    value={progress} 
                    className="w-full h-3"
                  />
                </div>

                <div className="flex justify-center gap-4">
                  <Button
                    onClick={toggleTimer}
                    size="lg"
                    className={`px-8 ${
                      isRunning 
                        ? 'bg-warning hover:bg-warning/90' 
                        : 'gradient-primary shadow-primary'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-5 w-5 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 mr-2" />
                        Start
                      </>
                    )}
                  </Button>
                  
                  <Button onClick={resetTimer} variant="outline" size="lg">
                    <RotateCcw className="h-5 w-5 mr-2" />
                    Reset
                  </Button>
                </div>

                {currentMode === 'focus' && (
                  <div className="space-y-2">
                    <Label htmlFor="subject">Current Subject</Label>
                    <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Study</SelectItem>
                        {subjects.map(subject => (
                          <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="gradient-card shadow-soft">
            <CardHeader>
              <CardTitle>Timer Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="preset">Preset</Label>
                <Select value={preset} onValueChange={setPreset}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pomodoro">Classic Pomodoro (25/5)</SelectItem>
                    <SelectItem value="extended">Extended (45/10)</SelectItem>
                    <SelectItem value="short">Short Burst (15/3)</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {preset === 'custom' && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="focus-time">Focus Time (minutes)</Label>
                    <Input
                      id="focus-time"
                      type="number"
                      value={customTimes.focus}
                      onChange={(e) => updateCustomTime('focus', e.target.value)}
                      min="1"
                      max="120"
                    />
                  </div>
                  <div>
                    <Label htmlFor="break-time">Break Time (minutes)</Label>
                    <Input
                      id="break-time"
                      type="number"
                      value={customTimes.break}
                      onChange={(e) => updateCustomTime('break', e.target.value)}
                      min="1"
                      max="30"
                    />
                  </div>
                  <div>
                    <Label htmlFor="long-break-time">Long Break (minutes)</Label>
                    <Input
                      id="long-break-time"
                      type="number"
                      value={customTimes.longBreak}
                      onChange={(e) => updateCustomTime('longBreak', e.target.value)}
                      min="1"
                      max="60"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="gradient-card shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Today's Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{todaySessions.length}</div>
                  <div className="text-xs text-muted-foreground">Sessions</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-accent">{todayFocusTime}</div>
                  <div className="text-xs text-muted-foreground">Minutes</div>
                </div>
              </div>
              
              {todaySessions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Recent Sessions</h4>
                  {todaySessions.slice(-3).map(session => (
                    <div key={session.id} className="flex items-center justify-between text-xs p-2 bg-muted/30 rounded">
                      <span className="flex items-center gap-1">
                        {session.type === 'focus' ? <BookOpen className="h-3 w-3" /> : <Coffee className="h-3 w-3" />}
                        {session.subject}
                      </span>
                      <span>{session.duration}m</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}