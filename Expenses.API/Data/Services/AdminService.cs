using Expenses.API.DTOs.ExpenseForms;
using Microsoft.EntityFrameworkCore;
using Expenses.Api.Data.Enums;
using Expenses.API.DTOs.Reports;
using Expenses.API.Data.Constants;

namespace Expenses.API.Data.Services
{
    public class AdminService
    {
        private readonly AppDbContext _context;

        public AdminService(AppDbContext context)
        {
            _context = context;
        }
        public async Task<List<AdminExpenseFormResponseDto>>
        GetAllExpenseFormsAsync(
            AdminExpenseListFilterRequestDto filter)
        {
            var query = _context.ExpenseForms
                .AsNoTracking();

            if (filter.Status.HasValue)
            {
                query = query.Where(form =>
                    form.Status == filter.Status.Value);
            }

            if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
            {
                var searchTerm = filter.SearchTerm.Trim();

                query = query.Where(form =>
                    form.Title.Contains(searchTerm) ||
                    (
                        form.Description != null &&
                        form.Description.Contains(searchTerm)
                    ) ||
                    form.ExpenseItems.Any(item =>
                        item.Description.Contains(searchTerm)) ||
                    (
                        form.Employee != null &&
                        (
                            form.Employee.FirstName.Contains(searchTerm) ||
                            form.Employee.LastName.Contains(searchTerm) ||
                            (
                                form.Employee.Email != null &&
                                form.Employee.Email.Contains(searchTerm)
                            )
                        )
                    ) ||
                    (
                        form.Manager != null &&
                        (
                            form.Manager.FirstName.Contains(searchTerm) ||
                            form.Manager.LastName.Contains(searchTerm) ||
                            (
                                form.Manager.Email != null &&
                                form.Manager.Email.Contains(searchTerm)
                            )
                        )
                    )
                );
            }
            if (
                filter.Category.HasValue ||
                filter.ExpenseDateFrom.HasValue ||
                filter.ExpenseDateTo.HasValue
            )
            {
                var category = filter.Category;
                var expenseDateFrom = filter.ExpenseDateFrom?.Date;
                var expenseDateTo = filter.ExpenseDateTo?.Date;

                query = query.Where(form =>
                    form.ExpenseItems.Any(item =>
                        (
                            !category.HasValue ||
                            item.Category == category.Value
                        ) &&
                        (
                            !expenseDateFrom.HasValue ||
                            item.ExpenseDate >= expenseDateFrom.Value
                        ) &&
                        (
                            !expenseDateTo.HasValue ||
                            item.ExpenseDate <= expenseDateTo.Value
                        )
                    )
                );
            }
            return await query
                .OrderByDescending(form => form.CreatedAt)
                .Select(form => new AdminExpenseFormResponseDto
                {
                    Id = form.Id,
                    Title = form.Title,
                    Description = form.Description,
                    Currency = form.Currency,
                    EmployeeId = form.EmployeeId,
                    EmployeeName = form.Employee == null
                        ? form.EmployeeId
                        : form.Employee.FirstName == string.Empty &&
                            form.Employee.LastName == string.Empty
                                ? form.Employee.UserName ??
                                    form.Employee.Email ??
                                    form.EmployeeId
                                : (form.Employee.FirstName + " " +
                                    form.Employee.LastName).Trim(),
                    CreatedAt = form.CreatedAt,
                    UpdatedAt = form.UpdatedAt,
                    Status = form.Status,
                    ManagerId = form.ManagerId,
                    ManagerName = form.Manager == null
                        ? form.ManagerId
                        : form.Manager.FirstName == string.Empty &&
                            form.Manager.LastName == string.Empty
                                ? form.Manager.UserName ??
                                    form.Manager.Email ??
                                    form.ManagerId
                                : (form.Manager.FirstName + " " +
                                    form.Manager.LastName).Trim(),
                    ChangeRequestReason =
                        form.Status == ExpenseFormStatus.ChangeRequested
                            ? form.ExpenseTransactions
                                .Where(transaction =>
                                    transaction.Action ==
                                        ExpenseAction.ChangeRequested)
                                .OrderByDescending(transaction =>
                                    transaction.CreatedAt)
                                .ThenByDescending(transaction =>
                                    transaction.Id)
                                .Select(transaction => transaction.Comment)
                                .FirstOrDefault()
                            : null,
                    ExpenseItems = form.ExpenseItems
                        .Select(item => new ExpenseItemResponseDto
                        {
                            Id = item.Id,
                            ExpenseFormId = item.ExpenseFormId,
                            Category = item.Category,
                            ExpenseDate = item.ExpenseDate,
                            Description = item.Description,
                            Amount = item.Amount
                        })
                        .ToList()
                })
                .ToListAsync();
        }

