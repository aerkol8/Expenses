import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AdminExpenseReport } from '../../models/expense-report';
import { CurrencyType } from '../../models/expense-form';
import { ReportService } from '../../services/report.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [NavbarComponent, RouterLink, ReactiveFormsModule, DecimalPipe],
  templateUrl: './admin-reports.component.html',
  styleUrl: './admin-reports.component.css',
})
export class AdminReportsPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly reportService = inject(ReportService);

  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly currencyOptions = [
    { value: CurrencyType.TRY, label: 'TRY' },
    { value: CurrencyType.EUR, label: 'EUR' },
    { value: CurrencyType.USD, label: 'USD' },
    { value: CurrencyType.PKR, label: 'PKR' },
    { value: CurrencyType.INR, label: 'INR' },
  ];

  readonly reportForm = this.formBuilder.group({
    submissionDateFrom: ['', Validators.required],
    submissionDateTo: ['', Validators.required],
    currency: this.formBuilder.control<CurrencyType | null>(null, Validators.required),
  });

  report: AdminExpenseReport | null = null;
  isLoading = false;
  errorMessage = '';

  getCurrencyLabel(currency: CurrencyType): string {
    return this.currencyOptions.find((option) => option.value === currency)?.label ?? 'Unknown';
  }

  formatDuration(hours: number | null): string {
    if (hours === null) {
      return 'No data';
    }

    if (hours < 24) {
      return `${hours.toFixed(1)} hours`;
    }

    return `${(hours / 24).toFixed(1)} days`;
  }

  getEmployeeBarWidth(paidAmount: number): number {
    const maximumPaidAmount = this.report?.employeesByPaidExpense[0]?.paidAmount ?? 0;

    if (maximumPaidAmount <= 0) {
      return 0;
    }

    return Math.min((paidAmount / maximumPaidAmount) * 100, 100);
  }
  getMonthlyBarHeight(paidAmount: number): number {
    const maximumPaidAmount = Math.max(
      0,
      ...(this.report?.monthlyPaidTrend.map((item) => item.paidAmount) ?? []),
    );

    if (maximumPaidAmount <= 0) {
      return 0;
    }

    return Math.min((paidAmount / maximumPaidAmount) * 100, 100);
  }

  getMonthLabel(year: number, month: number): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1)));
  }

  generateReport(): void {
    if (this.isLoading) {
      return;
    }

    this.errorMessage = '';

    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      this.errorMessage = 'Select a submission date range and currency.';
      return;
    }

    const { submissionDateFrom, submissionDateTo, currency } = this.reportForm.getRawValue();

    if (!submissionDateFrom || !submissionDateTo || currency === null) {
      return;
    }

    if (submissionDateFrom > submissionDateTo) {
      this.errorMessage = 'Submission date from cannot be later than submission date to.';
      return;
    }

    this.isLoading = true;
    this.report = null;

    this.reportService
      .getExpenseSummary({
        submissionDateFrom,
        submissionDateTo,
        currency,
      })
      .subscribe({
        next: (report) => {
          this.report = report;
          this.isLoading = false;
          this.changeDetector.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.isLoading = false;
          this.errorMessage = this.getErrorMessage(error);
          this.changeDetector.markForCheck();
        },
      });
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (typeof error.error?.message === 'string') {
      return error.error.message;
    }

    const validationErrors = error.error?.errors as Record<string, string[]> | undefined;

    const firstValidationMessage = validationErrors
      ? Object.values(validationErrors).flat()[0]
      : undefined;

    if (firstValidationMessage) {
      return firstValidationMessage;
    }

    if (error.status === 0) {
      return 'Failed to reach the backend server.';
    }

    if (error.status === 401) {
      return 'Your session has expired. Please log in again.';
    }

    if (error.status === 403) {
      return 'You do not have permission to view reports.';
    }

    return 'An error occurred while generating the report.';
  }
}
