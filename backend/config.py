from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    etsy_api_key: str = ""
    etsy_shared_secret: str = ""
    etsy_redirect_uri: str = "http://localhost:3000/auth/callback"
    database_url: str = "sqlite:///./etsylens.db"
    frontend_url: str = "http://localhost:3000"
    app_secret_key: str = "change-this-to-a-random-string"

    class Config:
        env_file = ".env"


settings = Settings()