        public async Task<AdminExpenseFormDetailResponseDto?>
            GetExpenseByIdAsync(int expenseFormId)
        {
            return await _context.ExpenseForms
                .AsNoTracking()
                .Where(form => form.Id == expenseFormId)
                .Select(form => new AdminExpenseFormDetailResponseDto
                {
                    Id = form.Id,
                    Title = form.Title,
                    Description = form.Description,
                    Currency = form.Currency,
                    EmployeeId = form.EmployeeId,
                    EmployeeName = form.Employee == null
                        ? form.EmployeeId
                        : form.Employee.FirstName == string.Empty &&
                            form.Employee.LastName == string.Empty
                                ? form.Employee.UserName ??
                                    form.Employee.Email ??
                                    form.EmployeeId
                                : (form.Employee.FirstName + " " +
                                    form.Employee.LastName).Trim(),
                    CreatedAt = form.CreatedAt,
                    UpdatedAt = form.UpdatedAt,
                    Status = form.Status,
                    ManagerId = form.ManagerId,
                    ManagerName = form.Manager == null
                        ? form.ManagerId
                        : form.Manager.FirstName == string.Empty &&
                            form.Manager.LastName == string.Empty
                                ? form.Manager.UserName ??
                                    form.Manager.Email ??
                                    form.ManagerId
                                : (form.Manager.FirstName + " " +
                                    form.Manager.LastName).Trim(),
                    ChangeRequestReason =
                        form.Status == ExpenseFormStatus.ChangeRequested
                            ? form.ExpenseTransactions
                                .Where(transaction =>
                                    transaction.Action ==
                                        ExpenseAction.ChangeRequested)
                                .OrderByDescending(transaction =>
                                    transaction.CreatedAt)
                                .ThenByDescending(transaction =>
                                    transaction.Id)
                                .Select(transaction => transaction.Comment)
                                .FirstOrDefault()
                            : null,
                    ExpenseItems = form.ExpenseItems
                        .Select(item => new ExpenseItemResponseDto
                        {
                            Id = item.Id,
                            ExpenseFormId = item.ExpenseFormId,
                            Category = item.Category,
                            ExpenseDate = item.ExpenseDate,
                            Description = item.Description,
                            Amount = item.Amount
                        })
                        .ToList(),
                    Transactions = form.ExpenseTransactions
                        .OrderBy(transaction => transaction.CreatedAt)
                        .ThenBy(transaction => transaction.Id)
                        .Select(transaction =>
                            new AdminExpenseTransactionResponseDto
                            {
                                Id = transaction.Id,

                                ActorUserId = transaction.ActorUserId,

                                ActorName = transaction.ActorUser == null
                                    ? transaction.ActorUserId
                                    : transaction.ActorUser.FirstName ==
                                        string.Empty &&
                                        transaction.ActorUser.LastName ==
                                        string.Empty
                                            ? transaction.ActorUser.UserName ??
                                                transaction.ActorUser.Email ??
                                                transaction.ActorUserId
                                            : (transaction.ActorUser.FirstName +
                                                " " +
                                                transaction.ActorUser.LastName)
                                                .Trim(),

                                Action = transaction.Action,

                                OldStatus = transaction.OldStatus,

                                NewStatus = transaction.NewStatus,

                                Comment = transaction.Comment,

                                CreatedAt = transaction.CreatedAt
                            })
                        .ToList()
                })
                .SingleOrDefaultAsync();
        }

        public async Task<AdminExpenseReportResponseDto>
            GetExpenseReportAsync(
                AdminExpenseReportRequestDto request)
        {
            var submissionDateFrom =
                request.SubmissionDateFrom!.Value.Date;

            var submissionDateTo =
                request.SubmissionDateTo!.Value.Date;

            var submissionDateEndExclusive =
                submissionDateTo.AddDays(1);

            var currency = request.Currency!.Value;

            var selectedForms = _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.CreatedAt >= submissionDateFrom &&
                    form.CreatedAt < submissionDateEndExclusive &&
                    form.Currency == currency);

            var totalExpenseForms =
                await selectedForms.CountAsync();

            var totalPaidAmount = await selectedForms
                .Where(form =>
                    form.Status == ExpenseFormStatus.Paid)
                .SelectMany(form => form.ExpenseItems)
                .SumAsync(item => (decimal?)item.Amount)
                ?? 0m;

            var completedFormTimes = await selectedForms
                .Where(form =>
                    form.Status == ExpenseFormStatus.Paid)
                .Select(form => new
                {
                    form.CreatedAt,

                    PaidAt = form.ExpenseTransactions
                        .Where(transaction =>
                            transaction.Action ==
                                ExpenseAction.MarkedAsPaid)
                        .OrderBy(transaction =>
                            transaction.CreatedAt)
                        .ThenBy(transaction =>
                            transaction.Id)
                        .Select(transaction =>
                            (DateTime?)transaction.CreatedAt)
                        .FirstOrDefault()
                })
                .ToListAsync();

