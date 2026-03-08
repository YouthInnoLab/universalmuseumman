import os
import vertexai
from vertexai.generative_models import GenerativeModel, Part, Image
from google.cloud import texttospeech

# Initialize Vertex AI. It will use application default credentials.
# Note: For this to work in production or locally, GOOGLE_APPLICATION_CREDENTIALS must be set
PROJECT_ID = os.environ.get("GOOGLE_CLOUD_PROJECT", "your-project-id")
LOCATION = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")

try:
    vertexai.init(project=PROJECT_ID, location=LOCATION)
except Exception as e:
    print(f"Warning: Could not initialize Vertex AI: {e}")

vision_model = GenerativeModel("gemini-1.5-pro-preview-0409")
text_model = GenerativeModel("gemini-1.5-flash-preview-0409")

try:
    tts_client = texttospeech.TextToSpeechClient()
except Exception as e:
    print(f"Warning: Could not initialize Google Cloud TTS client: {e}")
    tts_client = None


def analyze_museum_image(image_bytes: bytes) -> dict:
    """
    Analyzes an image and returns relevant tags and a basic description.
    """
    try:
        image_part = Part.from_data(data=image_bytes, mime_type="image/jpeg")
        
        prompt = """
        You are an expert museum curator assistant. 
        Analyze this image and identify what museum artifact, painting, or object is shown.
        Provide a short description (1-2 sentences) and a comma-separated list of 3-5 tags.
        Format your response as:
        Description: <description>
        Tags: <tag1, tag2, tag3>
        """
        
        response = vision_model.generate_content([image_part, prompt])
        text = response.text
        
        # Simple parse
        description = ""
        tags = []
        
        for line in text.split('\n'):
            if line.startswith("Description:"):
                description = line.replace("Description:", "").strip()
            elif line.startswith("Tags:"):
                tags_str = line.replace("Tags:", "").strip()
                tags = [t.strip() for t in tags_str.split(",")]
                
        return {
            "description": description or text,
            "tags": tags
        }
    except Exception as e:
        print(f"Vertex AI Vision Error: {e}")
        raise

def generate_museum_explanation(context: str, depth: str) -> str:
    """
    Generates an explanation based on the analyzed context and the requested depth.
    Depth options: 'Summary', 'Details', 'Intensive'
    """
    try:
        depth_instructions = {
            "Summary": "Provide a brief 2-3 sentence summary suitable for a quick glance.",
            "Details": "Provide a detailed 1-2 paragraph explanation covering history and significance.",
            "Intensive": "Provide an in-depth, multi-paragraph analysis covering origin, artistic techniques, historical context, and cultural impact."
        }
        
        instruction = depth_instructions.get(depth, depth_instructions["Summary"])
        
        prompt = f"""
        You are a knowledgeable museum audio guide.
        Based on the following artifact context: "{context}"
        
        {instruction}
        
        Write the script naturally as if it will be spoken to a visitor.
        """
        
        response = text_model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Vertex AI Text Gen Error: {e}")
        raise

def generate_audio_from_text(text: str) -> bytes:
    """
    Converts text to speech using Google Cloud TTS.
    """
    if not tts_client:
        raise Exception("TTS Client not initialized. Check credentials.")

    try:
        synthesis_input = texttospeech.SynthesisInput(text=text)
        
        # Build the voice request, select the language code and the voice name
        # using a Journey voice for more natural, expressive storytelling
        voice = texttospeech.VoiceSelectionParams(
            language_code="en-US",
            name="en-US-Journey-F" # High quality expressive voice
        )

        audio_config = texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.MP3
        )

        response = tts_client.synthesize_speech(
            input=synthesis_input, voice=voice, audio_config=audio_config
        )

        return response.audio_content
    except Exception as e:
        print(f"Google Cloud TTS Error: {e}")
        raise
