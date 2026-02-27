export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'on_hold';

export interface Task {
  id?: string;
  title: string;
  description: string;
  status: TaskStatus;
  userId: string;
  additionalData: TaskAdditionalData;
}

export interface TaskAdditionalData {
  comments: string[];
  [key: string]: any;
}
