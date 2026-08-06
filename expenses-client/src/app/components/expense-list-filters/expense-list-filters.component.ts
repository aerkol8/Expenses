import {
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';

import {
  ExpenseFormStatus,
  ExpenseListFilters,
} from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';

const dateRangeValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const expenseDateFrom =
    control.get('expenseDateFrom')?.value;
  const expenseDateTo =
    control.get('expenseDateTo')?.value;

  if (
    expenseDateFrom &&
    expenseDateTo &&
    expenseDateFrom > expenseDateTo
  ) {
    return { invalidDateRange: true };
  }

  return null;
};

@Component({
  selector: 'app-expense-list-filters',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './expense-list-filters.component.html',
})
export class ExpenseListFiltersComponent {
  private readonly formBuilder = inject(FormBuilder);

  @Input()
  showStatusFilter = false;

  readonly statuses = [
    {
      value: ExpenseFormStatus.PendingApproval,
      label: 'Pending Approval',
    },
    {
      value: ExpenseFormStatus.ChangeRequested,
      label: 'Changes Requested',
    },
    {
      value: ExpenseFormStatus.Approved,
      label: 'Approved',
    },
    {
      value: ExpenseFormStatus.Paid,
      label: 'Paid',
    },
  ];

  @Output()
  readonly filtersApplied =
    new EventEmitter<ExpenseListFilters>();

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

  readonly filterForm = this.formBuilder.group(
    {
        searchTerm: this.formBuilder.nonNullable.control(''),
        category:
        this.formBuilder.control<ExpenseCategory | null>(null),
        expenseDateFrom:
        this.formBuilder.nonNullable.control(''),
        expenseDateTo:
        this.formBuilder.nonNullable.control(''),
        status:
        this.formBuilder.control<ExpenseFormStatus | null>(null),
    },
    {
        validators: dateRangeValidator,
    },
    );

  applyFilters(): void {
    if (this.filterForm.invalid) {
        this.filterForm.markAllAsTouched();
        return;
    }
    const values = this.filterForm.getRawValue();
    const searchTerm = values.searchTerm.trim();

    this.filtersApplied.emit({
      searchTerm: searchTerm || undefined,
      category: values.category ?? undefined,
      expenseDateFrom: values.expenseDateFrom || undefined,
      expenseDateTo: values.expenseDateTo || undefined,
      status: this.showStatusFilter ? values.status ?? undefined : undefined,

    });
  }

  clearFilters(): void {
    this.filterForm.reset({
      searchTerm: '',
      category: null,
      expenseDateFrom: '',
      expenseDateTo: '',
      status: null,
    });

    this.filtersApplied.emit({});
  }
}
