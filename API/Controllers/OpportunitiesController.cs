
using Infrastructure.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OpportunitiesController : ControllerBase
{
    private readonly OpportunityRepository _repo;
    public OpportunitiesController(OpportunityRepository repo) => _repo = repo;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private bool IsManager =>
        User.IsInRole("Admin") || User.IsInRole("SalesManager");

    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await _repo.GetAllAsync(IsManager ? null : CurrentUserId));

    [HttpPost("{id:int}/close")]
    public async Task<IActionResult> Close(int id, [FromQuery] bool isWon)
        => await _repo.CloseAsync(id, isWon) ? Ok(new { message = "تم الإغلاق" }) : NotFound();
}