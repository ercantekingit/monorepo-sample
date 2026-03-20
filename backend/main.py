import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

DB_URL = os.getenv("DB_URL")

if not DB_URL:
    raise ValueError("Hata: environment içeriği okunamadı")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://monorepo-sample.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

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