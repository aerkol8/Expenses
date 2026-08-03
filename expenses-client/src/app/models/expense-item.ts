export enum ExpenseCategory {
  Taxi = 1,
  Food = 2,
  Fuel = 3,
  Accommodation = 4,
  Transportation = 5,
  Other = 6,
}

export interface ExpenseItem {
  id: number;
  expenseFormId: number;
  category: ExpenseCategory;
  expenseDate: string;
  description: string;
  amount: number;
}

export type ExpenseItemInput = Omit<ExpenseItem, 'id' | 'expenseFormId'>;
