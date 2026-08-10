import { CurrencyType } from './expense-form';

export interface ExpenseReportFilters {
  submissionDateFrom: string;
  submissionDateTo: string;
  currency: CurrencyType;
}

export interface EmployeePaidExpenseReport {
  employeeId: string;
  employeeName: string;
  paidAmount: number;
}

export interface MonthlyPaidExpenseReport {
  year: number;
  month: number;
  paidAmount: number;
}

export interface WorkflowPerformanceReport {
  averageManagerApprovalHours: number | null;
  averageAccountantPaymentHours: number | null;
  changeRequestRate: number;
}

export interface AdminExpenseReport {
  submissionDateFrom: string;
  submissionDateTo: string;
  currency: CurrencyType;
  totalPaidAmount: number;
  totalExpenseForms: number;
  averageProcessingHours: number | null;
  employeesByPaidExpense: EmployeePaidExpenseReport[];
  monthlyPaidTrend: MonthlyPaidExpenseReport[];
  workflowPerformance: WorkflowPerformanceReport;
}
