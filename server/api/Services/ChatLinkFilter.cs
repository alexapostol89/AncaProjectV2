using System.Text.RegularExpressions;

namespace api.Services;

/// <summary>
/// Keeps only links the website really has in a chatbot reply: the site's own pages, and
/// external URLs that appear in the website knowledge (e.g. the free resources). Any other
/// link the model writes is turned back into plain text, so the bot can't hand out made-up URLs.
/// </summary>
public static partial class ChatLinkFilter
{
    /// <summary>Public pages of the website (see client/src/App.tsx).</summary>
    public static readonly IReadOnlySet<string> SitePages = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
    {
        "/", "/despre", "/despre#studii", "/servicii", "/preturi", "/contact", "/jurnal",
        "/recenzii", "/resurse-gratuite", "/booking", "/autentificare", "/inregistrare", "/confidentialitate",
    };

    private const string TrailingPunctuation = ".,;:!?";

    /// <summary>Every http(s) URL mentioned in <paramref name="knowledge"/>.</summary>
    public static HashSet<string> UrlsIn(string knowledge) =>
        BareUrl().Matches(knowledge).Select(m => m.Value.TrimEnd(TrailingPunctuation.ToCharArray())).ToHashSet(StringComparer.Ordinal);

    public static string Filter(string reply, IReadOnlySet<string> allowedUrls) =>
        LinkOrUrl().Replace(reply, match =>
        {
            if (match.Groups["text"].Success)
            {
                var text = match.Groups["text"].Value;
                var url = match.Groups["url"].Value;
                return IsAllowed(url, allowedUrls) ? match.Value : text;
            }

            var bare = match.Value;
            var trimmed = bare.TrimEnd(TrailingPunctuation.ToCharArray());
            return allowedUrls.Contains(trimmed) ? bare : bare[trimmed.Length..];
        });

    private static bool IsAllowed(string url, IReadOnlySet<string> allowedUrls) =>
        url.StartsWith('/') ? SitePages.Contains(url) : allowedUrls.Contains(url);

    /// <summary>A markdown link [text](url), or a bare http(s) URL.</summary>
    [GeneratedRegex(@"\[(?<text>[^\]\n]+)\]\((?<url>[^)\s]+)\)|https?://[^\s)\]<>""]+")]
    private static partial Regex LinkOrUrl();

    [GeneratedRegex(@"https?://[^\s)\]<>""]+")]
    private static partial Regex BareUrl();
}
