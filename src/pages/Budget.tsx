import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AppData, BudgetEntry } from "@/types";
import { BudgetForm } from "@/components/BudgetForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const initialData: AppData = {
  classes: [],
  budgetEntries: [],
  studyTasks: [],
  questions: [],
  studySessions: []
};

export default function Budget() {
  const [appData, setAppData] = useLocalStorage<AppData>('studentLifeData', initialData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [entryType, setEntryType] = useState<'income' | 'expense'>('income');

  const addBudgetEntry = (newEntry: Omit<BudgetEntry, 'id'>) => {
    const entryWithId = { ...newEntry, id: Date.now().toString() };
    setAppData(prev => ({
      ...prev,
      budgetEntries: [...prev.budgetEntries, entryWithId]
    }));
    setIsDialogOpen(false);
  };

  const deleteBudgetEntry = (id: string) => {
    setAppData(prev => ({
      ...prev,
      budgetEntries: prev.budgetEntries.filter(e => e.id !== id)
    }));
  };

  const totalIncome = appData.budgetEntries
    .filter(entry => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.amount, 0);

  const totalExpenses = appData.budgetEntries
    .filter(entry => entry.type === 'expense')
    .reduce((sum, entry) => sum + entry.amount, 0);

  const balance = totalIncome - totalExpenses;

  const incomeEntries = appData.budgetEntries
    .filter(entry => entry.type === 'income')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const expenseEntries = appData.budgetEntries
    .filter(entry => entry.type === 'expense')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Budget Tracker 💰</h1>
          <p className="text-muted-foreground">Manage your income and expenses</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                onClick={() => setEntryType('income')}
                className="border-success text-success hover:bg-success hover:text-success-foreground"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Income
              </Button>
            </DialogTrigger>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                onClick={() => setEntryType('expense')}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New {entryType === 'income' ? 'Income' : 'Expense'}</DialogTitle>
              </DialogHeader>
              <BudgetForm
                type={entryType}
                onSubmit={addBudgetEntry}
                onCancel={() => setIsDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">${totalIncome.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {incomeEntries.length} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {expenseEntries.length} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <DollarSign className={`h-4 w-4 ${balance >= 0 ? 'text-success' : 'text-destructive'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-success' : 'text-destructive'}`}>
              ${balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {balance >= 0 ? 'Positive balance' : 'Over budget'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="gradient-card shadow-soft">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="income">Income</TabsTrigger>
              <TabsTrigger value="expenses">Expenses</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="space-y-4">
              {appData.budgetEntries.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No transactions yet</p>
                  <p className="text-sm">Add your first income or expense to get started</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {appData.budgetEntries
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map(entry => (
                      <div key={entry.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${entry.type === 'income' ? 'bg-success' : 'bg-destructive'}`} />
                          <div>
                            <p className="font-medium">{entry.category}</p>
                            <p className="text-sm text-muted-foreground">{entry.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${entry.type === 'income' ? 'text-success' : 'text-destructive'}`}>
                            {entry.type === 'income' ? '+' : '-'}${entry.amount.toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(entry.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="income" className="space-y-2">
              {incomeEntries.map(entry => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-success-light rounded-lg">
                  <div>
                    <p className="font-medium">{entry.category}</p>
                    <p className="text-sm text-muted-foreground">{entry.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-success">+${entry.amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </TabsContent>
            
            <TabsContent value="expenses" className="space-y-2">
              {expenseEntries.map(entry => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="font-medium">{entry.category}</p>
                    <p className="text-sm text-muted-foreground">{entry.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-destructive">-${entry.amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString()}
                    </p>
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