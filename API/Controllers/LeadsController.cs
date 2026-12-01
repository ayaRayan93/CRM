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
public class LeadsController : ControllerBase
{
    private readonly LeadRepository _repo;
    public LeadsController(LeadRepository repo) => _repo = repo;
    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await _repo.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var l = await _repo.GetByIdAsync(id);
        return l is null ? NotFound() : Ok(l);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] LeadCreateDto dto)
    {
        var entity = new Lead
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            CompanyName = dto.CompanyName,
            Email = dto.Email,
            Phone = dto.Phone,
            Source = dto.Source,
            Score = dto.Score,
            Status = "New",
            OwnerUserID = CurrentUserId
        };
        var id = await _repo.CreateAsync(entity);
        return CreatedAtAction(nameof(Get), new { id }, new { id });
    }

    /// <summary>تحويل Lead إلى Account + Contact + Opportunity</summary>
    [HttpPost("{id:int}/convert")]
    public async Task<IActionResult> Convert(int id, [FromBody] ConvertLeadDto dto)
    {
        try
        {
            var result = await _repo.ConvertAsync(id, CurrentUserId, dto);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}