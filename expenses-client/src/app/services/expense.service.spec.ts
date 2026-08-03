import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import {
  CurrencyType,
  ExpenseFormInput,
} from '../models/expense-form';
import { ExpenseCategory } from '../models/expense-item';
import { ExpenseService } from './expense.service';

describe('ExpenseService', () => {
  let service: ExpenseService;
  let httpTesting: HttpTestingController;

  const expenseForm: ExpenseFormInput = {
    title: 'Business trip',
    description: 'Client meeting',
    currency: CurrencyType.TRY,
    expenseItems: [
      {
        category: ExpenseCategory.Taxi,
        expenseDate: '2026-08-01',
        description: 'Airport taxi',
        amount: 500,
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ExpenseService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads the current employee submitted expenses', () => {
    service.getAll().subscribe();

    const request = httpTesting.expectOne(
      'https://localhost:7297/api/ExpenseForms',
    );

    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('updates and resubmits the selected expense form', () => {
    service.update(42, expenseForm).subscribe();

    const request = httpTesting.expectOne(
      'https://localhost:7297/api/ExpenseForms/42',
    );

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(expenseForm);
    request.flush({});
  });
});
