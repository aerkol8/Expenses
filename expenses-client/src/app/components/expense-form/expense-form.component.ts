import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

import { DecimalPipe } from '@angular/common';

import {
  CurrencyType,
  ExpenseFormInput,
} from '../../models/expense-form';

import {
  ExpenseCategory,
  ExpenseItemInput,
} from '../../models/expense-item';

const MAXIMUM_EXPENSE_FORM_TOTAL = 5000;
const CENTS_PER_UNIT = 100;

interface ExpenseAmountValue {
  amount?: number | null;
}

function calculateTotalAmount(value: unknown): number {
  if (!Array.isArray(value)) {
    return 0;
  }

  const totalInCents = value.reduce(
    (total: number, item: ExpenseAmountValue) => {
      const amount = Number(item?.amount);

      if (!Number.isFinite(amount)) {
        return total;
      }

      return total + Math.round(amount * CENTS_PER_UNIT);
    },
    0,
  );

  return totalInCents / CENTS_PER_UNIT;
}

function maximumTotalAmountValidator(
  maximum: number,
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const totalAmount = calculateTotalAmount(control.value);

    return totalAmount > maximum
      ? {
          maximumTotalAmount: {
            maximum,
            actual: totalAmount,
          },
        }
      : null;
  };
}

function getTodayValue(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function notFutureDateValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const selectedDate = control.value as string;

  if (!selectedDate) {
    return null;
  }

  return selectedDate > getTodayValue()
    ? { futureDate: true }
    : null;
}

@Component({
  selector: 'app-expense-form',
  imports: [DecimalPipe, ReactiveFormsModule],
  templateUrl: './expense-form.component.html',
})
export class ExpenseFormComponent implements OnChanges {
  private readonly formBuilder = inject(FormBuilder);

  @Input() isSubmitting = false;
  @Input() initialValue: ExpenseFormInput | null = null;
  @Input() submitButtonText = 'Submit Expense Form';

  @Output() readonly formSubmitted =
    new EventEmitter<ExpenseFormInput>();

  readonly maxExpenseDate = getTodayValue();
  readonly maximumExpenseFormTotal =
    MAXIMUM_EXPENSE_FORM_TOTAL;

  readonly currencies = [
    { value: CurrencyType.TRY, label: 'TRY' },
    { value: CurrencyType.EUR, label: 'EUR' },
    { value: CurrencyType.USD, label: 'USD' },
    { value: CurrencyType.PKR, label: 'PKR' },
    { value: CurrencyType.INR, label: 'INR' },
  ];

  readonly categories = [
    { value: ExpenseCategory.Taxi, label: 'Taxi' },
    { value: ExpenseCategory.Food, label: 'Food' },
    { value: ExpenseCategory.Fuel, label: 'Fuel' },
    {
      value: ExpenseCategory.Accommodation,
      label: 'Accommodation',
    },
    {
      value: ExpenseCategory.Transportation,
      label: 'Transportation',
    },
    { value: ExpenseCategory.Other, label: 'Other' },
  ];

  readonly form = this.formBuilder.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(150),
      ],
    ],
    description: [
      '',
      Validators.maxLength(1000),
    ],
    currency: [
      CurrencyType.TRY,
      Validators.required,
    ],
    expenseItems: this.formBuilder.array(
      [this.createExpenseItemGroup()],
      [
        maximumTotalAmountValidator(
          MAXIMUM_EXPENSE_FORM_TOTAL,
        ),
      ],
    ),
  });

  get expenseItems() {
    return this.form.controls.expenseItems;
  }

  get totalAmount(): number {
    return calculateTotalAmount(
      this.expenseItems.getRawValue(),
    );
  }

  get selectedCurrencyCode(): string {
    const selectedCurrency = this.currencies.find(
      (currency) =>
        currency.value === this.form.controls.currency.value,
    );

    return selectedCurrency?.label ?? 'TRY';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['initialValue'] &&
      this.initialValue
    ) {
      this.populateForm(this.initialValue);
    }
  }

  addExpenseItem(): void {
    if (this.isSubmitting) {
      return;
    }

    this.expenseItems.push(
      this.createExpenseItemGroup(),
    );
  }

  removeExpenseItem(index: number): void {
    if (
      this.isSubmitting ||
      this.expenseItems.length <= 1
    ) {
      return;
    }

    this.expenseItems.removeAt(index);
  }

  submit(): void {
    if (this.isSubmitting) {
      return;
    }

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
      expenseItems: value.expenseItems.map((item) => ({
        category: item.category,
        expenseDate: item.expenseDate,
        description: item.description.trim(),
        amount: item.amount,
      })),
    });
  }

  private populateForm(value: ExpenseFormInput): void {
    this.form.controls.title.setValue(value.title);
    this.form.controls.description.setValue(
      value.description ?? '',
    );
    this.form.controls.currency.setValue(value.currency);

    this.expenseItems.clear({ emitEvent: false });

    const items = value.expenseItems.length > 0
      ? value.expenseItems
      : [undefined];

    for (const item of items) {
      this.expenseItems.push(
        this.createExpenseItemGroup(item),
        { emitEvent: false },
      );
    }

    this.expenseItems.updateValueAndValidity();
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  private createExpenseItemGroup(item?: ExpenseItemInput) {
    return this.formBuilder.nonNullable.group({
      category: [
        item?.category ?? ExpenseCategory.Other,
        Validators.required,
      ],
      expenseDate: [
        item?.expenseDate.slice(0, 10) ?? '',
        [
          Validators.required,
          notFutureDateValidator,
        ],
      ],
      description: [
        item?.description ?? '',
        [
          Validators.required,
          Validators.maxLength(500),
        ],
      ],
      amount: [
        item?.amount ?? 0,
        [
          Validators.required,
          Validators.min(0.01),
          Validators.max(5000),
        ],
      ],
    });
  }
}
