import enum

class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"

class UserStatus(str, enum.Enum):
    ACTIVE = "active"
    BLOCKED = "blocked"
    DELETED = "deleted"

class OTPPurpose(str, enum.Enum):
    LOGIN = "login"

class MediaType(str, enum.Enum):
    IMAGE = "image"
    
class ContactType(str, enum.Enum):
    PHONE = "phone"
    WEBSITE = "website"
    TELEGRAM = "telegram"
    INSTAGRAM = "instagram"
    MENU_URL = "menu_url"
    OTHER = "other"
