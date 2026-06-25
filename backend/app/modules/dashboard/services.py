from decimal import Decimal
from datetime import datetime, date

from app.modules.dashboard.repositories import DashboardRepository
from app.modules.budget.repositories import BudgetRepository # فرض بر وجود این ریپوزیتوری
from app.modules.dashboard.schemas import (
    DashboardSummary,
    MonthlyTrendItem,
    BudgetComparisonItem,
    CategoryBudgetStatus,
    BudgetAlert,
    LastTransaction,
    DashboardResponse
)

class DashboardService:
    def __init__(
        self,
        dashboard_repo: DashboardRepository,
        budget_repo: BudgetRepository, # فرض بر وجود این ریپوزیتوری
    ):
        self.dashboard_repo = dashboard_repo
        self.budget_repo = budget_repo

    def get_dashboard_data(self, user_id: int) -> DashboardResponse:
        now = datetime.now()
        current_month = now.month
        current_year = now.year

        # ۱. محاسبه SummaryCards
        monthly_summary_data = self.dashboard_repo.get_monthly_summary(user_id, current_month, current_year)
        total_budget = Decimal(0)
        total_spent_in_month = monthly_summary_data.expense if monthly_summary_data else Decimal(0)

        # ۲. دریافت بودجه‌بندی‌های ماه جاری و محاسبه مجموع بودجه کل
        current_budget_allocations = self.dashboard_repo.get_current_month_budget_allocations(user_id, current_month, current_year)
        
        # اگر برای ماه جاری بودجه‌ای ثبت نشده بود، مجموع بودجه کل صفر است.
        if current_budget_allocations:
            total_budget = sum(allocation.amount for allocation, _ in current_budget_allocations)
        
        summary = DashboardSummary(
            total_budget=total_budget,
            total_spent=total_spent_in_month,
            remaining_balance=total_budget - total_spent_in_month
        )

        # ۳. محاسبه CategoryBudgetStatus (برای نمودار دایره‌ای) و BudgetAlerts
        alerts: list[BudgetAlert] = []
        category_status: list[CategoryBudgetStatus] = []
        
        # دریافت مخارج تفکیکی برای ماه جاری
        category_spending_month = self.dashboard_repo.get_category_spending_in_month(user_id, current_month, current_year)
        
        # ایجاد دیکشنری برای دسترسی سریع به مخارج هر دسته
        category_spending_map = {item.category_id: item.total for item in category_spending_month}

        if not current_budget_allocations:
            # اگر بودجه‌ای تعریف نشده، وضعیت دسته‌بندی‌ها خالی است
            pass 
        else:
            for allocation, monthly_budget_id in current_budget_allocations:
                spent_amount = category_spending_map.get(allocation.category_id, Decimal(0))
                budgeted_amount = allocation.amount
                
                usage_percent = Decimal(0)
                if budgeted_amount > 0:
                    usage_percent = (spent_amount / budgeted_amount) * Decimal(100)
                
                is_exceeded = spent_amount > budgeted_amount
                
                if is_exceeded:
                    alerts.append(
                        BudgetAlert(
                            budget_id=monthly_budget_id,
                            category_id=allocation.category_id,
                            category_name=allocation.category.name if allocation.category else "بدون دسته", # فرض بر وجود relation category
                            limit_amount=budgeted_amount,
                            spent_amount=spent_amount,
                            usage_percent=usage_percent,
                            message=f"هشدار: در دسته '{allocation.category.name if allocation.category else 'بدون دسته'}' از بودجه فراتر رفتید."
                        )
                    )

                category_status.append(
                    CategoryBudgetStatus(
                        category_name=allocation.category.name if allocation.category else "بدون دسته",
                        category_id=allocation.category_id,
                        budgeted_amount=budgeted_amount,
                        spent_amount=spent_amount,
                        usage_percent=usage_percent,
                        is_exceeded=is_exceeded
                    )
                )

        # ۴. محاسبه Monthly Trends (نمودار خطی 6 ماهه)
        monthly_trend_rows = self.dashboard_repo.get_monthly_trend(user_id, months_back=6)
        monthly_trends = [
            MonthlyTrendItem(month=row.month, income=row.income, expense=row.expense)
            for row in monthly_trend_rows
        ]

        # ۵. محاسبه Budget Comparison (نمودار مقایسه بودجه 6 ماهه)
        # این بخش پیچیده‌تر است و نیاز به جمع‌آوری بودجه و هزینه هر ماه دارد
        budget_comparison_data = []
        all_months = sorted(list(set([t.month for t in monthly_trend_rows]))) # ماه‌هایی که تراکنش داشتیم
        
        # برای ماه های گذشته باید بودجه آنها را هم گرفت (در اینجا فقط با داده های ماه جاری و تراکنش ها فرض شده)
        # برای پیاده سازی کامل نیاز به کوئری گرفتن بودجه ماه های گذشته از دیتابیس است
        for month_str in all_months:
            # فرض می‌کنیم budget_repo می‌تواند بودجه یک ماه خاص را بدهد
            # budget_for_month = self.budget_repo.get_monthly_budget(user_id, month_str.split('-')[1], month_str.split('-')[0]) # مثال
            # budget_amount = sum(alloc.amount for alloc in budget_for_month.allocations) if budget_for_month else Decimal(0)

            # در این مثال، از کل بودجه ماه جاری به عنوان نماینده استفاده می‌کنیم که دقیق نیست
            budget_amount = total_budget if month_str == f"{current_year}-{current_month:02d}" else Decimal(0) 
            
            expenses_for_month = next((item for item in monthly_trends if item.month == month_str), None)
            spent_amount = expenses_for_month.expense if expenses_for_month else Decimal(0)
            
            budget_comparison_data.append(
                BudgetComparisonItem(
                    month=month_str,
                    budget=budget_amount,
                    spent=spent_amount,
                    remaining=budget_amount - spent_amount
                )
            )

        # ۶. دریافت آخرین تراکنش‌ها
        last_transactions_raw = self.dashboard_repo.get_last_transactions(user_id, limit=10)
        
        # این بخش نیازمند نگاشت به مدل LastTransaction با جزئیات بیشتر است
        # فرض می‌کنیم Transaction مدل رابطه category دارد و نام دسته را می‌توان گرفت
        recent_transactions = []
        for tx in last_transactions_raw:
            category_name = tx.category.name if tx.category else None # فرض بر relation category
            recent_transactions.append(
                LastTransaction(
                    id=tx.id,
                    title=tx.title, # فرض بر وجود فیلد title در مدل Transaction
                    amount=tx.amount,
                    category_id=tx.category_id,
                    category_name=category_name,
                    date=tx.date,
                    type=tx.type.value # اگر enum است .value را بگیرید
                )
            )

        # ۷. جمع‌آوری همه در یک پاسخ نهایی
        return DashboardResponse(
            summary=summary,
            monthly_trends=monthly_trends,
            budget_comparison=budget_comparison_data,
            category_status=category_status,
            recent_transactions=recent_transactions,
            alerts=alerts
        )
