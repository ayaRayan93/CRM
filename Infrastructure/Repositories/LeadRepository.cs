using Application.DTOs;
using Dapper;
using Domian.Entities;

namespace Infrastructure.Repositories;

public class LeadRepository
{
    private readonly IDbConnectionFactory _factory;
    public LeadRepository(IDbConnectionFactory factory) => _factory = factory;

    public async Task<IEnumerable<Lead>> GetAllAsync()
    {
        using var db = _factory.CreateConnection();
        return await db.QueryAsync<Lead>("SELECT * FROM sales.Leads ORDER BY LeadID DESC");
    }

    public async Task<Lead?> GetByIdAsync(int id)
    {
        using var db = _factory.CreateConnection();
        return await db.QuerySingleOrDefaultAsync<Lead>(
            "SELECT * FROM sales.Leads WHERE LeadID=@id", new { id });
    }

    public async Task<int> CreateAsync(Lead l)
    {
        using var db = _factory.CreateConnection();
        const string sql = @"
            INSERT INTO sales.Leads (FirstName, LastName, CompanyName, Email, Phone, Source, Status, Score, OwnerUserID)
            VALUES (@FirstName, @LastName, @CompanyName, @Email, @Phone, @Source, @Status, @Score, @OwnerUserID);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";
        return await db.ExecuteScalarAsync<int>(sql, l);
    }

    /// <summary>يستدعي SP في SQL Server لتحويل Lead في Transaction آمنة</summary>
    public async Task<ConvertLeadResultDto> ConvertAsync(int leadId, int ownerId, ConvertLeadDto dto)
    {
        using var db = _factory.CreateConnection();
        var p = new DynamicParameters();
        p.Add("@LeadID", leadId);
        p.Add("@OwnerUserID", ownerId);
        p.Add("@CreateOpportunity", dto.CreateOpportunity);
        p.Add("@OpportunityName", dto.OpportunityName);
        p.Add("@OpportunityAmount", dto.OpportunityAmount);
        p.Add("@NewAccountID", dbType: System.Data.DbType.Int32, direction: System.Data.ParameterDirection.Output);
        p.Add("@NewContactID", dbType: System.Data.DbType.Int32, direction: System.Data.ParameterDirection.Output);
        p.Add("@NewOpportunityID", dbType: System.Data.DbType.Int32, direction: System.Data.ParameterDirection.Output);

        await db.ExecuteAsync("sales.sp_ConvertLead", p, commandType: System.Data.CommandType.StoredProcedure);

        return new ConvertLeadResultDto
        {
            AccountID = p.Get<int>("@NewAccountID"),
            ContactID = p.Get<int>("@NewContactID"),
            OpportunityID = p.Get<int?>("@NewOpportunityID") ?? 0
        };
    }
}