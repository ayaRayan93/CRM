using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class Ticket
    {
        public long TicketID { get; set; }
        public string TicketNumber { get; set; } = default!;
        public int? AccountID { get; set; }
        public int? ContactID { get; set; }
        public string Subject { get; set; } = default!;
        public string? Description { get; set; }
        public string Priority { get; set; } = "Medium";
        public string Status { get; set; } = "Open";
        public int? AssignedTo { get; set; }
        public DateTime? SLADueAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
