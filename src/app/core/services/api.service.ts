import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Reemplaza estas URLs con tus endpoints reales
  private readonly USERS_URL = 'TU_ENDPOINT_AQUI/users';
  private readonly TASKS_URL = 'TU_ENDPOINT_AQUI/tasks';

  constructor(private http: HttpClient) {}

  // --- Usuarios ---

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.USERS_URL).pipe(
      catchError(this.handleError)
    );
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(this.USERS_URL, user).pipe(
      catchError(this.handleError)
    );
  }

  // --- Tareas ---

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.TASKS_URL).pipe(
      catchError(this.handleError)
    );
  }

  getTasksByUserId(userId: string): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.TASKS_URL}?userId=${userId}`).pipe(
      catchError(this.handleError)
    );
  }

  createTask(task: Task): Observable<Task> {
    return this.http.post<Task>(this.TASKS_URL, task).pipe(
      catchError(this.handleError)
    );
  }

  updateTask(id: string, task: Partial<Task>): Observable<Task> {
    return this.http.patch<Task>(`${this.TASKS_URL}/${id}`, task).pipe(
      catchError(this.handleError)
    );
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.TASKS_URL}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ha ocurrido un error inesperado.';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // El backend retornó un código de respuesta no exitoso
      errorMessage = `Código de error: ${error.status}\nMensaje: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
