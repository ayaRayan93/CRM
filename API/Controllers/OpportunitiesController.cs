using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;
using System.Security.Claims;
using CRM.Application.DTOs;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OpportunitiesController : ControllerBase
{
    private readonly string _connectionString;
    public OpportunitiesController(IConfiguration config)
        => _connectionString = config.GetConnectionString("CrmDb")!;

    private SqlConnection CreateConnection() => new SqlConnection(_connectionString);
    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // GET: api/opportunities (يقبل فلتر userId اختياري)
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? userId = null)
    {
        using var db = CreateConnection();
        const string sql = @"
            SELECT o.OpportunityID, o.AccountID, a.AccountName, o.ContactID,
                   o.Name, o.Stage, o.Amount, o.Probability,
                   o.ExpectedCloseDate, o.OwnerUserID, o.CreatedAt
            FROM sales.Opportunities o
            JOIN sales.Accounts a ON a.AccountID = o.AccountID
            WHERE (@userId IS NULL OR o.OwnerUserID = @userId)
            ORDER BY o.CreatedAt DESC";

        var list = await db.QueryAsync(sql, new { userId });
        return Ok(list);
    }

    // GET: api/opportunities/5
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        using var db = CreateConnection();
        const string sql = @"
            SELECT o.*, a.AccountName
            FROM sales.Opportunities o
            JOIN sales.Accounts a ON a.AccountID = o.AccountID
            WHERE o.OpportunityID = @id";

        var opp = await db.QuerySingleOrDefaultAsync(sql, new { id });
        return opp is null ? NotFound(new { message = "الفرصة غير موجودة" }) : Ok(opp);
    }

    // POST: api/opportunities
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] OpportunityCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            return BadRequest(new { message = "اسم الفرصة مطلوب" });

        using var db = CreateConnection();
        const string sql = @"
            INSERT INTO sales.Opportunities
                (AccountID, Name, Stage, Amount, Probability, ExpectedCloseDate, OwnerUserID)
            VALUES
                (@AccountID, @Name, @Stage, @Amount, @Probability, @ExpectedCloseDate, @OwnerUserID);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";

        var id = await db.ExecuteScalarAsync<int>(sql, new
        {
            dto.AccountID,
            dto.Name,
            Stage = string.IsNullOrWhiteSpace(dto.Stage) ? "Prospecting" : dto.Stage,
            dto.Amount,
            dto.Probability,
            dto.ExpectedCloseDate,
            OwnerUserID = CurrentUserId
        });

        return CreatedAtAction(nameof(Get), new { id }, new { id });
    }

    // PUT: api/opportunities/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] OpportunityUpdateDto dto)
    {
        using var db = CreateConnection();
        const string sql = @"
            UPDATE sales.Opportunities
            SET AccountID = @AccountID,
                Name = @Name,
                Stage = @Stage,
                Amount = @Amount,
                Probability = @Probability,
                ExpectedCloseDate = @ExpectedCloseDate,
                UpdatedAt = SYSUTCDATETIME()
            WHERE OpportunityID = @id";

        var rows = await db.ExecuteAsync(sql, new
        {
            id,
            dto.AccountID,
            dto.Name,
            dto.Stage,
            dto.Amount,
            dto.Probability,
            dto.ExpectedCloseDate
        });

        return rows == 0 ? NotFound() : NoContent();
    }

    // PUT: api/opportunities/5/stage (للسحب والإفلات)
    [HttpPut("{id:int}/stage")]
    public async Task<IActionResult> UpdateStage(int id, [FromBody] UpdateStageDto dto)
    {
        using var db = CreateConnection();
        const string sql = @"
            UPDATE sales.Opportunities
            SET Stage = @Stage,
                Probability = CASE 
                                WHEN @Stage = 'ClosedWon' THEN 100
                                WHEN @Stage = 'ClosedLost' THEN 0
                                ELSE Probability
                              END,
                UpdatedAt = SYSUTCDATETIME()
            WHERE OpportunityID = @id";

        var rows = await db.ExecuteAsync(sql, new { id, dto.Stage });
        return rows == 0 ? NotFound() : Ok(new { message = "تم تحديث المرحلة" });
    }

    // POST: api/opportunities/5/close
    [HttpPost("{id:int}/close")]
    public async Task<IActionResult> Close(int id, [FromQuery] bool isWon)
    {
        using var db = CreateConnection();
        var p = new DynamicParameters();
        p.Add("@OpportunityID", id);
        p.Add("@IsWon", isWon);
        await db.ExecuteAsync("sales.sp_CloseOpportunity", p,
            commandType: System.Data.CommandType.StoredProcedure);

        return Ok(new { message = isWon ? "تم الفوز بالفرصة 🎉" : "تم خسارة الفرصة" });
    }
}

public class UpdateStageDto
{
    public string Stage { get; set; } = string.Empty;
}