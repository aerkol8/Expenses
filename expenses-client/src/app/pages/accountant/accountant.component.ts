import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { ExpenseListFiltersComponent } from '../../components/expense-list-filters/expense-list-filters.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  AccountantExpenseForm,
  ExpenseListFilters,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-accountant',
  standalone: true,
  imports: [
    NavbarComponent,
    ExpenseCardComponent,
    ExpenseListFiltersComponent,
    RouterLink,
  ],
  templateUrl: './accountant.component.html',
})
export class AccountantPageComponent implements OnInit {
  private readonly expenseService = inject(ExpenseService);
  private readonly notificationService = inject(NotificationService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  expenses: AccountantExpenseForm[] = [];
  isLoading = true;
  errorMessage = '';
  processingExpenseId: number | null = null;

  ngOnInit(): void {
    this.loadExpensesAwaitingPayment();
  }

  markExpenseAsPaid(expenseId: number): void {
    if (this.processingExpenseId !== null) {
      return;
    }

    this.processingExpenseId = expenseId;
    this.errorMessage = '';

    this.expenseService.markExpenseAsPaid(expenseId).subscribe({
      next: (response) => {
        this.expenses = this.expenses.filter(
          (expense) => expense.id !== expenseId,
        );

        this.processingExpenseId = null;
        this.notificationService.showSuccess(
          response.message,
        );
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.processingExpenseId = null;
        this.notificationService.showError(
          this.getErrorMessage(
            error,
            'An error occurred while marking the expense as paid.',
          ),
        );
        this.changeDetector.markForCheck();
      },
    });
  }
  applyFilters(filters: ExpenseListFilters): void {
    if (this.processingExpenseId !== null) {
      return;
    }

    this.loadExpensesAwaitingPayment(filters);
  }

  private loadExpensesAwaitingPayment(
    filters: ExpenseListFilters = {},
  ): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.expenseService.getExpensesAwaitingPayment(filters).subscribe({
      next: (expenses) => {
        this.expenses = expenses;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = this.getErrorMessage(
          error,
          'An error occurred while loading expenses awaiting payment.',
        );
        this.changeDetector.markForCheck();
      },
    });
  }

  private getErrorMessage(
    error: HttpErrorResponse,
    fallbackMessage: string,
  ): string {
    if (typeof error.error?.message === 'string') {
      return error.error.message;
    }

    if (error.status === 0) {
      return 'Failed to reach the backend server.';
    }

    if (error.status === 401) {
      return 'Your session has expired. Please log in again.';
    }

    if (error.status === 403) {
      return 'You do not have permission to view these expenses.';
    }

    return fallbackMessage;
  }
}
