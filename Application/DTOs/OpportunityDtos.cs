namespace CRM.Application.DTOs;

public class OpportunityCreateDto
{
    public int AccountID { get; set; }
    public string Name { get; set; } = default!;
    public string Stage { get; set; } = "Prospecting";
    public decimal Amount { get; set; }
    public byte Probability { get; set; }
    public DateOnly? ExpectedCloseDate { get; set; }
}

public class OpportunityUpdateDto : OpportunityCreateDto
{
    public int OpportunityID { get; set; }
}