import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import {
  ActivatedRoute,
  RouterLink,
} from '@angular/router';
import { Observable } from 'rxjs';
import { ExpenseCardComponent } from '../../components/expense-card/expense-card.component';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  AdminExpenseTransaction,
  ExpenseAction,
  ExpenseForm,
  ExpenseFormStatus,
} from '../../models/expense-form';
import { ExpenseService } from '../../services/expense.service';

type ExpenseDetail = ExpenseForm & {
  employeeName?: string;
  managerName?: string | null;
  transactions?: AdminExpenseTransaction[];
};

@Component({
  selector: 'app-expense-detail',
  standalone: true,
  imports: [
    NavbarComponent,
    ExpenseCardComponent,
    RouterLink,
    DatePipe,
  ],
  templateUrl: './expense-detail.component.html',
})
export class ExpenseDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly expenseService = inject(ExpenseService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly actionLabels: Record<ExpenseAction, string> = {
    [ExpenseAction.Submitted]: 'Submitted',
    [ExpenseAction.ChangeRequested]: 'Changes Requested',
    [ExpenseAction.Resubmitted]: 'Resubmitted',
    [ExpenseAction.Approved]: 'Approved',
    [ExpenseAction.MarkedAsPaid]: 'Marked as Paid',
  };

  readonly statusLabels: Record<ExpenseFormStatus, string> = {
    [ExpenseFormStatus.PendingApproval]: 'Pending Approval',
    [ExpenseFormStatus.ChangeRequested]: 'Changes Requested',
    [ExpenseFormStatus.Approved]: 'Approved',
    [ExpenseFormStatus.Paid]: 'Paid',
  };

  expense: ExpenseDetail | null = null;
  isLoading = true;
  errorMessage = '';
  backRoute = '/';
  backLabel = 'Back';

  ngOnInit(): void {
    this.backRoute =
      this.route.snapshot.data['backRoute'] ?? '/';

    this.backLabel =
      this.route.snapshot.data['backLabel'] ?? 'Back';

    const expenseId = Number(
      this.route.snapshot.paramMap.get('id'),
    );

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
      this.isLoading = false;
      this.errorMessage = 'Invalid expense form identifier.';
      return;
    }

    const detailSource = this.route.snapshot.data['detailSource'];
    let expenseRequest: Observable<ExpenseDetail>;

    if (detailSource === 'manager') {
      expenseRequest = this.expenseService
        .getManagerExpenseById(expenseId);
    } else if (detailSource === 'accountant') {
      expenseRequest = this.expenseService
        .getAccountantExpenseById(expenseId);
    } else if (detailSource === 'admin') {
      expenseRequest = this.expenseService
        .getAdminExpenseById(expenseId);
    } else {
      expenseRequest = this.expenseService.getById(expenseId);
    }

    expenseRequest.subscribe({
      next: (expense) => {
        this.expense = expense;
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
      return 'You do not have permission to view this expense.';
    }

    if (error.status === 404) {
      return 'Expense form could not be found.';
    }

    return 'An error occurred while loading the expense.';
  }
}
