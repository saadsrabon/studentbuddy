import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Question } from "@/types";
import { Plus, Trash2 } from "lucide-react";

interface QuestionFormProps {
  onSubmit: (data: Omit<Question, 'id'>) => void;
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

export function QuestionForm({ onSubmit, onCancel }: QuestionFormProps) {
  const [formData, setFormData] = useState({
    type: 'multiple-choice' as Question['type'],
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    difficulty: 'medium' as Question['difficulty'],
    subject: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.question.trim()) newErrors.question = 'Question is required';
    if (!formData.subject) newErrors.subject = 'Subject is required';
    if (!formData.correctAnswer.trim()) newErrors.correctAnswer = 'Correct answer is required';

    if (formData.type === 'multiple-choice') {
      const filledOptions = formData.options.filter(opt => opt.trim());
      if (filledOptions.length < 2) {
        newErrors.options = 'At least 2 options are required for multiple choice';
      }
      if (!formData.options.includes(formData.correctAnswer)) {
        newErrors.correctAnswer = 'Correct answer must be one of the options';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const questionData: Omit<Question, 'id'> = {
        type: formData.type,
        question: formData.question,
        correctAnswer: formData.correctAnswer,
        difficulty: formData.difficulty,
        subject: formData.subject,
        ...(formData.type === 'multiple-choice' && { 
          options: formData.options.filter(opt => opt.trim()) 
        }),
        ...(formData.explanation && { explanation: formData.explanation })
      };

      onSubmit(questionData);
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ''] });
  };

  const removeOption = (index: number) => {
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="type">Question Type</Label>
          <Select value={formData.type} onValueChange={(value: Question['type']) => {
            setFormData({ 
              ...formData, 
              type: value,
              correctAnswer: '',
              options: value === 'multiple-choice' ? ['', '', '', ''] : []
            });
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
              <SelectItem value="true-false">True/False</SelectItem>
              <SelectItem value="short-answer">Short Answer</SelectItem>
            </SelectContent>
          </Select>
        </div>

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
      </div>

      <div>
        <Label htmlFor="question">Question *</Label>
        <Textarea
          id="question"
          value={formData.question}
          onChange={(e) => setFormData({ ...formData, question: e.target.value })}
          placeholder="Enter your question here..."
          rows={3}
        />
        {errors.question && <p className="text-sm text-destructive mt-1">{errors.question}</p>}
      </div>

      {formData.type === 'multiple-choice' && (
        <div>
          <Label>Answer Options *</Label>
          <div className="space-y-2">
            {formData.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
                {formData.options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeOption(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {formData.options.length < 6 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addOption}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Option
              </Button>
            )}
          </div>
          {errors.options && <p className="text-sm text-destructive mt-1">{errors.options}</p>}
        </div>
      )}

      <div>
        <Label>Correct Answer *</Label>
        {formData.type === 'multiple-choice' ? (
          <RadioGroup 
            value={formData.correctAnswer} 
            onValueChange={(value) => setFormData({ ...formData, correctAnswer: value })}
          >
            {formData.options.filter(opt => opt.trim()).map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`correct-${index}`} />
                <Label htmlFor={`correct-${index}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        ) : formData.type === 'true-false' ? (
          <RadioGroup 
            value={formData.correctAnswer} 
            onValueChange={(value) => setFormData({ ...formData, correctAnswer: value })}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="true" id="true" />
              <Label htmlFor="true">True</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="false" id="false" />
              <Label htmlFor="false">False</Label>
            </div>
          </RadioGroup>
        ) : (
          <Input
            value={formData.correctAnswer}
            onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
            placeholder="Enter the correct answer"
          />
        )}
        {errors.correctAnswer && <p className="text-sm text-destructive mt-1">{errors.correctAnswer}</p>}
      </div>

      <div>
        <Label htmlFor="difficulty">Difficulty</Label>
        <Select value={formData.difficulty} onValueChange={(value: Question['difficulty']) => setFormData({ ...formData, difficulty: value })}>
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

      <div>
        <Label htmlFor="explanation">Explanation (Optional)</Label>
        <Textarea
          id="explanation"
          value={formData.explanation}
          onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
          placeholder="Explain why this is the correct answer..."
          rows={2}
        />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" className="gradient-primary shadow-primary">
          Add Question
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}