            var processingHours = completedFormTimes
                .Where(item =>
                    item.PaidAt.HasValue &&
                    item.PaidAt.Value >= item.CreatedAt)
                .Select(item =>
                    (item.PaidAt!.Value - item.CreatedAt)
                        .TotalHours)
                .ToList();

            double? averageProcessingHours =
                processingHours.Count == 0
                    ? null
                    : processingHours.Average();

            var employeesByPaidExpense =
                await GetEmployeesByPaidExpenseAsync(
                    submissionDateFrom,
                    submissionDateEndExclusive,
                    currency);

            var monthlyPaidTrend =
                await GetMonthlyPaidTrendAsync(
                    submissionDateFrom,
                    submissionDateTo,
                    submissionDateEndExclusive,
                    currency);
            var workflowPerformance =
                await GetWorkflowPerformanceAsync(
                    submissionDateFrom,
                    submissionDateEndExclusive,
                    currency);

            return new AdminExpenseReportResponseDto
            {
                SubmissionDateFrom = submissionDateFrom,
                SubmissionDateTo = submissionDateTo,
                Currency = currency,
                TotalPaidAmount = totalPaidAmount,
                TotalExpenseForms = totalExpenseForms,
                AverageProcessingHours = averageProcessingHours,
                EmployeesByPaidExpense = employeesByPaidExpense,
                MonthlyPaidTrend = monthlyPaidTrend,
                WorkflowPerformance = workflowPerformance
            };
        }

        private async Task<List<EmployeePaidExpenseReportDto>>
            GetEmployeesByPaidExpenseAsync(
                DateTime submissionDateFrom,
                DateTime submissionDateEndExclusive,
                CurrencyType currency)
        {
            var employeeRoleId = await _context.Roles
                .AsNoTracking()
                .Where(role =>
                    role.Name == RoleNames.Employee)
                .Select(role => role.Id)
                .SingleAsync();

            return await _context.Users
                .AsNoTracking()
                .Where(user =>
                    _context.UserRoles.Any(userRole =>
                        userRole.UserId == user.Id &&
                        userRole.RoleId == employeeRoleId))
                .Select(user =>
                    new EmployeePaidExpenseReportDto
                    {
                        EmployeeId = user.Id,

                        EmployeeName =
                            user.FirstName == string.Empty &&
                            user.LastName == string.Empty
                                ? user.UserName ??
                                    user.Email ??
                                    user.Id
                                : (user.FirstName + " " +
                                    user.LastName).Trim(),

                        PaidAmount = user.CreatedExpenseForms
                            .Where(form =>
                                form.CreatedAt >=
                                    submissionDateFrom &&
                                form.CreatedAt <
                                    submissionDateEndExclusive &&
                                form.Currency == currency &&
                                form.Status ==
                                    ExpenseFormStatus.Paid)
                            .SelectMany(form =>
                                form.ExpenseItems)
                            .Sum(item =>
                                (decimal?)item.Amount)
                            ?? 0m
                    })
                .OrderByDescending(item =>
                    item.PaidAmount)
                .ThenBy(item =>
                    item.EmployeeName)
                .ToListAsync();
        }

        private async Task<List<MonthlyPaidExpenseReportDto>>
            GetMonthlyPaidTrendAsync(
                DateTime submissionDateFrom,
                DateTime submissionDateTo,
                DateTime submissionDateEndExclusive,
                CurrencyType currency)
        {
            var monthlyAmounts = await _context.ExpenseItems
                .AsNoTracking()
                .Where(item =>
                    item.ExpenseForm != null &&
                    item.ExpenseForm.CreatedAt >=
                        submissionDateFrom &&
                    item.ExpenseForm.CreatedAt <
                        submissionDateEndExclusive &&
                    item.ExpenseForm.Currency == currency &&
                    item.ExpenseForm.Status ==
                        ExpenseFormStatus.Paid)
                .GroupBy(item => new
                {
                    Year = item.ExpenseForm!.CreatedAt.Year,
                    Month = item.ExpenseForm.CreatedAt.Month
                })
                .Select(group =>
                    new MonthlyPaidExpenseReportDto
                    {
                        Year = group.Key.Year,
                        Month = group.Key.Month,
                        PaidAmount = group.Sum(item =>
                            item.Amount)
                    })
                .ToListAsync();

            var amountByMonth = monthlyAmounts
                .ToDictionary(
                    item => (item.Year, item.Month),
                    item => item.PaidAmount);

            var result =
                new List<MonthlyPaidExpenseReportDto>();

            var currentMonth = new DateTime(
                submissionDateFrom.Year,
                submissionDateFrom.Month,
                1);

            var finalMonth = new DateTime(
                submissionDateTo.Year,
                submissionDateTo.Month,
                1);

            while (currentMonth <= finalMonth)
            {
                amountByMonth.TryGetValue(
                    (currentMonth.Year, currentMonth.Month),
                    out var paidAmount);

                result.Add(new MonthlyPaidExpenseReportDto
                {
                    Year = currentMonth.Year,
                    Month = currentMonth.Month,
                    PaidAmount = paidAmount
                });

                if (currentMonth == finalMonth)
                {
                    break;
                }

                currentMonth = currentMonth.AddMonths(1);
            }

            return result;
        }

