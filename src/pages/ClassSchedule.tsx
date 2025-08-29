import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Clock } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData, Class } from "@/types";
import { ClassForm } from "@/components/ClassForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ClassSchedule() {
  const [appData, setAppData] = useLocalStorage<AppData>('studentLifeData', initialData);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const addClass = (newClass: Omit<Class, 'id'>) => {
    const classWithId = { ...newClass, id: Date.now().toString() };
    setAppData(prev => ({
      ...prev,
      classes: [...prev.classes, classWithId]
    }));
    setIsDialogOpen(false);
  };

  const updateClass = (updatedClass: Class) => {
    setAppData(prev => ({
      ...prev,
      classes: prev.classes.map(c => c.id === updatedClass.id ? updatedClass : c)
    }));
    setEditingClass(null);
    setIsDialogOpen(false);
  };

  const deleteClass = (id: string) => {
    setAppData(prev => ({
      ...prev,
      classes: prev.classes.filter(c => c.id !== id)
    }));
  };

  const getClassesForDay = (day: string) => {
    return appData.classes
      .filter(c => c.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Class Schedule 📅</h1>
          <p className="text-muted-foreground">Manage your weekly class schedule</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary shadow-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingClass ? 'Edit Class' : 'Add New Class'}</DialogTitle>
            </DialogHeader>
            <ClassForm
              initialData={editingClass}
              onSubmit={editingClass ? updateClass : addClass}
              onCancel={() => {
                setEditingClass(null);
                setIsDialogOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {DAYS.map(day => {
          const dayClasses = getClassesForDay(day);
          return (
            <Card key={day} className="gradient-card shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg flex items-center justify-between">
                  {day}
                  <span className="text-sm font-normal text-muted-foreground">
                    {dayClasses.length} classes
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dayClasses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No classes scheduled</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dayClasses.map(classItem => (
                      <div
                        key={classItem.id}
                        className="p-3 rounded-lg bg-muted/30 border-l-4 transition-smooth hover:shadow-soft"
                        style={{ borderLeftColor: `hsl(var(--subject-${classItem.color}))` }}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-sm">{classItem.subject}</h4>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingClass(classItem);
                                setIsDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteClass(classItem.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">
                          {classItem.startTime} - {classItem.endTime}
                        </p>
                        <p className="text-xs text-muted-foreground mb-1">
                          {classItem.instructor}
                        </p>
                        {classItem.location && (
                          <p className="text-xs text-muted-foreground">
                            📍 {classItem.location}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}