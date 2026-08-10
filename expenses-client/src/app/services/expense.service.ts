import {
  HttpClient,
  HttpParams,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AccountantExpenseForm,
  AdminExpenseForm,
  AdminExpenseFormDetail,
  ExpenseForm,
  ExpenseFormInput,
  ExpenseListFilters,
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
  private readonly adminApiUrl = 'https://localhost:7297/api/Admin';


  getAll(
    filters: ExpenseListFilters = {},
  ): Observable<ExpenseForm[]> {
    return this.http.get<ExpenseForm[]>(
      this.apiUrl,
      {
        params: this.buildFilterParams(filters),
      },
    );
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
  getExpensesAwaitingApproval(
    filters: ExpenseListFilters = {},
  ): Observable<ManagerExpenseForm[]> {
    return this.http.get<ManagerExpenseForm[]>(
      `${this.managerApiUrl}/expense-forms/awaiting-approval`,
      {
        params: this.buildFilterParams(filters),
      },
    );
  }
  getManagerExpenseById(
    id: number,
  ): Observable<ManagerExpenseForm> {
    return this.http.get<ManagerExpenseForm>(
      `${this.managerApiUrl}/expense-forms/${id}`,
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

 getExpensesAwaitingPayment(
    filters: ExpenseListFilters = {},
  ): Observable<AccountantExpenseForm[]> {
    return this.http.get<AccountantExpenseForm[]>(
      `${this.accountantApiUrl}/expense-forms/awaiting-payment`,
      {
        params: this.buildFilterParams(filters),
      },
    );
  }
  getAccountantExpenseById(
    id: number,
  ): Observable<AccountantExpenseForm> {
    return this.http.get<AccountantExpenseForm>(
      `${this.accountantApiUrl}/expense-forms/${id}`,
    );
  }

 getAdminExpenses(
    filters: ExpenseListFilters = {},
  ): Observable<AdminExpenseForm[]> {
    return this.http.get<AdminExpenseForm[]>(
      `${this.adminApiUrl}/expense-forms`,
      {
        params: this.buildFilterParams(filters),
      },
    );
  }

  getAdminExpenseById(
    id: number,
  ): Observable<AdminExpenseFormDetail> {
    return this.http.get<AdminExpenseFormDetail>(
      `${this.adminApiUrl}/expense-forms/${id}`,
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

  private buildFilterParams(
    filters: ExpenseListFilters,
  ): HttpParams {
    let params = new HttpParams();

    const searchTerm = filters.searchTerm?.trim();

    if (searchTerm) {
      params = params.set('searchTerm', searchTerm);
    }

    if (filters.category !== undefined) {
      params = params.set(
        'category',
        filters.category.toString(),
      );
    }

    if (filters.expenseDateFrom) {
        params = params.set(
          'expenseDateFrom',
          filters.expenseDateFrom,
        );
      }

      if (filters.expenseDateTo) {
        params = params.set(
          'expenseDateTo',
          filters.expenseDateTo,
        );
      }
      if (filters.status !== undefined) {
          params = params.set(
            'status',
            filters.status.toString(),
        );
      }
    return params;
  }
}
