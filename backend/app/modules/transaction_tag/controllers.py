from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.modules.transaction_tag.schemas import (
    TransactionTagCreate,
    TransactionTagBulkCreate,
)
from app.modules.transaction_tag.repositories import TransactionTagRepository
from app.modules.transaction_tag.services import TransactionTagService


t_tag_router = APIRouter(
    prefix="/transaction-tags",
    tags=["Transaction Tags"],
)


def get_service(
    db: Session = Depends(get_db),
):

    repo = TransactionTagRepository(db)

    return TransactionTagService(repo)


@t_tag_router.post("")
def add_tag_to_transaction(
    payload: TransactionTagCreate,
    service: TransactionTagService = Depends(get_service),
):

    return service.add_tag(payload)


@t_tag_router.post("/bulk")
def add_tags_bulk(
    payload: TransactionTagBulkCreate,
    service: TransactionTagService = Depends(get_service),
):

    return service.add_tags_bulk(payload)


@t_tag_router.get("/{transaction_id}")
def get_transaction_tags(
    transaction_id: int,
    service: TransactionTagService = Depends(get_service),
):

    return service.get_transaction_tags(transaction_id)


@t_tag_router.delete("/transaction/{transaction_id}")
def clear_transaction_tags(
    transaction_id: int,
    service: TransactionTagService = Depends(get_service),
):

    return service.clear_transaction_tags(transaction_id)
