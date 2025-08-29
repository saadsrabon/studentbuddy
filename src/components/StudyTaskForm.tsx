import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StudyTask } from "@/types";

interface StudyTaskFormProps {
  initialData?: StudyTask | null;
  onSubmit: (data: Omit<StudyTask, 'id'> | StudyTask) => void;
  onCancel: () => void;
}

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

export function StudyTaskForm({ initialData, onSubmit, onCancel }: StudyTaskFormProps) {
  const [formData, setFormData] = useState({
    subject: initialData?.subject || '',
    topic: initialData?.topic || '',
    priority: initialData?.priority || 'medium' as 'low' | 'medium' | 'high',
    deadline: initialData?.deadline || '',
    estimatedTime: initialData?.estimatedTime?.toString() || '',
    notes: initialData?.notes || '',
    completed: initialData?.completed || false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.topic.trim()) newErrors.topic = 'Topic is required';
    if (!formData.deadline) newErrors.deadline = 'Deadline is required';
    
    if (formData.estimatedTime) {
      const time = parseInt(formData.estimatedTime);
      if (isNaN(time) || time <= 0) {
        newErrors.estimatedTime = 'Estimated time must be a positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const taskData = {
        subject: formData.subject,
        topic: formData.topic,
        priority: formData.priority,
        deadline: formData.deadline,
        completed: formData.completed,
        ...(formData.estimatedTime && { estimatedTime: parseInt(formData.estimatedTime) }),
        ...(formData.notes && { notes: formData.notes })
      };

      if (initialData) {
        onSubmit({ ...initialData, ...taskData });
      } else {
        onSubmit(taskData);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="subject">Subject *</Label>
        <Select value={formData.subject} onValueChange={(value) => setFormData({ ...formData, subject: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select subject" />
          </SelectTrigger>
          <SelectContent>
            {SUBJECTS.map(subject => (
              <SelectItem key={subject} value={subject}>{subject}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.subject && <p className="text-sm text-destructive mt-1">{errors.subject}</p>}
      </div>

      <div>
        <Label htmlFor="topic">Topic/Task *</Label>
        <Input
          id="topic"
          value={formData.topic}
          onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
          placeholder="e.g., Chapter 5 Review, Essay on World War II"
        />
        {errors.topic && <p className="text-sm text-destructive mt-1">{errors.topic}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Select value={formData.priority} onValueChange={(value: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low Priority</SelectItem>
              <SelectItem value="medium">Medium Priority</SelectItem>
              <SelectItem value="high">High Priority</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="deadline">Deadline *</Label>
          <Input
            id="deadline"
            type="date"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
          />
          {errors.deadline && <p className="text-sm text-destructive mt-1">{errors.deadline}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="estimatedTime">Estimated Time (minutes)</Label>
        <Input
          id="estimatedTime"
          type="number"
          min="1"
          value={formData.estimatedTime}
          onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
          placeholder="e.g., 60"
        />
        {errors.estimatedTime && <p className="text-sm text-destructive mt-1">{errors.estimatedTime}</p>}
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes or details..."
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="gradient-primary shadow-primary">
          {initialData ? 'Update Task' : 'Add Task'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}