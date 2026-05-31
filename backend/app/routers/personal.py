from fastapi import APIRouter
import json, os

router = APIRouter()

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/sample_data.json")

def load():
    with open(DATA_PATH) as f:
        return json.load(f)

@router.get("/")
def get_personal():
    return load()["personal"]
