using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Lead
    {
        public int LeadID { get; set; }
        public string FirstName { get; set; } = default!;
        public string? LastName { get; set; }
        public string? CompanyName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Source { get; set; }
        public string Status { get; set; } = "New";
        public int Score { get; set; }
        public int OwnerUserID { get; set; }
        public int? ConvertedAccountID { get; set; }
        public int? ConvertedContactID { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
