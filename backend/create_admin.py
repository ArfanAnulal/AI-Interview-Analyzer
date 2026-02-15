import asyncio
from prisma import Prisma
from src.auth.utils import get_password_hash

async def main():
    db = Prisma()
    await db.connect()

    email = "admin@stellar.com"
    password = "admin123"
    
    print(f"Creating Admin user: {email}")

    # Check if exists
    existing = await db.user.find_unique(where={'email': email})
    if existing:
        print("User already exists. Updating password...")
        await db.user.update(
            where={'email': email},
            data={
                'password': get_password_hash(password),
                'roleId': 1 # Admin
            }
        )
    else:
        await db.user.create(
            data={
                'email': email,
                'password': get_password_hash(password),
                'name': "System Admin",
                'roleId': 1 # Admin
            }
        )
    
    print(f"Admin created successfully!")
    print(f"Email: {email}")
    print(f"Password: {password}")

    await db.disconnect()

if __name__ == '__main__':
    asyncio.run(main())
