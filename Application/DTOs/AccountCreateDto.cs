using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class AccountCreateDto
    {
        public string AccountName { get; set; } = default!;
        public string? Industry { get; set; }
        public string? Website { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public decimal? AnnualRevenue { get; set; }
        public string Status { get; set; } = "Active";
    }

    public class AccountUpdateDto : AccountCreateDto
    {
        public int AccountID { get; set; }
    }

    public class AccountReadDto
    {
        public int AccountID { get; set; }
        public string AccountName { get; set; } = default!;
        public string? Industry { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public string Status { get; set; } = default!;
        public int OwnerUserID { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
