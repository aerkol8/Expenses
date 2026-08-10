import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { ExpenseFormComponent } from '../../components/expense-form/expense-form.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  ExpenseForm,
  ExpenseFormInput,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [
    NavbarComponent,
    ExpenseFormComponent,
    ExpenseCardComponent,
    RouterLink,
  ],
  templateUrl: './employee.component.html',
})
export class EmployeePageComponent {
  private readonly expenseService = inject(ExpenseService);
  private readonly notificationService = inject(NotificationService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  createdExpense: ExpenseForm | null = null;
  isSaving = false;

  createExpense(expenseForm: ExpenseFormInput): void {
    if (this.isSaving) {
      return;
    }

    this.isSaving = true;

    this.expenseService.create(expenseForm).subscribe({
      next: (createdExpense) => {
        this.createdExpense = createdExpense;
        this.isSaving = false;
        this.notificationService.showSuccess(
          'Expense created successfully.',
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

    return 'An error occurred while creating the expense form.';
  }
}
