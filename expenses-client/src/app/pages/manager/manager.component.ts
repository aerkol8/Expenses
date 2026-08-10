import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { ExpenseListFiltersComponent } from '../../components/expense-list-filters/expense-list-filters.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  ExpenseListFilters,
  ManagerExpenseForm,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-manager',
  standalone: true,
  imports: [
    NavbarComponent,
    ExpenseCardComponent,
    ExpenseListFiltersComponent,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './manager.component.html',
})
export class ManagerPageComponent implements OnInit {
  private readonly expenseService = inject(ExpenseService);
  private readonly notificationService = inject(NotificationService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly formBuilder = inject(FormBuilder);

  expenses: ManagerExpenseForm[] = [];
  isLoading = true;
  errorMessage = '';
  processingExpenseId: number | null = null;
  changeRequestExpenseId: number | null = null;

  changeRequestForm = this.formBuilder.nonNullable.group({
    reason: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(500),
      ],
    ],
  });

  ngOnInit(): void {
    this.loadExpensesAwaitingApproval();
  }

  approveExpense(expenseId: number): void {
    if (this.processingExpenseId !== null) {
      return;
    }

    this.processingExpenseId = expenseId;
    this.errorMessage = '';

    this.expenseService.approveExpenseByManager(expenseId).subscribe({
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
            'An error occurred while approving the expense.',
          ),
        );
        this.changeDetector.markForCheck();
      },
    });
  }

  startRequestingChanges(expenseId: number): void {
    if (this.processingExpenseId !== null) {
      return;
    }

    this.changeRequestExpenseId = expenseId;
    this.changeRequestForm.reset();
    this.errorMessage = '';
  }

  cancelRequestingChanges(): void {
    if (this.processingExpenseId !== null) {
      return;
    }

    this.changeRequestExpenseId = null;
    this.changeRequestForm.reset();
  }

  requestChanges(): void {
    if (
      this.changeRequestExpenseId === null ||
      this.processingExpenseId !== null
    ) {
      return;
    }

    const reasonControl = this.changeRequestForm.controls.reason;

    reasonControl.setValue(reasonControl.value.trim());

    if (this.changeRequestForm.invalid) {
      this.changeRequestForm.markAllAsTouched();
      return;
    }

    const expenseId = this.changeRequestExpenseId;
    const reason = reasonControl.value;

    this.processingExpenseId = expenseId;
    this.errorMessage = '';

    this.expenseService
      .requestChangesByManager(expenseId, { reason })
      .subscribe({
        next: (response) => {
          this.expenses = this.expenses.filter(
            (expense) => expense.id !== expenseId,
          );

          this.processingExpenseId = null;
          this.changeRequestExpenseId = null;
          this.changeRequestForm.reset();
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
              'An error occurred while requesting changes.',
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

    this.changeRequestExpenseId = null;
    this.changeRequestForm.reset();

    this.loadExpensesAwaitingApproval(filters);
  }

  private loadExpensesAwaitingApproval(
    filters: ExpenseListFilters = {},
  ): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.expenseService.getExpensesAwaitingApproval(filters).subscribe({
      next: (expenses) => {
        this.expenses = expenses;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = this.getErrorMessage(
          error,
          'An error occurred while loading expenses awaiting approval.',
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
