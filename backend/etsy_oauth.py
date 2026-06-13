"""
Etsy OAuth 2.0 with PKCE (Proof Key for Code Exchange).

Flow:
1. Generate code_verifier + code_challenge
2. Redirect user to Etsy's /oauth/connect with code_challenge
3. User grants access → Etsy redirects back with auth code
4. Exchange auth code + code_verifier for access_token + refresh_token
5. Use access_token for API calls, refresh when expired
"""

import hashlib
import base64
import secrets
import httpx
from config import settings
from urllib.parse import urlencode


# --- PKCE helpers ---

def generate_code_verifier() -> str:
    """Generate a random code verifier (43-128 chars, URL-safe)."""
    return secrets.token_urlsafe(32)


def generate_code_challenge(verifier: str) -> str:
    """SHA256 hash the verifier, then base64url-encode it (no padding)."""
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


# --- OAuth URLs ---

def build_auth_url(state: str, code_challenge: str) -> str:
    """Build the Etsy OAuth authorization URL."""
    scopes = "transactions_r shops_r listings_r"
    params = {
        "response_type": "code",
        "client_id": settings.etsy_api_key,
        "redirect_uri": settings.etsy_redirect_uri,
        "scope": scopes,
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    }
    query = urlencode(params)
    return f"https://www.etsy.com/oauth/connect?{query}"


# --- Token exchange ---

async def exchange_code_for_token(auth_code: str, code_verifier: str) -> dict:
    """Exchange the authorization code for access + refresh tokens."""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.etsy.com/v3/public/oauth/token",
            data={
                "grant_type": "authorization_code",
                "client_id": settings.etsy_api_key,
                "redirect_uri": settings.etsy_redirect_uri,
                "code": auth_code,
                "code_verifier": code_verifier,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        response.raise_for_status()
        return response.json()


async def refresh_access_token(refresh_token: str) -> dict:
    """Use a refresh token to get a new access token."""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.etsy.com/v3/public/oauth/token",
            data={
                "grant_type": "refresh_token",
                "client_id": settings.etsy_api_key,
                "refresh_token": refresh_token,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        response.raise_for_status()
        return response.json()
