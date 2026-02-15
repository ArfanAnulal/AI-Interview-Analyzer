import asyncio
from prisma import Prisma

async def main():
    db = Prisma()
    await db.connect()

    print("Seeding database...")

    # Upsert Roles
    # ID 1: Admin
    await db.role.upsert(
        where={
            'id': 1
        },
        data={
            'create': {
                'id': 1,
                'name': 'Admin',
            },
            'update': {
                'name': 'Admin',
            }
        }
    )

    # ID 2: User
    await db.role.upsert(
        where={
            'id': 2
        },
        data={
            'create': {
                'id': 2,
                'name': 'User',
            },
            'update': {
                'name': 'User',
            }
        }
    )

    print("Seeding complete.")
    await db.disconnect()

if __name__ == '__main__':
    asyncio.run(main())
