import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { AdminExpenseReport, ExpenseReportFilters } from '../models/expense-report';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7297/api/Admin/reports';

  getExpenseSummary(filters: ExpenseReportFilters): Observable<AdminExpenseReport> {
    const params = new HttpParams()
      .set('submissionDateFrom', filters.submissionDateFrom)
      .set('submissionDateTo', filters.submissionDateTo)
      .set('currency', filters.currency.toString());

    return this.http.get<AdminExpenseReport>(`${this.apiUrl}/expense-summary`, { params });
  }
}
