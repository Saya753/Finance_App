from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user_id

from app.modules.transactions.schemas import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
    TransactionListResponse,
    TransactionDeleteResponse,
    TransactionSummary,
)
from app.modules.transactions.repositories import TransactionRepository
from app.modules.transactions.services import TransactionService


transactions_router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"],
)


def get_service(
    db: Session = Depends(get_db),
):

    repo = TransactionRepository(db)

    return TransactionService(repo)


@transactions_router.post(
    "",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(
    payload: TransactionCreate,
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.create_transaction(user_id, payload)


@transactions_router.get(
    "",
    response_model=TransactionListResponse,
)
def get_transactions(
    skip: int = 0,
    limit: int = 20,
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.get_transactions(user_id, skip, limit)


@transactions_router.get(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def get_transaction(
    transaction_id: int,
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.get_transaction(user_id, transaction_id)


@transactions_router.patch(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def update_transaction(
    transaction_id: int,
    payload: TransactionUpdate,
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.update_transaction(
        user_id,
        transaction_id,
        payload,
    )


@transactions_router.delete(
    "/{transaction_id}",
    response_model=TransactionDeleteResponse,
)
def delete_transaction(
    transaction_id: int,
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.delete_transaction(user_id, transaction_id)


@transactions_router.get(
    "/summary/me",
    response_model=TransactionSummary,
)
def get_summary(
    user_id: int = Depends(get_current_user_id),
    service: TransactionService = Depends(get_service),
):

    return service.get_summary(user_id)
