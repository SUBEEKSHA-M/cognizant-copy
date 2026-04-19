import json
from pathlib import Path
from dotenv import load_dotenv
import os

load_dotenv()

DB_PATH = Path("sessions.json")


def _load_sessions() -> dict:
    if not DB_PATH.exists():
        return {}
    try:
        with DB_PATH.open("r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return {}


def _save_sessions(sessions: dict):
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with DB_PATH.open("w", encoding="utf-8") as f:
        json.dump(sessions, f, indent=2)


def save_session(session_id: str, data: dict):
    sessions = _load_sessions()
    sessions[session_id] = data
    _save_sessions(sessions)


def get_session(session_id: str):
    return _load_sessions().get(session_id)