        private async Task<WorkflowPerformanceReportDto>
            GetWorkflowPerformanceAsync(
                DateTime submissionDateFrom,
                DateTime submissionDateEndExclusive,
                CurrencyType currency)
        {
            var workflowForms = await _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.CreatedAt >= submissionDateFrom &&
                    form.CreatedAt <
                        submissionDateEndExclusive &&
                    form.Currency == currency)
                .Select(form => new
                {
                    Transactions = form.ExpenseTransactions
                        .OrderBy(transaction =>
                            transaction.CreatedAt)
                        .ThenBy(transaction =>
                            transaction.Id)
                        .Select(transaction => new
                        {
                            transaction.Id,
                            transaction.Action,
                            transaction.CreatedAt
                        })
                        .ToList()
                })
                .ToListAsync();

            var managerApprovalHours = new List<double>();
            var accountantPaymentHours = new List<double>();
            var reviewedFormCount = 0;
            var changeRequestedFormCount = 0;

            foreach (var form in workflowForms)
            {
                var hasChangeRequest = form.Transactions
                    .Any(transaction =>
                        transaction.Action ==
                            ExpenseAction.ChangeRequested);

                var hasApproval = form.Transactions
                    .Any(transaction =>
                        transaction.Action ==
                            ExpenseAction.Approved);

                if (hasChangeRequest || hasApproval)
                {
                    reviewedFormCount++;
                }

                if (hasChangeRequest)
                {
                    changeRequestedFormCount++;
                }

                var approval = form.Transactions
                    .FirstOrDefault(transaction =>
                        transaction.Action ==
                            ExpenseAction.Approved);

                if (approval is null)
                {
                    continue;
                }

                var latestSubmission = form.Transactions
                    .Where(transaction =>
                        (
                            transaction.Action ==
                                ExpenseAction.Submitted ||
                            transaction.Action ==
                                ExpenseAction.Resubmitted
                        ) &&
                        (
                            transaction.CreatedAt <
                                approval.CreatedAt ||
                            (
                                transaction.CreatedAt ==
                                    approval.CreatedAt &&
                                transaction.Id < approval.Id
                            )
                        ))
                    .OrderByDescending(transaction =>
                        transaction.CreatedAt)
                    .ThenByDescending(transaction =>
                        transaction.Id)
                    .FirstOrDefault();

                if (latestSubmission is not null)
                {
                    var approvalHours =
                        (approval.CreatedAt -
                            latestSubmission.CreatedAt)
                        .TotalHours;

                    if (approvalHours >= 0)
                    {
                        managerApprovalHours.Add(
                            approvalHours);
                    }
                }

                var payment = form.Transactions
                    .Where(transaction =>
                        transaction.Action ==
                            ExpenseAction.MarkedAsPaid &&
                        (
                            transaction.CreatedAt >
                                approval.CreatedAt ||
                            (
                                transaction.CreatedAt ==
                                    approval.CreatedAt &&
                                transaction.Id > approval.Id
                            )
                        ))
                    .OrderBy(transaction =>
                        transaction.CreatedAt)
                    .ThenBy(transaction =>
                        transaction.Id)
                    .FirstOrDefault();

                if (payment is not null)
                {
                    var paymentHours =
                        (payment.CreatedAt -
                            approval.CreatedAt)
                        .TotalHours;

                    if (paymentHours >= 0)
                    {
                        accountantPaymentHours.Add(
                            paymentHours);
                    }
                }
            }

            var changeRequestRate =
                reviewedFormCount == 0
                    ? 0
                    : (double)changeRequestedFormCount /
                        reviewedFormCount * 100;

            return new WorkflowPerformanceReportDto
            {
                AverageManagerApprovalHours =
                    managerApprovalHours.Count == 0
                        ? null
                        : managerApprovalHours.Average(),

                AverageAccountantPaymentHours =
                    accountantPaymentHours.Count == 0
                        ? null
                        : accountantPaymentHours.Average(),

                ChangeRequestRate = changeRequestRate
            };
        }
    }
}
