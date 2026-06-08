from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
import json
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth.dependencies import get_current_user, require_role

router = APIRouter(prefix="/support", tags=["Support"])

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

def populate_ticket_details(ticket: models.Ticket, db: Session) -> dict:
    t_dict = {
        "id": ticket.id,
        "user_id": ticket.user_id,
        "is_closed": ticket.is_closed,
        "created_at": ticket.created_at,
        "messages": ticket.messages
    }
    user = ticket.user
    if user:
        t_dict["user_name"] = user.username
        # Try to find full_name and group
        if user.student_profile:
            t_dict["user_name"] = user.student_profile.full_name
            t_dict["user_group"] = user.student_profile.group.name if user.student_profile.group else None
        elif user.group_assignments:
            # If starosta
            groups = [ga.group.name for ga in user.group_assignments if ga.group]
            if groups:
                t_dict["user_group"] = ", ".join(groups)
    return t_dict


@router.get("/tickets", response_model=List[schemas.TicketOut])
def get_all_tickets(
    current_user: models.User = Depends(require_role("support", "superadmin")),
    db: Session = Depends(get_db)
):
    tickets = db.query(models.Ticket).all()
    result = []
    for t in tickets:
        result.append(populate_ticket_details(t, db))
    return result


@router.get("/my-ticket", response_model=schemas.TicketOut)
def get_my_ticket(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ticket = db.query(models.Ticket).filter(models.Ticket.user_id == current_user.id).first()
    if not ticket:
        ticket = models.Ticket(user_id=current_user.id)
        db.add(ticket)
        db.commit()
        db.refresh(ticket)
    
    return populate_ticket_details(ticket, db)


@router.post("/tickets/{ticket_id}/messages", response_model=schemas.TicketMessageOut)
async def add_message(
    ticket_id: int,
    message: schemas.TicketMessageCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ticket = db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    is_support = 1 if current_user.role.value in ["support", "superadmin"] else 0
    
    # Security check: if not support/admin, they can only reply to their own ticket
    if not is_support and ticket.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your ticket")

    new_msg = models.TicketMessage(
        ticket_id=ticket.id,
        text=message.text,
        is_support=is_support
    )
    db.add(new_msg)
    
    # If a message is added, make sure ticket is open
    if ticket.is_closed:
        ticket.is_closed = 0
        
    db.commit()
    db.refresh(new_msg)
    
    # Broadcast new message
    msg_dict = {
        "id": new_msg.id,
        "ticket_id": new_msg.ticket_id,
        "text": new_msg.text,
        "is_support": new_msg.is_support,
        "created_at": new_msg.created_at.isoformat() if new_msg.created_at else None
    }
    await manager.broadcast(json.dumps({"type": "new_message", "message": msg_dict}))
    
    return new_msg

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # We don't process incoming WS messages, we just broadcast POST messages
    except WebSocketDisconnect:
        manager.disconnect(websocket)
