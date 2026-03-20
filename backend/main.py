from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

DB_URL = "postgresql://postgres.jqjrugknbwjxzajclxsf:qpLdZTSiU2?yzPi@aws-1-ap-south-1.pooler.supabase.com:6543/postgres"

engine = create_engine(DB_URL)

@app.get("/")
def home():
    return {"mesaj", "backend aktif!"}

@app.get("/data")
def get_db_data():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT id, title, created_at FROM prompts ORDER BY created_at DESC"))
            tasks = [{"id": row[0], "title": row[1], "created_at": row[2]} for row in result]

            return {"status": "success", "data": tasks}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    
class PromptCreate(BaseModel):
    title: str

@app.post("/data")
def create_prompt(task: PromptCreate):
    try:
        with engine.connect() as connection:
            query = text("INSERT INTO prompts (title) VALUES (:title)")
            connection.execute(query, {"title": task.title})
            connection.commit()

            return {"status": "success", "message": "Sorgu kayıt edildi"}
    except Exception as e:
        return {"status": "error", "message": str(e)}