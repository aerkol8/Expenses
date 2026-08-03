import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

import { CurrencyType, ExpenseForm, ExpenseFormStatus } from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';

@Component({
  selector: 'app-expense-card',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './expense-card.component.html',
})
export class ExpenseCardComponent {
  @Input({ required: true }) expense!: ExpenseForm;

  readonly currencyCodes: Record<CurrencyType, string> = {
    [CurrencyType.TRY]: 'TRY',
    [CurrencyType.EUR]: 'EUR',
    [CurrencyType.USD]: 'USD',
    [CurrencyType.PKR]: 'PKR',
    [CurrencyType.INR]: 'INR',
  };

  readonly statusLabels: Record<ExpenseFormStatus, string> = {
    [ExpenseFormStatus.PendingApproval]: 'Onay bekliyor',
    [ExpenseFormStatus.ChangeRequested]: 'Değişiklik istendi',
    [ExpenseFormStatus.Approved]: 'Onaylandı',
    [ExpenseFormStatus.Paid]: 'Ödendi',
  };

  readonly categoryLabels: Record<ExpenseCategory, string> = {
    [ExpenseCategory.Taxi]: 'Taksi',
    [ExpenseCategory.Food]: 'Yemek',
    [ExpenseCategory.Fuel]: 'Yakıt',
    [ExpenseCategory.Accommodation]: 'Konaklama',
    [ExpenseCategory.Transportation]: 'Ulaşım',
    [ExpenseCategory.Other]: 'Diğer',
  };

  get totalAmount(): number {
    return this.expense.expenseItems.reduce((total, item) => total + item.amount, 0);
  }
}
