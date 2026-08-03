import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ExpenseForm, ExpenseFormInput } from '../models/expense-form';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7297/api/ExpenseForms';

  getAll(): Observable<ExpenseForm[]> {
    return this.http.get<ExpenseForm[]>(this.apiUrl);
  }

  getById(id: number): Observable<ExpenseForm> {
    return this.http.get<ExpenseForm>(`${this.apiUrl}/${id}`);
  }

  create(expenseForm: ExpenseFormInput): Observable<ExpenseForm> {
    return this.http.post<ExpenseForm>(this.apiUrl, expenseForm);
  }

  update(id: number, expenseForm: ExpenseFormInput): Observable<ExpenseForm> {
    return this.http.put<ExpenseForm>(`${this.apiUrl}/${id}`, expenseForm);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
