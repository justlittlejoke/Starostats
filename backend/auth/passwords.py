"""Password hashing utilities using bcrypt directly.

passlib 1.7.4 is not compatible with bcrypt >= 4.x on Python 3.13,
so we call the bcrypt library directly instead.
"""
import bcrypt


def hash_password(plain: str) -> str:
    """Return a bcrypt hash of the given plaintext password."""
    return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    """Return True if `plain` matches the stored bcrypt `hashed` string."""
    return bcrypt.checkpw(plain.encode(), hashed.encode())
