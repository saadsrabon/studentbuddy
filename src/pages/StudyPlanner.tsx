import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, CheckCircle, Circle, AlertCircle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData, StudyTask } from "@/types";
import { StudyTaskForm } from "@/components/StudyTaskForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

export default function StudyPlanner() {
  const [appData, setAppData] = useLocalStorage<AppData>('studentLifeData', initialData);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const addTask = (newTask: Omit<StudyTask, 'id'>) => {
    const taskWithId = { ...newTask, id: Date.now().toString() };
    setAppData(prev => ({
      ...prev,
      studyTasks: [...prev.studyTasks, taskWithId]
    }));
    setIsDialogOpen(false);
  };

  const updateTask = (updatedTask: StudyTask) => {
    setAppData(prev => ({
      ...prev,
      studyTasks: prev.studyTasks.map(t => t.id === updatedTask.id ? updatedTask : t)
    }));
    setEditingTask(null);
    setIsDialogOpen(false);
  };

  const toggleTaskComplete = (id: string) => {
    setAppData(prev => ({
      ...prev,
      studyTasks: prev.studyTasks.map(t => 
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    }));
  };

  const deleteTask = (id: string) => {
    setAppData(prev => ({
      ...prev,
      studyTasks: prev.studyTasks.filter(t => t.id !== id)
    }));
  };

  const incompleteTasks = appData.studyTasks.filter(t => !t.completed);
  const completedTasks = appData.studyTasks.filter(t => t.completed);
  const overdueTasks = incompleteTasks.filter(t => new Date(t.deadline) < new Date());

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-destructive bg-destructive/10';
      case 'medium': return 'text-warning bg-warning/10';
      case 'low': return 'text-success bg-success/10';
      default: return 'text-muted-foreground bg-muted/10';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertCircle className="h-3 w-3" />;
      case 'medium': return <Clock className="h-3 w-3" />;
      case 'low': return <Circle className="h-3 w-3" />;
      default: return <Circle className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Study Planner 📚</h1>
          <p className="text-muted-foreground">Organize your study tasks and goals</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary shadow-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTask ? 'Edit Task' : 'Add New Study Task'}</DialogTitle>
            </DialogHeader>
            <StudyTaskForm
              initialData={editingTask}
              onSubmit={editingTask ? updateTask : addTask}
              onCancel={() => {
                setEditingTask(null);
                setIsDialogOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Circle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appData.studyTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {incompleteTasks.length} pending
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{completedTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {appData.studyTasks.length > 0 
                ? `${Math.round((completedTasks.length / appData.studyTasks.length) * 100)}% complete`
                : 'No tasks yet'
              }
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {overdueTasks.length === 0 ? 'All on track' : 'Need attention'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="gradient-card shadow-soft">
        <CardHeader>
          <CardTitle>Study Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pending">Pending ({incompleteTasks.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completedTasks.length})</TabsTrigger>
              <TabsTrigger value="overdue">Overdue ({overdueTasks.length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="space-y-4">
              {incompleteTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending tasks</p>
                  <p className="text-sm">All caught up! Add a new task to get started.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {incompleteTasks
                    .sort((a, b) => {
                      const priorityOrder = { high: 3, medium: 2, low: 1 };
                      return priorityOrder[b.priority] - priorityOrder[a.priority];
                    })
                    .map(task => (
                      <div key={task.id} className="p-4 bg-muted/30 rounded-lg space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={task.completed}
                              onCheckedChange={() => toggleTaskComplete(task.id)}
                              className="mt-1"
                            />
                            <div className="space-y-1">
                              <h4 className="font-semibold">{task.topic}</h4>
                              <p className="text-sm text-muted-foreground">{task.subject}</p>
                              {task.notes && (
                                <p className="text-xs text-muted-foreground">{task.notes}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(task.priority)}>
                              {getPriorityIcon(task.priority)}
                              <span className="ml-1 capitalize">{task.priority}</span>
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingTask(task);
                                setIsDialogOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                          {task.estimatedTime && (
                            <span>{task.estimatedTime} minutes</span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="completed" className="space-y-3">
              {completedTasks.map(task => (
                <div key={task.id} className="p-4 bg-success-light rounded-lg opacity-75">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-success" />
                    <div>
                      <h4 className="font-semibold line-through">{task.topic}</h4>
                      <p className="text-sm text-muted-foreground">{task.subject}</p>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>
            
            <TabsContent value="overdue" className="space-y-3">
              {overdueTasks.map(task => (
                <div key={task.id} className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => toggleTaskComplete(task.id)}
                        className="mt-1"
                      />
                      <div>
                        <h4 className="font-semibold text-destructive">{task.topic}</h4>
                        <p className="text-sm text-muted-foreground">{task.subject}</p>
                        <p className="text-xs text-destructive">
                          Overdue by {Math.ceil((new Date().getTime() - new Date(task.deadline).getTime()) / (1000 * 60 * 60 * 24))} days
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-destructive text-destructive-foreground">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Overdue
                    </Badge>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}