using Application.DTOs;
using Domain.Entities;
using Infrastructure.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountsController : ControllerBase
{
    private readonly AccountRepository _repo;
    public AccountsController(AccountRepository repo) => _repo = repo;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _repo.GetAllAsync();
        return Ok(list);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var acc = await _repo.GetByIdAsync(id);
        return acc is null ? NotFound() : Ok(acc);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AccountCreateDto dto)
    {
        var entity = new Account
        {
            AccountName = dto.AccountName,
            Industry = dto.Industry,
            Website = dto.Website,
            Phone = dto.Phone,
            Email = dto.Email,
            City = dto.City,
            Country = dto.Country,
            AnnualRevenue = dto.AnnualRevenue,
            Status = dto.Status,
            OwnerUserID = CurrentUserId
        };
        var id = await _repo.CreateAsync(entity);
        return CreatedAtAction(nameof(Get), new { id }, new { id });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] AccountUpdateDto dto)
    {
        if (id != dto.AccountID) return BadRequest();
        var entity = new Account
        {
            AccountID = id,
            AccountName = dto.AccountName,
            Industry = dto.Industry,
            Website = dto.Website,
            Phone = dto.Phone,
            Email = dto.Email,
            City = dto.City,
            Country = dto.Country,
            AnnualRevenue = dto.AnnualRevenue,
            Status = dto.Status,
            OwnerUserID = CurrentUserId
        };
        return await _repo.UpdateAsync(entity) ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin,SalesManager")]
    public async Task<IActionResult> Delete(int id)
        => await _repo.DeleteAsync(id) ? NoContent() : NotFound();
}