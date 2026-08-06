using Expenses.Api.Data.Enums;
using Expenses.API.DTOs.ExpenseForms;
using Microsoft.EntityFrameworkCore;
using Expenses.API.Data.Models;

namespace Expenses.API.Data.Services
{
    public class AccountantService
    {
        private readonly AppDbContext _context;

        public AccountantService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<AccountantExpenseFormResponseDto>>
            GetExpensesAwaitingPaymentAsync(
                ExpenseListFilterRequestDto filter)
        {
            var query = _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.Status == ExpenseFormStatus.Approved);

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
                .Select(form => new AccountantExpenseFormResponseDto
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

        public async Task<AccountantExpenseFormResponseDto?>
            GetExpenseByIdAsync(int expenseFormId)
        {
            return await _context.ExpenseForms
                .AsNoTracking()
                .Where(form =>
                    form.Id == expenseFormId &&
                    form.Status == ExpenseFormStatus.Approved)
                .Select(form => new AccountantExpenseFormResponseDto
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
                .SingleOrDefaultAsync();
        }

        public async Task<bool> MarkExpenseAsPaidAsync(
            int expenseFormId,
            string accountantId)
        {
            var expenseForm = await _context.ExpenseForms
                .SingleOrDefaultAsync(form =>
                    form.Id == expenseFormId &&
                    form.Status == ExpenseFormStatus.Approved);

            if (expenseForm is null)
            {
                return false;
            }

            var now = DateTime.UtcNow;

            expenseForm.Status = ExpenseFormStatus.Paid;
            expenseForm.UpdatedAt = now;

            expenseForm.ExpenseTransactions.Add(
                new ExpenseTransaction
                {
                    ExpenseFormId = expenseForm.Id,
                    ActorUserId = accountantId,
                    Action = ExpenseAction.MarkedAsPaid,
                    OldStatus = ExpenseFormStatus.Approved,
                    NewStatus = ExpenseFormStatus.Paid,
                    Comment = null,
                    CreatedAt = now
                });

            await _context.SaveChangesAsync();

            return true;
        }
    }
}
