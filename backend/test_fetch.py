import asyncio
from prisma import Prisma
from database import db

async def main():
    await db.connect()
    
    # Get the latest question
    questions = await db.question.find_many(take=5)
    print("Latest 5 questions:")
    for q in questions:
        print(f"ID: {q.question_id}")
        print(f"Text: {q.text}")
        print(f"Keywords: {repr(q.keywords)}")
        print(f"Type of Keywords: {type(q.keywords)}")
        print("-" * 20)
    
    await db.disconnect()

if __name__ == '__main__':
    asyncio.run(main())
