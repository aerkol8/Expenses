using Expenses.API.Data.Constants;
using Expenses.API.Data.Services;
using Expenses.API.DTOs.ExpenseForms;
using Expenses.API.DTOs.Reports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Expenses.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = RoleNames.Admin)]
    public class AdminController : ControllerBase
    {
        private readonly AdminService _adminService;

        public AdminController(AdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpGet("expense-forms")]
        public async Task<ActionResult<
            List<AdminExpenseFormResponseDto>>> GetExpenseForms(
                [FromQuery] AdminExpenseListFilterRequestDto filter)
        {
            var expenseForms = await _adminService
                .GetAllExpenseFormsAsync(filter);

            return Ok(expenseForms);
        }

        [HttpGet("expense-forms/{id:int}")]
        public async Task<ActionResult<AdminExpenseFormDetailResponseDto>>
            GetExpenseById(int id)
        {
            var expenseForm = await _adminService
                .GetExpenseByIdAsync(id);

            if (expenseForm is null)
            {
                return NotFound(new
                {
                    message = "Expense form could not be found."
                });
            }

            return Ok(expenseForm);
        }

        [HttpGet("reports/expense-summary")]
        public async Task<ActionResult<AdminExpenseReportResponseDto>>
            GetExpenseReport(
                [FromQuery] AdminExpenseReportRequestDto request)
        {
            var report = await _adminService
                .GetExpenseReportAsync(request);

            return Ok(report);
        }
    }
}
