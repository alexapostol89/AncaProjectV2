using System.Net;
using System.Net.Http.Json;
using api.Tests.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace api.Tests.Api;

/// <summary>Sign-up: an account can only be created after accepting the privacy policy (GDPR).</summary>
public sealed class RegisterEndpointTests : IDisposable
{
    private readonly ApiFactory _api = new();

    private static object SignUp(bool? acceptPrivacyPolicy) => acceptPrivacyPolicy is null
        ? new { fullName = "Ioana Ionescu", email = "ioana@example.com", password = "Parola123" }
        : new { fullName = "Ioana Ionescu", email = "ioana@example.com", password = "Parola123", acceptPrivacyPolicy };

    private async Task<bool> AccountExistsAsync()
    {
        await using var db = _api.CreateDbContext();
        return await db.Users.AnyAsync(u => u.Email == "ioana@example.com");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(null)]
    public async Task Sign_up_without_accepting_the_privacy_policy_is_rejected(bool? accepted)
    {
        _api.EnsureDatabase();

        var response = await _api.Anonymous().PostAsJsonAsync("/api/auth/register", SignUp(accepted));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("AcceptPrivacyPolicy", await response.Content.ReadAsStringAsync());
        Assert.False(await AccountExistsAsync());
    }

    [Fact]
    public async Task Sign_up_with_the_privacy_policy_accepted_creates_the_account()
    {
        _api.EnsureDatabase();

        var response = await _api.Anonymous().PostAsJsonAsync("/api/auth/register", SignUp(true));

        Assert.True(response.IsSuccessStatusCode, await response.Content.ReadAsStringAsync());
        Assert.True(await AccountExistsAsync());
    }

    public void Dispose() => _api.Dispose();
}
