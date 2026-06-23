from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware  
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi

from app.core.database import engine, Base

# import models so SQLAlchemy knows them
from app.modules.users.models import User
from app.modules.category.models import Category
from app.modules.transactions.models import Transaction
from app.modules.budget.models import Budget
from app.modules.tag.models import Tag
from app.modules.auth.models import RefreshToken

from app.modules.auth.controllers import auth_router
from app.modules.admin.controllers import admin_router
from app.modules.users.controllers import user_router
from app.modules.category.controllers import category_router
from app.modules.tag.controllers import tag_router
from app.modules.transactions.controllers import transactions_router
from app.modules.transaction_tag.controllers import t_tag_router
from app.modules.budget.controllers import budget_router
from app.modules.dashboard.controllers import dashboard_router

# -------------------------
# ساخت اپ اصلی
# -------------------------
app = FastAPI(
    title="Finance & Budgeting App",
    version="1.0.0",
    description="Personal finance management API with budgets and roles.",
)

# ✅ ✅ ✅ اضافه کن این بخش را
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ساخت جدول‌های دیتابیس
Base.metadata.create_all(bind=engine)

# اضافه کردن router ها
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(user_router)
app.include_router(category_router)
app.include_router(tag_router)
app.include_router(transactions_router)
app.include_router(t_tag_router)
app.include_router(budget_router)
app.include_router(dashboard_router)

# -------------------------
# روت‌های ساده برای تست
# -------------------------
@app.get("/")
def root():
    return {"message": "Finance API is running"}

@app.get("/health")
def health():
    return {"status": "ok"}
