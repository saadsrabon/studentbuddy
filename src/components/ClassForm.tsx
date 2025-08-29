import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Class, SubjectColor } from "@/types";

interface ClassFormProps {
  initialData?: Class | null;
  onSubmit: (data: Omit<Class, 'id'> | Class) => void;
  onCancel: () => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SUBJECT_COLORS: { value: SubjectColor; label: string }[] = [
  { value: 'math', label: 'Math (Blue)' },
  { value: 'science', label: 'Science (Green)' },
  { value: 'english', label: 'English (Purple)' },
  { value: 'history', label: 'History (Orange)' },
  { value: 'art', label: 'Art (Pink)' },
  { value: 'general', label: 'General (Gray)' }
];

export function ClassForm({ initialData, onSubmit, onCancel }: ClassFormProps) {
  const [formData, setFormData] = useState({
    subject: initialData?.subject || '',
    instructor: initialData?.instructor || '',
    day: initialData?.day || '',
    startTime: initialData?.startTime || '',
    endTime: initialData?.endTime || '',
    location: initialData?.location || '',
    color: initialData?.color || 'general' as SubjectColor
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.instructor.trim()) newErrors.instructor = 'Instructor is required';
    if (!formData.day) newErrors.day = 'Day is required';
    if (!formData.startTime) newErrors.startTime = 'Start time is required';
    if (!formData.endTime) newErrors.endTime = 'End time is required';
    
    if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
      newErrors.endTime = 'End time must be after start time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      if (initialData) {
        onSubmit({ ...initialData, ...formData });
      } else {
        onSubmit(formData);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="subject">Subject *</Label>
        <Input
          id="subject"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="e.g., Mathematics, History, etc."
        />
        {errors.subject && <p className="text-sm text-destructive mt-1">{errors.subject}</p>}
      </div>

      <div>
        <Label htmlFor="instructor">Instructor *</Label>
        <Input
          id="instructor"
          value={formData.instructor}
          onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
          placeholder="e.g., Dr. Smith, Prof. Johnson"
        />
        {errors.instructor && <p className="text-sm text-destructive mt-1">{errors.instructor}</p>}
      </div>

      <div>
        <Label htmlFor="day">Day *</Label>
        <Select value={formData.day} onValueChange={(value) => setFormData({ ...formData, day: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select day" />
          </SelectTrigger>
          <SelectContent>
            {DAYS.map(day => (
              <SelectItem key={day} value={day}>{day}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.day && <p className="text-sm text-destructive mt-1">{errors.day}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startTime">Start Time *</Label>
          <Input
            id="startTime"
            type="time"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
          />
          {errors.startTime && <p className="text-sm text-destructive mt-1">{errors.startTime}</p>}
        </div>

        <div>
          <Label htmlFor="endTime">End Time *</Label>
          <Input
            id="endTime"
            type="time"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
          />
          {errors.endTime && <p className="text-sm text-destructive mt-1">{errors.endTime}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          placeholder="e.g., Room 101, Building A"
        />
      </div>

      <div>
        <Label htmlFor="color">Color Theme</Label>
        <Select value={formData.color} onValueChange={(value: SubjectColor) => setFormData({ ...formData, color: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select color" />
          </SelectTrigger>
          <SelectContent>
            {SUBJECT_COLORS.map(color => (
              <SelectItem key={color.value} value={color.value}>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full bg-subject-${color.value}`} />
                  {color.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="gradient-primary shadow-primary">
          {initialData ? 'Update Class' : 'Add Class'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}