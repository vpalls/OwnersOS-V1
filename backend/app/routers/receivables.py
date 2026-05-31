from fastapi import APIRouter
import json, os

router = APIRouter()

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/sample_data.json")

def load():
    with open(DATA_PATH) as f:
        return json.load(f)

@router.get("/")
def get_receivables():
    data = load()
    return {
        "receivables": data["receivables"],
        "timeline": data["receivables_timeline"],
        "summary": {
            "30d": data["kpis"]["expected_receipts_30d"],
            "45d": data["kpis"]["expected_receipts_45d"],
            "60d": data["kpis"]["expected_receipts_60d"],
        }
    }
