using Expenses.Api.Data.Enums;
using System.ComponentModel.DataAnnotations;

namespace Expenses.API.DTOs.ExpenseForms
{
    public class AdminExpenseListFilterRequestDto
        : ExpenseListFilterRequestDto
    {
        [EnumDataType(typeof(ExpenseFormStatus))]
        public ExpenseFormStatus? Status { get; set; }
    }
}