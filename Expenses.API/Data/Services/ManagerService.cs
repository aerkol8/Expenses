using Expenses.Api.Data.Enums;
using Expenses.API.Data.Models;
using Expenses.API.DTOs.ExpenseForms;
using Microsoft.EntityFrameworkCore;

namespace Expenses.API.Data.Services
{
    public class ManagerService
    {
        private readonly AppDbContext _context;

        public ManagerService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<ManagerExpenseFormResponseDto>>
            GetExpensesAwaitingApprovalAsync(
                string managerId,
                ExpenseListFilterRequestDto filter)
        {
            var query = _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.ManagerId == managerId &&
                    form.Status == ExpenseFormStatus.PendingApproval);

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
                var expenseDateFrom =
                    filter.ExpenseDateFrom?.Date;
                var expenseDateTo =
                    filter.ExpenseDateTo?.Date;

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
                .Select(form => new ManagerExpenseFormResponseDto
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
                    ChangeRequestReason = null,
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
        public async Task<ManagerExpenseFormResponseDto?>
            GetAssignedExpenseByIdAsync(
                int expenseFormId,
                string managerId)
        {
            return await _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.Id == expenseFormId &&
                    form.ManagerId == managerId &&
                    form.Status == ExpenseFormStatus.PendingApproval)
                .Select(form => new ManagerExpenseFormResponseDto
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
                                .Select(transaction =>
                                    transaction.Comment)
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
                .SingleOrDefaultAsync();
        }
        public async Task<bool> ApproveExpenseAsync(
            int expenseFormId,
            string managerId)
        {
            var expenseForm = await _context.ExpenseForms
                .SingleOrDefaultAsync(form =>
                    form.Id == expenseFormId &&
                    form.ManagerId == managerId &&
                    form.Status == ExpenseFormStatus.PendingApproval);

            if (expenseForm is null)
            {
                return false;
            }

            var now = DateTime.UtcNow;

            expenseForm.Status = ExpenseFormStatus.Approved;
            expenseForm.UpdatedAt = now;

            expenseForm.ExpenseTransactions.Add(
                new ExpenseTransaction
                {
                    ExpenseFormId = expenseForm.Id,
                    ActorUserId = managerId,
                    Action = ExpenseAction.Approved,
                    OldStatus = ExpenseFormStatus.PendingApproval,
                    NewStatus = ExpenseFormStatus.Approved,
                    Comment = null,
                    CreatedAt = now
                });

            await _context.SaveChangesAsync();

            return true;
        }
        public async Task<(bool Succeeded, string? Error)>
            RequestExpenseChangesAsync(
                int expenseFormId,
                string managerId,
                string reason)
        {
            if (string.IsNullOrWhiteSpace(reason))
            {
                return (
                    false,
                    "Change reason is required.");
            }

            var normalizedReason = reason.Trim();

            if (normalizedReason.Length > 500)
            {
                return (
                    false,
                    "Change reason can be at most 500 characters.");
            }

            var expenseForm = await _context.ExpenseForms
                .SingleOrDefaultAsync(form =>
                    form.Id == expenseFormId &&
                    form.ManagerId == managerId &&
                    form.Status == ExpenseFormStatus.PendingApproval);

            if (expenseForm is null)
            {
                return (
                    false,
                    "Only an assigned pending expense form can have changes requested.");
            }

            var now = DateTime.UtcNow;

            expenseForm.Status = ExpenseFormStatus.ChangeRequested;
            expenseForm.UpdatedAt = now;

            expenseForm.ExpenseTransactions.Add(
                new ExpenseTransaction
                {
                    ExpenseFormId = expenseForm.Id,
                    ActorUserId = managerId,
                    Action = ExpenseAction.ChangeRequested,
                    OldStatus = ExpenseFormStatus.PendingApproval,
                    NewStatus = ExpenseFormStatus.ChangeRequested,
                    Comment = normalizedReason,
                    CreatedAt = now
                });

            await _context.SaveChangesAsync();

            return (true, null);
        }
    }
}
