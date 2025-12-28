from fastapi import FastAPI, Request
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse

app = FastAPI()
templates = Jinja2Templates(directory="templates")


@app.get("/user/{name}", response_class=HTMLResponse)
async def user_page(request: Request, name: str):
    user_data = {
        "name": name,
        "age": 25,
        "email": f"{name}@example.com",
        "is_active": True,
        "skills": ["Python", "FastAPI", "Jinja2"]
    }

    return templates.TemplateResponse(
        "user.html",
        {
            "request": request,
            "user": user_data,
            "page_title": f"Профиль {name}"
        }
    )