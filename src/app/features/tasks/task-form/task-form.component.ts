import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Router } from '@angular/router';
import { User } from '../../../core/models/user.model';
import { TaskStatus } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  users: User[] = [];
  loading = false;
  usersLoading = true;
  errorMessage = '';
  successMessage = '';

  statuses: { label: string, value: TaskStatus }[] = [
    { label: 'Pendiente', value: 'pending' },
    { label: 'En Progreso', value: 'in_progress' },
    { label: 'Completada', value: 'completed' },
    { label: 'En Pausa', value: 'on_hold' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required]],
      status: ['pending', [Validators.required]],
      userId: ['', [Validators.required]],
      comment: [''] // Este se guardará dentro de additionalData.comments
    });
  }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.usersLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Error al cargar usuarios. Asegúrate de que el endpoint esté configurado.';
        this.usersLoading = false;
      }
    });
  }

  onSubmit() {
    if (this.taskForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.taskForm.value;
      const taskData = {
        title: formValue.title,
        description: formValue.description,
        status: formValue.status,
        userId: formValue.userId,
        additionalData: {
          comments: formValue.comment ? [formValue.comment] : []
        }
      };

      this.apiService.createTask(taskData as any).subscribe({
        next: (task) => {
          this.loading = false;
          this.successMessage = 'Tarea creada con éxito!';
          this.taskForm.reset({ status: 'pending' });
          setTimeout(() => this.router.navigate(['/tasks']), 1500);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.message;
        }
      });
    } else {
      this.markFormGroupTouched(this.taskForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if ((control as any).controls) {
        this.markFormGroupTouched(control as FormGroup);
      }
    });
  }
}
