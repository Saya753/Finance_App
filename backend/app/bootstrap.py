# from datetime import datetime

# from sqlalchemy.orm import Session

# from app.core.enums import CafeStatus, ContactType, UserRole, ReviewStatus
# from app.core.security import hash_password
# from app.modules.cafes.models import Amenity, Cafe, CafeAmenity, CafeContact, City
# from app.modules.reviews.models import Review
# from app.modules.users.models import User


# DEMO_CAFES = [
#     {
#         "slug": "moka",
#         "name": "کافه رستوران موکا",
#         "address": "تهران، خیابان کریم‌خان زند، کوچه‌ی آرزو، پلاک ۱۲",
#         "image_key": "moka",
#         "logo_key": "moka",
#         "phone": "09123456789",
#         "website": "moka.ir",
#         "instagram": "moka_cafe",
#         "latitude": 35.7219,
#         "longitude": 51.3347,
#         "features": ["اینترنت پرسرعت", "فضای باز", "محیط آرام", "مناسب کار", "مناسب قرار دوستانه"],
#         "event_reservation_enabled": True,
#         "reviews": [(5, "فضای کافه خیلی آروم و دلنشینه، برای کار کردن عالیه."), (4, "برای قرارهای دوستانه و جمع‌های کوچک خیلی مناسبه."), (5, "منوی دسرهاش واقعاً جذابه، مخصوصاً چیزکیکش.")],
#     },
#     {
#         "slug": "baran",
#         "name": "کافه‌ی باران دنج بهارستان",
#         "address": "تهران، بهارستان، خیابان کریم‌خان، کوچه‌ی آرزو، پلاک ۱۲",
#         "image_key": "baran",
#         "logo_key": "baran",
#         "phone": "09120001122",
#         "website": "baran.cafe",
#         "instagram": "baran_cafe",
#         "latitude": 35.6892,
#         "longitude": 51.3890,
#         "features": ["فضای داخلی دنج", "محیط آرام", "اینترنت پرسرعت", "مناسب مطالعه"],
#         "event_reservation_enabled": True,
#         "reviews": [(4, "باران برای مطالعه و خلوت کردن عالیه."), (5, "رفتار پرسنل خیلی خوب بود.")],
#     },
#     {
#         "slug": "doostan",
#         "name": "کافه رستوران دوستان",
#         "address": "تهران، خیابان کریم‌خان، کوچه‌ی آرزو، پلاک ۱۲",
#         "image_key": "doostan",
#         "logo_key": "doostan",
#         "phone": "09120003344",
#         "website": "doostan.cafe",
#         "instagram": "doostan_cafe",
#         "latitude": 35.7051,
#         "longitude": 51.4043,
#         "features": ["مناسب قرار دوستانه", "پارکینگ", "فضای باز", "منوی قهوه تخصصی"],
#         "event_reservation_enabled": False,
#         "reviews": [(4, "برای جمع دوستانه خیلی مناسبه."), (4, "کیک‌هاش تازه و خوب بود.")],
#     },
#     {
#         "slug": "sepidar",
#         "name": "کافه‌ی سپیدار",
#         "address": "تهران، خیابان کریم‌خان، کوچه‌ی آرزو، پلاک ۱۲",
#         "image_key": "sepidar",
#         "logo_key": "sepidar",
#         "phone": "09120005566",
#         "website": "sepidar.cafe",
#         "instagram": "sepidar_cafe",
#         "latitude": 35.7153,
#         "longitude": 51.4091,
#         "features": ["محیط سنتی", "مناسب عکاسی", "مناسب قرار دوستانه", "دسرهای متنوع"],
#         "event_reservation_enabled": False,
#         "reviews": [(5, "فضای سنتی و زیبایی داشت."), (4, "پنجره‌ها و دکور خیلی جذاب بود.")],
#     },
# ]


# def seed_demo_data(db: Session) -> None:
#     if db.query(Cafe).first():
#         return

#     city = City(name="تهران", province="تهران", slug="tehran")
#     db.add(city)
#     owner = User(phone="09122222222", password_hash=hash_password("Cafe@1234"), role=UserRole.CAFE_OWNER, first_name="سپنتا", last_name="سهرابی", national_code="0012345678")
#     reviewer = User(phone="09121111111", password_hash=hash_password("Cafe@1234"), role=UserRole.CUSTOMER, first_name="سارا", last_name="عبدلی", address="تهران")
#     db.add_all([owner, reviewer])
#     db.flush()

#     for item in DEMO_CAFES:
#         cafe = Cafe(
#             owner_id=owner.id,
#             city_id=city.id,
#             name=item["name"],
#             slug=item["slug"],
#             description="کافه‌ای دنج برای قرارهای دوستانه، کار، مطالعه و ساختن یک خاطره‌ی خوش.",
#             address_text=item["address"],
#             latitude=item["latitude"],
#             longitude=item["longitude"],
#             status=CafeStatus.ACTIVE,
#             image_key=item["image_key"],
#             logo_key=item["logo_key"],
#             event_reservation_enabled=item.get("event_reservation_enabled", False),
#         )
#         db.add(cafe)
#         db.flush()
#         for feature in item["features"]:
#             amenity = db.query(Amenity).filter(Amenity.name == feature).first()
#             if not amenity:
#                 amenity = Amenity(name=feature)
#                 db.add(amenity)
#                 db.flush()
#             db.add(CafeAmenity(cafe_id=cafe.id, amenity_id=amenity.id))
#         for contact_type, value in [(ContactType.PHONE, item["phone"]), (ContactType.WEBSITE, item["website"]), (ContactType.INSTAGRAM, item["instagram"]), (ContactType.MENU_URL, f"https://{item['website']}/menu")]:
#             db.add(CafeContact(cafe_id=cafe.id, contact_type=contact_type, contact_value=value))
#         for rating, comment in item["reviews"]:
#             db.add(Review(user_id=reviewer.id, cafe_id=cafe.id, rating=rating, comment=comment, status=ReviewStatus.APPROVED))
#         ratings = [rating for rating, _ in item["reviews"]]
#         cafe.average_rating = round(sum(ratings) / len(ratings), 1)
#         cafe.reviews_count = len(ratings)

#     db.commit()
