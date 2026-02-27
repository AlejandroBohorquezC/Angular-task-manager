import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { User } from '../../../core/models/user.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  users: User[] = [];
  loading = true;
  errorMessage = '';

  // Filtros
  filterTitle = '';
  filterStatus: TaskStatus | '' = '';
  filterUserId = '';

  statuses: { label: string, value: TaskStatus }[] = [
    { label: 'Pendiente', value: 'pending' },
    { label: 'En Progreso', value: 'in_progress' },
    { label: 'Completada', value: 'completed' },
    { label: 'En Pausa', value: 'on_hold' }
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loadTasks();
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar datos. Asegúrate de que el API esté disponible.';
        this.loading = false;
      }
    });
  }

  loadTasks() {
    this.apiService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar tareas.';
        this.loading = false;
      }
    });
  }

  get filteredTasks() {
    return this.tasks.filter(task => {
      const matchTitle = task.title.toLowerCase().includes(this.filterTitle.toLowerCase());
      const matchStatus = this.filterStatus === '' || task.status === this.filterStatus;
      const matchUser = this.filterUserId === '' || task.userId === this.filterUserId;
      return matchTitle && matchStatus && matchUser;
    });
  }

  getUserName(userId: string): string {
    const user = this.users.find(u => u.id === userId || u.email === userId);
    return user ? user.name : 'Usuario Desconocido';
  }

  updateTaskStatus(task: Task, newStatus: TaskStatus) {
    if (!task.id) return;
    
    this.apiService.updateTask(task.id, { status: newStatus }).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex(t => t.id === updatedTask.id);
        if (index !== -1) {
          this.tasks[index] = updatedTask;
        }
      },
      error: (err) => {
        alert('Error al actualizar el estado: ' + err.message);
      }
    });
  }

  deleteTask(id?: string) {
    if (!id || !confirm('¿Estás seguro de que deseas eliminar esta tarea?')) return;

    this.apiService.deleteTask(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== id);
      },
      error: (err) => {
        alert('Error al eliminar la tarea: ' + err.message);
      }
    });
  }

  getStatusClass(status: TaskStatus): string {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'on_hold': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  addComment(task: Task) {
    const comment = prompt('Añadir un comentario:');
    if (comment && task.id) {
      const updatedComments = [...(task.additionalData?.comments || []), comment];
      this.apiService.updateTask(task.id, { 
        additionalData: { ...task.additionalData, comments: updatedComments } 
      }).subscribe({
        next: (updatedTask) => {
          const index = this.tasks.findIndex(t => t.id === updatedTask.id);
          if (index !== -1) {
            this.tasks[index] = updatedTask;
          }
        },
        error: (err) => alert('Error al añadir comentario: ' + err.message)
      });
    }
  }
}
