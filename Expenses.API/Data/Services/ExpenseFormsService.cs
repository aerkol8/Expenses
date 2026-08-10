using Expenses.Api.Data.Enums;
using Expenses.API.Data.Models;
using Expenses.API.DTOs.ExpenseForms;
using Microsoft.EntityFrameworkCore;

namespace Expenses.API.Data.Services
{
    public class ExpenseFormsService
    {
        private readonly AppDbContext _context;

        public ExpenseFormsService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<ExpenseFormResponseDto>>
            GetForEmployeeAsync(
                string employeeId,
                ExpenseListFilterRequestDto filter)
        {
            var query = _context.ExpenseForms
                .AsNoTracking()
                .Include(form => form.ExpenseItems)
                .Include(form => form.ExpenseTransactions)
                .Where(form => form.EmployeeId == employeeId);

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
                        item.Description.Contains(searchTerm))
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
                            item.ExpenseDate >=
                                expenseDateFrom.Value
                        ) &&
                        (
                            !expenseDateTo.HasValue ||
                            item.ExpenseDate <=
                                expenseDateTo.Value
                        )
                    )
                );
            }

            var expenseForms = await query
                .OrderByDescending(form => form.CreatedAt)
                .ToListAsync();

            return expenseForms
                .Select(MapToResponse)
                .ToList();
        }
        public async Task<ExpenseFormResponseDto?>
            GetForEmployeeByIdAsync(
                int expenseFormId,
                string employeeId)
        {
            var expenseForm = await _context.ExpenseForms
                .AsNoTracking()
                .Include(form => form.ExpenseItems)
                .Include(form => form.ExpenseTransactions)
                .SingleOrDefaultAsync(form =>
                    form.Id == expenseFormId &&
                    form.EmployeeId == employeeId);

            return expenseForm is null
                ? null
                : MapToResponse(expenseForm);
        }

        public async Task<(ExpenseFormResponseDto? Form, string? Error)> CreateAsync(string employeeId, CreateExpenseFormRequestDto request)
        {
            var validationError = ValidateRequest(request);

            if (validationError is not null)
            {
                return (null, validationError);
            }

            var employee = await _context.Users
                .AsNoTracking()
                .SingleOrDefaultAsync(user =>
                    user.Id == employeeId);

            if (employee is null)
            {
                return (null, "Employee could not be found.");
            }

            if (string.IsNullOrWhiteSpace(employee.ManagerId))
            {
                return (
                    null,
                    "A manager has not been assigned to this employee.");
            }
            var now = DateTime.UtcNow;

            var expenseForm = new ExpenseForm
            {
                Title = request.Title.Trim(),

                Description =
                    string.IsNullOrWhiteSpace(request.Description)
                        ? null
                        : request.Description.Trim(),

                Currency = request.Currency!.Value,

                EmployeeId = employee.Id,

                ManagerId = employee.ManagerId,

                CreatedAt = now,

                UpdatedAt = null,

                Status = ExpenseFormStatus.PendingApproval,

                ExpenseItems = request.ExpenseItems
                    .Select(item => new ExpenseItem
                    {
                        Category = item.Category!.Value,

                        ExpenseDate =
                            item.ExpenseDate!.Value.Date,

                        Description =
                            item.Description.Trim(),

                        Amount = item.Amount
                    })
                    .ToList(),

                ExpenseTransactions = new List<ExpenseTransaction>
                {
                    new ExpenseTransaction
                    {
                        ActorUserId = employee.Id,
                        Action = ExpenseAction.Submitted,
                        OldStatus = null,
                        NewStatus = ExpenseFormStatus.PendingApproval,
                        Comment = null,
                        CreatedAt = now
                    }
                }
            };

            _context.ExpenseForms.Add(expenseForm);

            await _context.SaveChangesAsync();

            return (
                MapToResponse(expenseForm),
                null);
        }

        public async Task<( ExpenseFormResponseDto? Form,string? Error)> UpdateAsync(int expenseFormId, string employeeId, CreateExpenseFormRequestDto request)
        {
            var validationError = ValidateRequest(request);

            if (validationError is not null)
            {
                return (null, validationError);
            }

            var expenseForm = await _context.ExpenseForms
                .Include(form => form.ExpenseItems)
                .SingleOrDefaultAsync(form =>
                    form.Id == expenseFormId &&
                    form.EmployeeId == employeeId);

            if (expenseForm is null)
            {
                return (null, "Expense form could not be found.");
            }

            if (
                expenseForm.Status !=
                    ExpenseFormStatus.PendingApproval &&
                expenseForm.Status !=
                    ExpenseFormStatus.ChangeRequested
            )
            {
                return (
                    null,
                    "Only pending or change-requested expense forms can be edited.");
            }

            var oldStatus = expenseForm.Status;
            var now = DateTime.UtcNow;

            expenseForm.Title = request.Title.Trim();

            expenseForm.Description =
                string.IsNullOrWhiteSpace(request.Description)
                    ? null
                    : request.Description.Trim();

            expenseForm.Currency = request.Currency!.Value;
            expenseForm.UpdatedAt = now;
            expenseForm.Status =
                ExpenseFormStatus.PendingApproval;

            _context.ExpenseItems.RemoveRange(
                expenseForm.ExpenseItems);

            expenseForm.ExpenseItems.Clear();

            foreach (var item in request.ExpenseItems)
            {
                expenseForm.ExpenseItems.Add(new ExpenseItem
                {
                    Category = item.Category!.Value,
                    ExpenseDate = item.ExpenseDate!.Value.Date,
                    Description = item.Description.Trim(),
                    Amount = item.Amount
                });
            }
            expenseForm.ExpenseTransactions.Add(
                new ExpenseTransaction
                {
                    ExpenseFormId = expenseForm.Id,
                    ActorUserId = employeeId,
                    Action = ExpenseAction.Resubmitted,
                    OldStatus = oldStatus,
                    NewStatus = ExpenseFormStatus.PendingApproval,
                    Comment = null,
                    CreatedAt = now
                });
            await _context.SaveChangesAsync();

            return (
                MapToResponse(expenseForm),
                null);
        }

        private static string? ValidateRequest(
            CreateExpenseFormRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
            {
                return "Form title is mandatory.";
            }

            if (request.Title.Trim().Length > 150)
            {
                return "Form title can be maximum 150 characters.";
            }

            if (
                request.Description is not null &&
                request.Description.Trim().Length > 1000)
            {
                return "Form description can be maximum 1000 characters.";
            }

            if (
                request.Currency is null ||
                !Enum.IsDefined(
                    typeof(CurrencyType),
                    request.Currency.Value))
            {
                return "Invalid currency type.";
            }

            if (
                request.ExpenseItems is null ||
                request.ExpenseItems.Count == 0)
            {
                return "At least one expense item is required.";
            }

            foreach (var item in request.ExpenseItems)
            {
                if (
                    item.Category is null ||
                    !Enum.IsDefined(
                        typeof(ExpenseCategory),
                        item.Category.Value))
                {
                    return "Invalid expense category.";
                }

                if (item.ExpenseDate is null)
                {
                    return "Expense date is mandatory.";
                }

                if (
                    item.ExpenseDate.Value.Date >
                    DateTime.UtcNow.Date)
                {
                    return "Expense date cannot be in the future.";
                }

                if (string.IsNullOrWhiteSpace(item.Description))
                {
                    return "Expense description is mandatory.";
                }

                if (item.Description.Trim().Length > 500)
                {
                    return "Expense description can be maximum 500 characters.";
                }

                if (
                    item.Amount < 0.01m ||
                    item.Amount > 5000m)
                {
                    return "Amount must be between 0.01 and 5000.";
                }
            }

            if (request.ExpenseItems.Sum(item => item.Amount) > 5000m)
            {
                return "Expense form total amount cannot exceed 5000.";
            }

            return null;
        }

        private static ExpenseFormResponseDto MapToResponse(
            ExpenseForm expenseForm)
        {
            return new ExpenseFormResponseDto
            {
                Id = expenseForm.Id,

                Title = expenseForm.Title,

                Description = expenseForm.Description,

                Currency = expenseForm.Currency,

                EmployeeId = expenseForm.EmployeeId,

                CreatedAt = expenseForm.CreatedAt,

                UpdatedAt = expenseForm.UpdatedAt,

                Status = expenseForm.Status,

                ManagerId = expenseForm.ManagerId,
                ChangeRequestReason =
                    expenseForm.Status ==
                        ExpenseFormStatus.ChangeRequested
                            ? expenseForm.ExpenseTransactions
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

                ExpenseItems = expenseForm.ExpenseItems
                    .Select(item =>
                        new ExpenseItemResponseDto
                        {
                            Id = item.Id,

                            ExpenseFormId =
                                item.ExpenseFormId,

                            Category = item.Category,

                            ExpenseDate =
                                item.ExpenseDate,

                            Description =
                                item.Description,

                            Amount = item.Amount
                        })
                    .ToList()
            };
        }
    }
}
