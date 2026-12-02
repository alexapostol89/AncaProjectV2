using System.Net;
using System.Text.Json;
using api.DTOs.Chat;
using api.Services;
using api.Tests.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace api.Tests.Services;

/// <summary>The chatbot: what it sends to the AI provider, and how replies are cleaned up.</summary>
public sealed class ChatServiceTests
{
    private const string ResourceUrl = "https://drive.google.com/file/d/1fWHRb2YmG-2hOW527iuHSq81N6uNj4od/view?usp=drivesdk";
    private readonly FakeHttpHandler _provider = new();

    private ChatService CreateService(string apiKey = "test-key") => new(
        new HttpClient(_provider),
        new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Chat:ApiKey"] = apiKey,
            ["Chat:Endpoint"] = "https://provider.test/chat/completions",
            ["Chat:Model"] = "test-model",
        }).Build(),
        NullLogger<ChatService>.Instance);

    private void ProviderReplies(string text) =>
        _provider.On("provider.test", HttpStatusCode.OK, JsonSerializer.Serialize(new { choices = new[] { new { message = new { content = text } } } }));

    private static ChatRequest Ask(string message, string language = "en", params ChatTurn[] history) =>
        new() { Message = message, Language = language, History = [.. history] };

    // ---- Link filter --------------------------------------------------------------------

    [Fact]
    public void Links_to_site_pages_and_known_resources_are_kept()
    {
        var reply = $"See the [prices page](/preturi) or open the [meditation]({ResourceUrl}).";

        Assert.Equal(reply, ChatLinkFilter.Filter(reply, new HashSet<string> { ResourceUrl }));
    }

    [Fact]
    public void Made_up_links_become_plain_text()
    {
        var reply = "Try the [workbook](https://example.com/fake) or the [secret page](/admin/utilizatori).";

        Assert.Equal("Try the workbook or the secret page.", ChatLinkFilter.Filter(reply, new HashSet<string> { ResourceUrl }));
    }

    [Fact]
    public void Bare_urls_are_kept_only_when_known_and_trailing_punctuation_stays()
    {
        var reply = $"Here: {ResourceUrl}. And https://evil.test/x.";

        Assert.Equal($"Here: {ResourceUrl}. And .", ChatLinkFilter.Filter(reply, new HashSet<string> { ResourceUrl }));
    }

    [Fact]
    public void Every_resource_url_in_the_real_knowledge_files_is_allowed()
    {
        foreach (var language in new[] { "en", "ro", "da" })
        {
            var knowledge = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "WebsiteKnowledge", $"{language}.txt"));
            Assert.Contains(ResourceUrl, ChatLinkFilter.UrlsIn(knowledge));
        }
    }

    // ---- What goes to the provider -------------------------------------------------------

    [Theory]
    [InlineData("en", "English")]
    [InlineData("ro", "Romanian")]
    [InlineData("da", "Danish")]
    public async Task System_prompt_names_the_visitors_language_and_includes_the_website_content(string language, string name)
    {
        ProviderReplies("Hello!");

        await CreateService().GetReplyAsync(Ask("Hi", language), CancellationToken.None);

        using var body = JsonDocument.Parse(Assert.Single(_provider.Requests).Body);
        var system = body.RootElement.GetProperty("messages")[0].GetProperty("content").GetString()!;
        Assert.Contains($"always reply in {name}", system);
        Assert.Contains("[free resources]", system);
        Assert.Contains(ResourceUrl, system);
    }

    [Fact]
    public async Task Long_assistant_replies_stay_in_the_history_sent_to_the_provider()
    {
        ProviderReplies("Sure.");
        var longReply = new string('a', 2500);

        await CreateService().GetReplyAsync(Ask("And the second one?", "en", new ChatTurn { Role = "user", Content = "List resources" }, new ChatTurn { Role = "assistant", Content = longReply }), CancellationToken.None);

        using var body = JsonDocument.Parse(Assert.Single(_provider.Requests).Body);
        var messages = body.RootElement.GetProperty("messages");
        Assert.Equal(4, messages.GetArrayLength());
        Assert.Equal(longReply, messages[2].GetProperty("content").GetString());
    }

    [Fact]
    public async Task Reply_from_the_provider_is_filtered_before_it_is_returned()
    {
        ProviderReplies($"  Open the [meditation]({ResourceUrl}) or [this](https://made-up.test).  ");

        var reply = await CreateService().GetReplyAsync(Ask("Free resources?"), CancellationToken.None);

        Assert.Equal($"Open the [meditation]({ResourceUrl}) or this.", reply);
    }

    [Fact]
    public async Task Without_an_api_key_the_provider_is_never_called()
    {
        var reply = await CreateService(apiKey: "").GetReplyAsync(Ask("Hi"), CancellationToken.None);

        Assert.Null(reply);
        Assert.Empty(_provider.Requests);
    }
}
