import { HttpErrorResponse } from '@angular/common/http';
import { ExpenseListFiltersComponent } from '../../components/expense-list-filters/expense-list-filters.component';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { ExpenseFormComponent } from '../../components/expense-form/expense-form.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  ExpenseForm,
  ExpenseFormInput,
  ExpenseFormStatus,
  ExpenseListFilters,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-submitted-expenses',
  imports: [
    RouterLink,
    NavbarComponent,
    ExpenseCardComponent,
    ExpenseFormComponent,
    ExpenseListFiltersComponent,
  ],
  templateUrl: './submitted-expenses.component.html',
})
export class SubmittedExpensesPageComponent implements OnInit {
  private readonly expenseService = inject(ExpenseService);
  private readonly notificationService = inject(NotificationService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  expenses: ExpenseForm[] = [];
  editingExpense: ExpenseForm | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadExpenses();
  }

  canEdit(expense: ExpenseForm): boolean {
    return (
      expense.status === ExpenseFormStatus.PendingApproval ||
      expense.status === ExpenseFormStatus.ChangeRequested
    );
  }

  startEditing(expense: ExpenseForm): void {
    if (this.isSaving || !this.canEdit(expense)) {
      return;
    }

    this.editingExpense = expense;
    this.errorMessage = '';
  }

  cancelEditing(): void {
    if (this.isSaving) {
      return;
    }

    this.editingExpense = null;
    this.errorMessage = '';
  }

  resubmitExpense(expenseForm: ExpenseFormInput): void {
    if (!this.editingExpense || this.isSaving) {
      return;
    }

    const expenseId = this.editingExpense.id;

    this.isSaving = true;
    this.errorMessage = '';

    this.expenseService.update(expenseId, expenseForm).subscribe({
      next: (updatedExpense) => {
        this.expenses = this.expenses.map((expense) =>
          expense.id === updatedExpense.id
            ? updatedExpense
            : expense,
        );
        this.editingExpense = null;
        this.isSaving = false;
        this.notificationService.showSuccess(
          'Expense resubmitted successfully.',
        );
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isSaving = false;
        this.notificationService.showError(
          this.getErrorMessage(error),
        );
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadExpenses(
    filters: ExpenseListFilters = {},
  ): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.expenseService.getAll(filters).subscribe({
      next: (expenses) => {
        this.expenses = expenses;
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
  applyFilters(filters: ExpenseListFilters): void {
    if (this.isSaving) {
      return;
    }

    this.editingExpense = null;
    this.loadExpenses(filters);
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (typeof error.error?.message === 'string') {
      return error.error.message;
    }

    const validationErrors = error.error?.errors as
      | Record<string, string[]>
      | undefined;

    if (validationErrors) {
      const firstMessage =
        Object.values(validationErrors).flat()[0];

      if (firstMessage) {
        return firstMessage;
      }
    }

    if (error.status === 0) {
      return 'Failed to reach the backend server.';
    }

    if (error.status === 401) {
      return 'Your session has expired. Please log in again.';
    }

    return 'An error occurred while loading or updating expenses.';
  }
}
