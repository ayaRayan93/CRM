using Application.Interfaces;

using Dapper;
using Domian.Entities;

namespace Infrastructure.Repositories;

public class AccountRepository : IRepository<Account>
{
    private readonly IDbConnectionFactory _factory;

    public AccountRepository(IDbConnectionFactory factory) => _factory = factory;

    public async Task<IEnumerable<Account>> GetAllAsync()
    {
        using var db = _factory.CreateConnection();
        return await db.QueryAsync<Account>(
            "SELECT * FROM sales.Accounts ORDER BY AccountName");
    }

    public async Task<Account?> GetByIdAsync(int id)
    {
        using var db = _factory.CreateConnection();
        return await db.QuerySingleOrDefaultAsync<Account>(
            "SELECT * FROM sales.Accounts WHERE AccountID = @id", new { id });
    }

    public async Task<int> CreateAsync(Account e)
    {
        using var db = _factory.CreateConnection();
        const string sql = @"
            INSERT INTO sales.Accounts
              (AccountName, Industry, Website, Phone, Email, City, Country,
               AnnualRevenue, OwnerUserID, Status)
            VALUES
              (@AccountName, @Industry, @Website, @Phone, @Email, @City, @Country,
               @AnnualRevenue, @OwnerUserID, @Status);
            SELECT CAST(SCOPE_IDENTITY() AS INT);";
        return await db.ExecuteScalarAsync<int>(sql, e);
    }

    public async Task<bool> UpdateAsync(Account e)
    {
        using var db = _factory.CreateConnection();
        const string sql = @"
            UPDATE sales.Accounts
            SET AccountName=@AccountName, Industry=@Industry, Website=@Website,
                Phone=@Phone, Email=@Email, City=@City, Country=@Country,
                AnnualRevenue=@AnnualRevenue, Status=@Status,
                UpdatedAt=SYSUTCDATETIME()
            WHERE AccountID=@AccountID;";
        return await db.ExecuteAsync(sql, e) > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        using var db = _factory.CreateConnection();
        return await db.ExecuteAsync(
            "DELETE FROM sales.Accounts WHERE AccountID=@id", new { id }) > 0;
    }
}