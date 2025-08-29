import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, DollarSign, BookOpen, Clock, Plus } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData } from "@/types";
import { Link } from "react-router-dom";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

export default function Dashboard() {
  const [appData] = useLocalStorage<AppData>('studentLifeData', initialData);

  const todayClasses = appData.classes.filter(c => {
    const today = new Date().toLocaleDateString('en-us', { weekday: 'long' });
    return c.day.toLowerCase() === today.toLowerCase();
  });

  const incompleteTasks = appData.studyTasks.filter(task => !task.completed);
  const highPriorityTasks = incompleteTasks.filter(task => task.priority === 'high');

  const totalIncome = appData.budgetEntries
    .filter(entry => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.amount, 0);

  const totalExpenses = appData.budgetEntries
    .filter(entry => entry.type === 'expense')
    .reduce((sum, entry) => sum + entry.amount, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
        <p className="text-muted-foreground">
          Here's your overview for today, {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="gradient-card shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayClasses.length}</div>
            <p className="text-xs text-muted-foreground">
              {todayClasses.length === 0 ? "No classes today" : "upcoming sessions"}
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-success' : 'text-destructive'}`}>
              ${balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {balance >= 0 ? "Positive balance" : "Over budget"}
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <BookOpen className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{incompleteTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {highPriorityTasks.length} high priority
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft hover:shadow-medium transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Sessions</CardTitle>
            <Clock className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appData.studySessions.length}</div>
            <p className="text-xs text-muted-foreground">
              Total sessions logged
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="gradient-card shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Today's Schedule
              <Link to="/schedule">
                <Button variant="ghost" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Class
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todayClasses.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No classes scheduled for today</p>
                <Link to="/schedule">
                  <Button className="mt-4">Add Your First Class</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {todayClasses.slice(0, 3).map((classItem) => (
                  <div
                    key={classItem.id}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full bg-subject-${classItem.color}`} />
                      <div>
                        <p className="font-medium">{classItem.subject}</p>
                        <p className="text-sm text-muted-foreground">
                          {classItem.startTime} - {classItem.endTime}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{classItem.instructor}</p>
                  </div>
                ))}
                {todayClasses.length > 3 && (
                  <Link to="/schedule">
                    <Button variant="ghost" className="w-full">
                      View {todayClasses.length - 3} more classes
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Upcoming Tasks
              <Link to="/study">
                <Button variant="ghost" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Task
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {incompleteTasks.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No pending tasks</p>
                <Link to="/study">
                  <Button className="mt-4">Create Your First Task</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {incompleteTasks.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          task.priority === 'high'
                            ? 'bg-destructive'
                            : task.priority === 'medium'
                            ? 'bg-warning'
                            : 'bg-success'
                        }`}
                      />
                      <div>
                        <p className="font-medium">{task.topic}</p>
                        <p className="text-sm text-muted-foreground">{task.subject}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {new Date(task.deadline).toLocaleDateString()}
                    </p>
                  </div>
                ))}
                {incompleteTasks.length > 3 && (
                  <Link to="/study">
                    <Button variant="ghost" className="w-full">
                      View {incompleteTasks.length - 3} more tasks
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}