from fastapi import FastAPI

app = FastAPI()


@app.get("/int")
def get_int():
    return 42

@app.get("/str")
def get_str():
    return "hello"

@app.get("/float")
def get_float():
    return 3.14

@app.get("/bool")
def get_bool():
    return True

@app.get("/simple")
async def get_simple():
    return {"message": "Hello World", "status": "ok"}

@app.get("/items")
async def get_items():
    return [
        {"id": 1, "name": "Item 1"},
        {"id": 2, "name": "Item 2"}
    ]
