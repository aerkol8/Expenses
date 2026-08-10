import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import {
  CurrencyType,
  ExpenseForm,
  ExpenseFormInput,
  ExpenseFormStatus,
} from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';
import { ExpenseService } from '../../services/expense.service';
import { NotificationService } from '../../services/notification.service';
import { SubmittedExpensesPageComponent } from './submitted-expenses.component';

describe('SubmittedExpensesPageComponent', () => {
  const pendingExpense: ExpenseForm = {
    id: 10,
    title: 'Pending trip',
    description: null,
    currency: CurrencyType.TRY,
    employeeId: 'employee-1',
    createdAt: '2026-08-01T10:00:00Z',
    updatedAt: null,
    status: ExpenseFormStatus.PendingApproval,
    managerId: 'manager-1',
    changeRequestReason: null,
    expenseItems: [
      {
        id: 1,
        expenseFormId: 10,
        category: ExpenseCategory.Taxi,
        expenseDate: '2026-08-01T00:00:00',
        description: 'Taxi',
        amount: 100,
      },
    ],
  };

  const approvedExpense: ExpenseForm = {
    ...pendingExpense,
    id: 11,
    title: 'Approved trip',
    status: ExpenseFormStatus.Approved,
  };

  let updatedId: number | null;
  let updatedInput: ExpenseFormInput | null;
  let successNotification: string | null;

  const expenseService = {
    getAll: () => of([pendingExpense, approvedExpense]),
    update: (id: number, input: ExpenseFormInput) => {
      updatedId = id;
      updatedInput = input;

      return of({
        ...pendingExpense,
        ...input,
        status: ExpenseFormStatus.PendingApproval,
        updatedAt: '2026-08-03T12:00:00Z',
      });
    },
  };

  const notificationService = {
    showSuccess: (message: string) => {
      successNotification = message;
    },
    showError: () => {},
  };

  beforeEach(() => {
    updatedId = null;
    updatedInput = null;
    successNotification = null;

    TestBed.configureTestingModule({
      imports: [SubmittedExpensesPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ExpenseService,
          useValue: expenseService,
        },
        {
          provide: NotificationService,
          useValue: notificationService,
        },
      ],
    }).overrideComponent(SubmittedExpensesPageComponent, {
      set: { template: '' },
    });
  });

  it('loads expenses and allows only editable statuses', () => {
    const fixture = TestBed.createComponent(
      SubmittedExpensesPageComponent,
    );
    fixture.detectChanges();

    const component = fixture.componentInstance;

    expect(component.expenses).toHaveLength(2);
    expect(component.canEdit(pendingExpense)).toBe(true);
    expect(component.canEdit({
      ...pendingExpense,
      status: ExpenseFormStatus.ChangeRequested,
    })).toBe(true);
    expect(component.canEdit(approvedExpense)).toBe(false);
  });

  it('updates the selected expense and closes edit mode', () => {
    const fixture = TestBed.createComponent(
      SubmittedExpensesPageComponent,
    );
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const input: ExpenseFormInput = {
      title: 'Updated trip',
      description: 'Updated description',
      currency: CurrencyType.TRY,
      expenseItems: [
        {
          category: ExpenseCategory.Food,
          expenseDate: '2026-08-01',
          description: 'Lunch',
          amount: 250,
        },
      ],
    };

    component.startEditing(pendingExpense);
    component.resubmitExpense(input);

    expect(updatedId).toBe(10);
    expect(updatedInput).toEqual(input);
    expect(component.editingExpense).toBeNull();
    expect(component.expenses[0].title).toBe('Updated trip');
    expect(successNotification).toBe(
      'Expense resubmitted successfully.',
    );
  });
});
