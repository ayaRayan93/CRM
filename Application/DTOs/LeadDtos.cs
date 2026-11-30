using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public class LeadCreateDto
    {
        public string FirstName { get; set; } = default!;
        public string? LastName { get; set; }
        public string? CompanyName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Source { get; set; }
        public int Score { get; set; }
    }

    public class ConvertLeadDto
    {
        public bool CreateOpportunity { get; set; } = true;
        public string? OpportunityName { get; set; }
        public decimal OpportunityAmount { get; set; }
    }

    public class ConvertLeadResultDto
    {
        public int AccountID { get; set; }
        public int ContactID { get; set; }
        public int? OpportunityID { get; set; }
    }
}
