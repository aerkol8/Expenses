import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { SimpleChange } from '@angular/core';

import {
  CurrencyType,
  ExpenseFormInput,
} from '../../models/expense-form';
import { ExpenseCategory } from '../../models/expense-item';
import { ExpenseFormComponent } from './expense-form.component';

describe('ExpenseFormComponent', () => {
  let component: ExpenseFormComponent;
  let fixture: ComponentFixture<ExpenseFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('calculates the total whenever item amounts change', () => {
    expect(component.totalAmount).toBe(0);

    component.expenseItems.at(0).controls.amount.setValue(1250.25);
    component.addExpenseItem();
    component.expenseItems.at(1).controls.amount.setValue(49.75);

    expect(component.totalAmount).toBe(1300);

    component.removeExpenseItem(1);

    expect(component.totalAmount).toBe(1250.25);
  });

  it('accepts a total of 5000 and rejects a higher total', () => {
    component.expenseItems.at(0).controls.amount.setValue(3000);
    component.addExpenseItem();
    component.expenseItems.at(1).controls.amount.setValue(2000);

    expect(
      component.expenseItems.hasError('maximumTotalAmount'),
    ).toBe(false);

    component.expenseItems.at(1).controls.amount.setValue(2000.01);

    expect(component.totalAmount).toBe(5000.01);
    expect(
      component.expenseItems.hasError('maximumTotalAmount'),
    ).toBe(true);
  });

  it('shows the current total and blocks submission above 5000', () => {
    const submittedForms: ExpenseFormInput[] = [];
    component.formSubmitted.subscribe((form) =>
      submittedForms.push(form),
    );

    component.form.controls.title.setValue('Business trip');

    const firstItem = component.expenseItems.at(0);
    firstItem.controls.expenseDate.setValue(
      component.maxExpenseDate,
    );
    firstItem.controls.description.setValue('Taxi');
    firstItem.controls.amount.setValue(2500);

    component.addExpenseItem();

    const secondItem = component.expenseItems.at(1);
    secondItem.controls.expenseDate.setValue(
      component.maxExpenseDate,
    );
    secondItem.controls.description.setValue('Hotel');
    secondItem.controls.amount.setValue(2500.01);

    component.submit();
    fixture.detectChanges();

    const total = fixture.nativeElement.querySelector(
      '[data-testid="total-amount"]',
    ) as HTMLElement;

    expect(total.textContent).toContain('5,000.01');
    expect(total.textContent).toContain('TRY');
    expect(fixture.nativeElement.querySelector('[role="alert"]'))
      .not.toBeNull();
    expect(submittedForms).toHaveLength(0);

    secondItem.controls.amount.setValue(2500);
    component.submit();

    expect(submittedForms).toHaveLength(1);
    expect(submittedForms[0].expenseItems).toHaveLength(2);
  });

  it('fills every field and item when editing an expense', () => {
    const initialValue: ExpenseFormInput = {
      title: 'Edited trip',
      description: null,
      currency: CurrencyType.USD,
      expenseItems: [
        {
          category: ExpenseCategory.Taxi,
          expenseDate: '2026-07-30T00:00:00',
          description: 'Taxi ride',
          amount: 120,
        },
        {
          category: ExpenseCategory.Food,
          expenseDate: '2026-07-31T00:00:00',
          description: 'Team meal',
          amount: 80,
        },
      ],
    };

    component.initialValue = initialValue;
    component.ngOnChanges({
      initialValue: new SimpleChange(
        null,
        initialValue,
        true,
      ),
    });

    const value = component.form.getRawValue();

    expect(value.title).toBe('Edited trip');
    expect(value.description).toBe('');
    expect(value.currency).toBe(CurrencyType.USD);
    expect(value.expenseItems).toHaveLength(2);
    expect(value.expenseItems[0].expenseDate).toBe(
      '2026-07-30',
    );
    expect(value.expenseItems[1].description).toBe(
      'Team meal',
    );
    expect(component.totalAmount).toBe(200);
  });
});
