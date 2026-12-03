using System.Net.Http.Headers;
using System.Text.Json;

sealed class GroqChat(HttpClient http, IConfiguration configuration, ILogger<GroqChat> logger)
{
    private readonly string? apiKey = configuration["GROQ_API_KEY"]?.Trim();

    public string Model { get; } = configuration["GROQ_MODEL"]?.Trim() is { Length: > 0 } model
        ? model
        : "openai/gpt-oss-20b";

    public bool IsConfigured => !string.IsNullOrWhiteSpace(apiKey);

    public async Task<string?> TryReplyAsync(IReadOnlyList<AiChatMessage> messages, CancellationToken cancellationToken)
    {
        if (!IsConfigured) return null;

        var payload = new Dictionary<string, object>
        {
            ["model"] = Model,
            ["messages"] = messages,
            ["max_completion_tokens"] = 1200
        };
        if (Model is "openai/gpt-oss-20b" or "openai/gpt-oss-120b")
            payload["reasoning_effort"] = "low";

        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.groq.com/openai/v1/chat/completions")
            {
                Content = JsonContent.Create(payload)
            };
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            using var response = await http.SendAsync(request, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("Groq chat returned HTTP {StatusCode}.", (int)response.StatusCode);
                return null;
            }

            await using var body = await response.Content.ReadAsStreamAsync(cancellationToken);
            using var json = await JsonDocument.ParseAsync(body, cancellationToken: cancellationToken);
            if (json.RootElement.TryGetProperty("choices", out var choices) &&
                choices.ValueKind == JsonValueKind.Array && choices.GetArrayLength() > 0 &&
                choices[0].TryGetProperty("message", out var message) &&
                message.TryGetProperty("content", out var content) &&
                content.ValueKind == JsonValueKind.String &&
                content.GetString() is { } text && !string.IsNullOrWhiteSpace(text))
                return text.Trim();

            logger.LogWarning("Groq chat returned no message content.");
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning("Groq chat timed out.");
        }
        catch (Exception error) when (error is HttpRequestException or JsonException or FormatException)
        {
            logger.LogWarning("Groq chat failed ({ErrorType}).", error.GetType().Name);
        }

        return null;
    }
}

sealed record AiChatMessage(string? Role, string? Content);
