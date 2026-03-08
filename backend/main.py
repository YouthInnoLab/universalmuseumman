import uuid
import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends
from pydantic import BaseModel
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import HistoryItem

# Create database tables
Base.metadata.create_all(bind=engine)

# Import AI services
try:
    from services.ai_service import analyze_museum_image, generate_museum_explanation, generate_audio_from_text
    ai_available = True
except ImportError as e:
    print(f"Failed to import AI services: {e}")
    ai_available = False

app = FastAPI(title="Universal Museum Assistant API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directory for audio files
os.makedirs("static/audio", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")


class AnalysisResult(BaseModel):
    id: str
    tags: list[str]
    description: str

@app.get("/")
def read_root():
    return {"message": "Welcome to the Universal Museum Assistant API"}

@app.post("/analyze", response_model=AnalysisResult)
async def analyze_image(image: UploadFile = File(...), db: Session = Depends(get_db)):
    try:
        contents = await image.read()
        
        if ai_available:
            # Analyze using Vertex AI Gemini
            analysis = analyze_museum_image(contents)
            description = analysis["description"]
            tags = analysis["tags"]
        else:
            description = f"Mock analysis of {image.filename}."
            tags = ["mock", "artifact"]

        # Store context in DB
        item_id = str(uuid.uuid4())
        
        db_item = HistoryItem(
            id=item_id,
            image_filename=image.filename,
            tags=",".join(tags),
            description=description
        )
        db.add(db_item)
        db.commit()
        db.refresh(db_item)
        
        return {
            "id": item_id,
            "tags": tags,
            "description": description
        }
    except Exception as e:
        print(f"Error analyzing image: {e}")
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")

class GenerateRequest(BaseModel):
    item_id: str
    depth: str # 'Summary', 'Details', 'Intensive'

class GenerateResponse(BaseModel):
    text: str
    audio_url: str

@app.post("/generate", response_model=GenerateResponse)
async def generate_explanation(request: GenerateRequest, db: Session = Depends(get_db)):
    db_item = db.query(HistoryItem).filter(HistoryItem.id == request.item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    context = db_item.description
    
    try:
        if ai_available:
            # Generate Text using Gemini
            explanation_text = generate_museum_explanation(context, request.depth)
            
            # Generate Audio using Cloud TTS
            audio_bytes = generate_audio_from_text(explanation_text)
        else:
            explanation_text = f"Mock {request.depth} explanation based on: {context}"
            audio_bytes = b"mock audio content"

        # Save audio to local disk for now (mocking GCS)
        audio_filename = f"{request.item_id}_{request.depth.lower()}.mp3"
        audio_path = os.path.join("static", "audio", audio_filename)
        
        with open(audio_path, "wb") as f:
            f.write(audio_bytes)
            
        # Return URL relative to server root
        audio_url = f"/static/audio/{audio_filename}"
        
        # Update DB history
        if request.depth == "Summary":
            db_item.summary_text = explanation_text
        elif request.depth == "Details":
            db_item.details_text = explanation_text
        elif request.depth == "Intensive":
            db_item.intensive_text = explanation_text
            
        db_item.audio_url = audio_url
        db.commit()
        
        return {
            "text": explanation_text,
            "audio_url": audio_url
        }
    except Exception as e:
         print(f"Error generating explanation/audio: {e}")
         raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@app.get("/history")
def get_history(db: Session = Depends(get_db)):
    items = db.query(HistoryItem).order_by(HistoryItem.created_at.desc()).all()
    
    history_list = []
    for item in items:
        history_list.append({
            "item_id": item.id,
            "filename": item.image_filename,
            "description": item.description,
            "tags": item.tags.split(",") if item.tags else [],
            "summary": item.summary_text,
            "details": item.details_text,
            "intensive": item.intensive_text,
            "audio_url": item.audio_url,
            "created_at": item.created_at
        })
        
    return history_list

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
