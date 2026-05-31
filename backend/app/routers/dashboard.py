from fastapi import APIRouter
import json, os

router = APIRouter()

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/sample_data.json")

def load():
    with open(DATA_PATH) as f:
        return json.load(f)

@router.get("/kpis")
def get_kpis():
    data = load()
    return {"period": data["period"], "kpis": data["kpis"]}

@router.get("/pl-summary")
def get_pl_summary():
    return load()["pl_summary"]

@router.get("/bridge-analysis")
def get_bridge_analysis():
    return load()["personal"]["bridge_analysis"]
