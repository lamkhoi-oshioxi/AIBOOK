Implementation notes:
- The AI controller posts to OpenRouter chat completion endpoint. Update model or params as required by OpenRouter account.
- The token is expected in Authorization header as `Bearer <token>` from frontend.
- For production, validate inputs more strictly and add rate-limiting for AI endpoints.
