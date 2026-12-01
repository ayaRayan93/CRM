using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Opportunity
    {
        public int OpportunityID { get; set; }
        public int AccountID { get; set; }
        public string AccountName { get; set; } = default!;
        public int? ContactID { get; set; }
        public string Name { get; set; } = default!;
        public string Stage { get; set; } = "Prospecting";
        public decimal Amount { get; set; }
        public byte Probability { get; set; }
        public DateOnly? ExpectedCloseDate { get; set; }
        public int OwnerUserID { get; set; }
        public DateTime CreatedAt { get; set; }

    }
}
