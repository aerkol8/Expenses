import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

import { CurrencyType, ExpenseForm, ExpenseFormStatus } from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';

@Component({
  selector: 'app-expense-card',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './expense-card.component.html',
  styleUrl: './expense-card.component.css',
})
export class ExpenseCardComponent {
  @Input({ required: true }) expense!: ExpenseForm;
  @Input() showDetails = false;

  readonly currencyCodes: Record<CurrencyType, string> = {
    [CurrencyType.TRY]: 'TRY',
    [CurrencyType.EUR]: 'EUR',
    [CurrencyType.USD]: 'USD',
    [CurrencyType.PKR]: 'PKR',
    [CurrencyType.INR]: 'INR',
  };
  readonly statuses = ExpenseFormStatus;
  readonly statusLabels: Record<ExpenseFormStatus, string> = {
    [ExpenseFormStatus.PendingApproval]: 'Pending Approval',
    [ExpenseFormStatus.ChangeRequested]: 'Changes Requested',
    [ExpenseFormStatus.Approved]: 'Approved',
    [ExpenseFormStatus.Paid]: 'Paid',
  };

  readonly categoryLabels: Record<ExpenseCategory, string> = {
    [ExpenseCategory.Taxi]: 'Taxi',
    [ExpenseCategory.Food]: 'Food',
    [ExpenseCategory.Fuel]: 'Fuel',
    [ExpenseCategory.Accommodation]: 'Accommodation',
    [ExpenseCategory.Transportation]: 'Transportation',
    [ExpenseCategory.Other]: 'Other',
  };

  get totalAmount(): number {
    return this.expense.expenseItems.reduce((total, item) => total + item.amount, 0);
  }
}
