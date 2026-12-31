from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from groq import Groq
from dotenv import load_dotenv
import os
import json
import re


# API setup
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY missing in .env")

client = Groq(api_key=api_key)

app = FastAPI(title="RESUME IQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)


# User information
class ResumeRequest(BaseModel):

    name: str
    email: str
    edu: str

    phone: str = ""
    linkedin: str = ""
    portfolio: str = ""
    address: str = ""
    role: str = ""
    experience: str = ""
    skills: str = ""
    projects: str = ""
    achievements: str = ""
    languages: str = ""
    template: str = "Modern"

    @field_validator("name", "edu")
    @classmethod
    def check_required(cls, value):
        if not value.strip():
            raise ValueError("This field is required.")
        return value.strip()

    @field_validator("email")
    @classmethod
    def check_email(cls, value):
        value = value.strip()

        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("Invalid email address.")

        return value

    @field_validator(
        "phone", "linkedin", "portfolio", "address", "role",
        "experience", "skills", "projects", 
        "achievements", "languages"
    )
    @classmethod
    def clean_fields(cls, value):
        return value.strip()

    @field_validator("template")
    @classmethod
    def check_template(cls, value):
        if value not in ["Modern", "Professional", "Minimal"]:
            raise ValueError("Invalid template.")
        return value


# AI instructions
PROMPT = """
You are a professional resume writer and ATS specialist.

Create a professional resume using the user's information.

Rules:
1. Improve grammar and wording.
2. Write a professional summary.
3. Rewrite projects and experience professionally.
4. Never invent information or achievements.
5. Never turn projects into work experience.
6. Do not repeat information.
7. Leave missing sections as empty lists.
8. Use professional English.
9. Do not use tables or emojis.

10. Keep every project bullet concise, ideally within one line.
11. Keep every experience bullet concise, ideally within one line.
12. Use maximum 2 bullet points per project.
13. Use maximum 3 bullet points per work experience.
14. Keep the professional summary within 2-3 short sentences. Remove unnecessary words while preserving important information.

Return only valid JSON in this structure:

{
    "summary": "",
    "education": [],
    "experience": [
        {
            "title": "",
            "company": "",
            "dates": "",
            "bullets": []
        }
    ],
    "skills": [],
    "projects": [
        {
            "name": "",
            "bullets": []
        }
    ],
    "achievements": [],
    "languages": []
}
"""


# Generate resume
def generate_resume(user):

    user_data = {
        "name": user.name,
        "role": user.role,
        "education": user.edu,
        "experience": user.experience,
        "skills": user.skills,
        "projects": user.projects, 
        "achievements": user.achievements,
        "languages": user.languages
    }

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": PROMPT},
            {"role": "user", "content": json.dumps(user_data)}
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
        max_completion_tokens=3000
    )

    content = response.choices[0].message.content

    if not content:
        raise ValueError("AI returned an empty response.")

    resume = json.loads(content)

    # Add original contact information
    resume["name"] = user.name
    resume["role"] = user.role

    resume["contact"] = {
        "email": user.email,
        "phone": user.phone,
        "address": user.address,
        "linkedin": user.linkedin,
        "portfolio": user.portfolio
    }

    return resume


# Check API
@app.get("/")
def home():
    return {"message": "RESUME IQ API is running"}


# Generate resume endpoint
@app.post("/generate-resume")
def create_resume(user: ResumeRequest):

    try:
        resume = generate_resume(user)

        return {
            "success": True,
            "resume": resume,
            "template": user.template
        }

    except Exception as error:
        print("Resume Error:", error)
        raise HTTPException(status_code=500, detail=str(error))
