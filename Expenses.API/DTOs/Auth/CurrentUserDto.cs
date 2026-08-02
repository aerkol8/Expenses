namespace Expenses.API.DTOs.Auth
{
    public class CurrentUserDto
    {
        public string UserId { get; set; } = string.Empty;

        public string UserName { get; set; } = string.Empty;

        public List<string> Roles { get; set; } = new List<string>();
    }
}
