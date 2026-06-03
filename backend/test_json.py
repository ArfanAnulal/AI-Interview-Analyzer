import asyncio
from prisma import Prisma, Json
from database import db

async def main():
    await db.connect()
    # Get any admin
    admin = await db.admin.find_first()
    if not admin:
        print("No admin found")
        return
        
    print("Testing create...")
    q = await db.question.create({
        "text": "test question",
        "keywords": Json(["test", "hello"]),
        "time_limit": 60,
        "admin_id": admin.admin_id
    })
    
    print(f"Created: {q.keywords} (type: {type(q.keywords)})")
    
    # Read
    q_read = await db.question.find_unique(where={"question_id": q.question_id})
    print(f"Read: {q_read.keywords} (type: {type(q_read.keywords)})")
    
    # Clean up
    await db.question.delete(where={"question_id": q.question_id})
    
    await db.disconnect()

if __name__ == '__main__':
    asyncio.run(main())
