from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base

class HistoryItem(Base):
    __tablename__ = "history_items"

    id = Column(String, primary_key=True, index=True)
    image_filename = Column(String, nullable=True)
    tags = Column(String, nullable=True) # Comma separated
    description = Column(Text, nullable=True)
    
    # Generated content for different depths
    summary_text = Column(Text, nullable=True)
    details_text = Column(Text, nullable=True)
    intensive_text = Column(Text, nullable=True)
    
    # Last generated audio
    audio_url = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
