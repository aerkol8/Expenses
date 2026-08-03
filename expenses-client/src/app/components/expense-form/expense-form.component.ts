import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CurrencyType, ExpenseFormInput } from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';

@Component({
  selector: 'app-expense-form',
  imports: [ReactiveFormsModule],
  templateUrl: './expense-form.component.html',
})
export class ExpenseFormComponent {
  private readonly formBuilder = inject(FormBuilder);

  @Output() readonly formSubmitted = new EventEmitter<ExpenseFormInput>();

  readonly currencies = [
    { value: CurrencyType.TRY, label: 'TRY' },
    { value: CurrencyType.EUR, label: 'EUR' },
    { value: CurrencyType.USD, label: 'USD' },
    { value: CurrencyType.PKR, label: 'PKR' },
    { value: CurrencyType.INR, label: 'INR' },
  ];

  readonly categories = [
    { value: ExpenseCategory.Taxi, label: 'Taksi' },
    { value: ExpenseCategory.Food, label: 'Yemek' },
    { value: ExpenseCategory.Fuel, label: 'Yakıt' },
    { value: ExpenseCategory.Accommodation, label: 'Konaklama' },
    { value: ExpenseCategory.Transportation, label: 'Ulaşım' },
    { value: ExpenseCategory.Other, label: 'Diğer' },
  ];

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', Validators.maxLength(1000)],
    currency: [CurrencyType.TRY, Validators.required],
    category: [ExpenseCategory.Other, Validators.required],
    expenseDate: ['', Validators.required],
    itemDescription: ['', [Validators.required, Validators.maxLength(500)]],
    amount: [0, [Validators.required, Validators.min(0.01), Validators.max(5000)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const description = value.description.trim();

    this.formSubmitted.emit({
      title: value.title.trim(),
      description: description || null,
      currency: value.currency,
      expenseItems: [
        {
          category: value.category,
          expenseDate: value.expenseDate,
          description: value.itemDescription.trim(),
          amount: value.amount,
        },
      ],
    });
  }
}
