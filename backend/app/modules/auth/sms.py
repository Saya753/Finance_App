import logging
from abc import ABC, abstractmethod

from app.core.config import get_settings


logger = logging.getLogger(__name__)


class SMSProvider(ABC):
    """
    Base interface for all SMS providers.
    """

    @abstractmethod
    def send_otp(self, phone: str, code: str) -> None:
        raise NotImplementedError


class DevSMSProvider(SMSProvider):
    """
    Development SMS provider.

    Does not send real SMS.
    Only logs/prints OTP code for local development.
    """

    def send_otp(self, phone: str, code: str) -> None:
        message = f"[DEV SMS] OTP for {phone}: {code}"

        logger.info(message)

        print(message)


class NullSMSProvider(SMSProvider):
    """
    Safe no-op SMS provider.

    Useful for tests or environments where SMS sending must be disabled.
    """

    def send_otp(self, phone: str, code: str) -> None:
        logger.info("[NULL SMS] OTP sending skipped for %s", phone)


class ConsoleSMSProvider(SMSProvider):
    """
    Console provider.

    Similar to DevSMSProvider but semantically separated
    in case you want different behavior later.
    """

    def send_otp(self, phone: str, code: str) -> None:
        logger.info("[CONSOLE SMS] OTP for %s: %s", phone, code)

        print(f"[CONSOLE SMS] OTP for {phone}: {code}")


def get_sms_provider() -> SMSProvider:
    """
    Selects SMS provider based on settings.

    Supported providers:
        - dev
        - console
        - null

    If no provider is configured, development provider is used.
    """

    settings = get_settings()

    provider = getattr(settings, "sms_provider", None)

    if not provider:
        provider = "dev"

    provider = str(provider).strip().lower()

    if provider in {"dev", "development", "local"}:
        return DevSMSProvider()

    if provider in {"console", "print"}:
        return ConsoleSMSProvider()

    if provider in {"null", "none", "disabled", "test"}:
        return NullSMSProvider()

    logger.warning(
        "Unknown SMS provider '%s'. Falling back to DevSMSProvider.",
        provider,
    )

    return DevSMSProvider()


def should_return_dev_otp() -> bool:
    """
    Determines whether OTP code should be returned in API response.

    This must only be true in safe non-production environments.
    """

    settings = get_settings()

    environment = getattr(settings, "environment", "development")

    environment = str(environment).strip().lower()

    return environment in {
        "development",
        "dev",
        "local",
        "test",
        "testing",
    }
