import os
import sys

# Add the backend directory to sys.path so we can import local modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, engine
import models

def clear_db():
    print("Clearing all tables...")
    db = SessionLocal()
    try:
        # Delete in order to avoid foreign key constraint errors
        # (Though SQLite might not enforce them by default, better safe)
        db.query(models.TicketMessage).delete()
        db.query(models.Ticket).delete()
        db.query(models.Attendance).delete()
        db.query(models.ScheduleItem).delete()
        db.query(models.UserGroupAssignment).delete()
        db.query(models.Student).delete()
        db.query(models.User).delete()
        db.query(models.Subject).delete()
        db.query(models.Group).delete()
        db.commit()
        print("Database cleared successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error clearing db: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    clear_db()
