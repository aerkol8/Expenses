import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AccountantExpenseForm,
  ExpenseForm,
  ExpenseFormInput,
  ManagerExpenseForm,
  RequestExpenseChangesInput,
} from '../models/expense-form';

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7297/api/ExpenseForms';
  private readonly managerApiUrl = 'https://localhost:7297/api/Manager';
  private readonly accountantApiUrl = 'https://localhost:7297/api/Accountant';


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
  getExpensesAwaitingApproval(): Observable<ManagerExpenseForm[]> {
    return this.http.get<ManagerExpenseForm[]>(
      `${this.managerApiUrl}/expense-forms/awaiting-approval`,
    );
  }

  approveExpenseByManager(
    id: number,
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.managerApiUrl}/expense-forms/${id}/approve`,
      {},
    );
  }

  requestChangesByManager(
    id: number,
    input: RequestExpenseChangesInput,
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.managerApiUrl}/expense-forms/${id}/request-changes`,
      input,
    );
  }

  getExpensesAwaitingPayment(): Observable<AccountantExpenseForm[]> {
    return this.http.get<AccountantExpenseForm[]>(
      `${this.accountantApiUrl}/expense-forms/awaiting-payment`,
    );
  }

  markExpenseAsPaid(
    id: number,
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.accountantApiUrl}/expense-forms/${id}/mark-as-paid`,
      {},
    );
  }
}
