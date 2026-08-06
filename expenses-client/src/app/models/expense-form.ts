import {
  ExpenseCategory,
  ExpenseItem,
  ExpenseItemInput,
} from './expense-item';

export enum CurrencyType {
  TRY = 1,
  EUR = 2,
  USD = 3,
  PKR = 4,
  INR = 5,
}

export enum ExpenseFormStatus {
  PendingApproval = 1,
  ChangeRequested = 2,
  Approved = 3,
  Paid = 4,
}

export interface ExpenseForm {
  id: number;
  title: string;
  description: string | null;
  currency: CurrencyType;
  employeeId: string;
  createdAt: string;
  updatedAt: string | null;
  status: ExpenseFormStatus;
  managerId: string | null;
  changeRequestReason: string | null;
  expenseItems: ExpenseItem[];
}

export interface ExpenseFormInput {
  title: string;
  description: string | null;
  currency: CurrencyType;
  expenseItems: ExpenseItemInput[];
}
export interface ManagerExpenseForm extends ExpenseForm {
  employeeName: string;
}
export interface AccountantExpenseForm extends ExpenseForm {
  employeeName: string;
}
export interface AdminExpenseForm extends ExpenseForm {
  employeeName: string;
  managerName: string | null;
}

export interface RequestExpenseChangesInput {
  reason: string;
}
export interface ExpenseListFilters {
  searchTerm?: string;
  category?: ExpenseCategory;
  expenseDateFrom?: string;
  expenseDateTo?: string;
  status?: ExpenseFormStatus;
}