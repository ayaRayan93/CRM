using Domian.Entities;
using Dapper;

namespace Infrastructure.Repositories;

public class OpportunityRepository
{
    private readonly IDbConnectionFactory _factory;
    public OpportunityRepository(IDbConnectionFactory factory) => _factory = factory;

    public async Task<IEnumerable<Opportunity>> GetAllAsync(int? userId = null)
    {
        using var db = _factory.CreateConnection();
        const string sql = @"
            SELECT o.*, a.AccountName
            FROM sales.Opportunities o
            JOIN sales.Accounts a ON a.AccountID = o.AccountID
            WHERE (@userId IS NULL OR o.OwnerUserID = @userId)
            ORDER BY o.CreatedAt DESC";
        return await db.QueryAsync<Opportunity>(sql, new { userId });
    }

    public async Task<bool> CloseAsync(int id, bool isWon)
    {
        using var db = _factory.CreateConnection();
        const string sp = "sales.sp_CloseOpportunity";
        var p = new DynamicParameters();
        p.Add("@OpportunityID", id);
        p.Add("@IsWon", isWon);
        await db.ExecuteAsync(sp, p, commandType: System.Data.CommandType.StoredProcedure);
        return true;
    }
}