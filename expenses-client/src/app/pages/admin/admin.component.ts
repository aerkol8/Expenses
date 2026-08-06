import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  AdminExpenseForm,
  ExpenseListFilters,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';
import {
  ExpenseListFiltersComponent,
} from '../../components/expense-list-filters/expense-list-filters.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    NavbarComponent,
    ExpenseCardComponent,
    ExpenseListFiltersComponent,
    RouterLink,
  ],
  templateUrl: './admin.component.html',
})
export class AdminPageComponent implements OnInit {
  private readonly expenseService = inject(ExpenseService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  expenses: AdminExpenseForm[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadExpenses();
  }
  applyFilters(filters: ExpenseListFilters): void {
    this.loadExpenses(filters);
  }
  private loadExpenses(
    filters: ExpenseListFilters = {},
  ): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.expenseService.getAdminExpenses(filters).subscribe({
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

  private getErrorMessage(error: HttpErrorResponse): string {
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

    return 'An error occurred while loading expenses.';
  }
}
