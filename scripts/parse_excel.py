#!/usr/bin/env python3
"""Parse Pariuri_WC_2026.xlsx -> data/seed.json.

Reads the `Pronosticuri` sheet:
  - row 4  : player names in columns H..V (8..22)
  - rows 5-76 : one match each (date, time, home, '-', away, score "h - a")
              and every player's 1/X/2 pick in their column.
The bet is a 1/X/2 outcome guess; 1 point if it matches the real outcome.
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

XLSX = Path(r"C:\Users\ovidi\Downloads\Pariuri_WC_2026.xlsx")
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "seed.json"

FIRST_MATCH_ROW = 5
LAST_MATCH_ROW = 76
PLAYER_COL_START = 8   # H
PLAYER_COL_END = 22    # V

# Unify duplicate / messy team spellings to one canonical Romanian label.
TEAM_CANON = {
    "MeXic": "Mexic",
    "Bosnia si Herzegovina": "Bosnia si Hertegovina",
    "Iraq": "Irak",
}


def clean_name(v: str) -> str:
    return re.sub(r"\s+", " ", str(v).replace("\n", " ")).strip()


def slugify(name: str) -> str:
    s = name.lower().replace("$", "s").replace("'", "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def canon_team(v) -> str:
    name = clean_name(v)
    return TEAM_CANON.get(name, name)


def parse_pick(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return str(int(v))  # 1.0 -> "1", 2.0 -> "2"
    s = str(v).strip().upper()
    return s if s in ("1", "2", "X") else None


def parse_score(v):
    """'2 - 0' -> (2, 0). Tolerant of odd spacing like '2 -1'. Returns None if blank."""
    if v is None:
        return None
    m = re.findall(r"\d+", str(v))
    if len(m) < 2:
        return None
    return int(m[0]), int(m[1])


def outcome(home_goals: int, away_goals: int) -> str:
    if home_goals > away_goals:
        return "1"
    if home_goals < away_goals:
        return "2"
    return "X"


def main():
    if not XLSX.exists():
        sys.exit(f"Excel not found: {XLSX}")

    wb = openpyxl.load_workbook(XLSX, data_only=True)
    ws = wb["Pronosticuri"]

    # ---- players ----
    players = []
    col_to_player = {}
    for ci, col in enumerate(range(PLAYER_COL_START, PLAYER_COL_END + 1), start=1):
        raw = ws.cell(4, col).value
        if not raw:
            continue
        name = clean_name(raw)
        slug = slugify(name)
        pid = len(players) + 1
        players.append({
            "id": pid,
            "name": name,
            "slug": slug,
            "is_ai": name.upper() == "AI",
            "sort_order": ci,
        })
        col_to_player[col] = slug

    # ---- matches + picks ----
    matches = []
    picks = []
    for ri, row in enumerate(range(FIRST_MATCH_ROW, LAST_MATCH_ROW + 1), start=1):
        d = ws.cell(row, 1).value     # A date
        t = ws.cell(row, 2).value     # B time
        home = ws.cell(row, 3).value  # C
        away = ws.cell(row, 5).value  # E
        score = ws.cell(row, 6).value # F
        if not home or not away:
            continue

        # Romania is on EEST (UTC+3) during the tournament (June/July).
        date_str = d.strftime("%Y-%m-%d") if d else None
        time_str = t.strftime("%H:%M:%S") if t else "00:00:00"
        kickoff = f"{date_str}T{time_str}+03:00" if date_str else None

        sc = parse_score(score)
        if sc:
            hg, ag = sc
            match = {
                "home_goals": hg, "away_goals": ag,
                "status": "finished", "outcome": outcome(hg, ag),
                # seed result = offline fallback; null source lets the live
                # overlay (ESPN) refresh it. Only admin edits use "manual".
                "result_source": None,
            }
        else:
            match = {
                "home_goals": None, "away_goals": None,
                "status": "scheduled", "outcome": None, "result_source": None,
            }

        matches.append({
            "id": ri,
            "kickoff_at": kickoff,
            "home": canon_team(home),
            "away": canon_team(away),
            "group_label": None,
            "stage": "group",
            "provider_fixture_id": None,
            **match,
        })

        for col, slug in col_to_player.items():
            pick = parse_pick(ws.cell(row, col).value)
            picks.append({"match_id": ri, "player_slug": slug, "pick": pick})

    # ---- champion bets (the "Campioana" row below the matches) ----
    canon = {}
    for m in matches:
        for t in (m["home"], m["away"]):
            canon[t.upper()] = t
    champ_row = None
    for r in range(LAST_MATCH_ROW + 1, LAST_MATCH_ROW + 60):
        for c in range(1, 8):
            v = ws.cell(r, c).value
            if v and str(v).strip().lower() == "campioana":
                champ_row = r
                break
        if champ_row:
            break
    champions = []
    if champ_row:
        for col, slug in col_to_player.items():
            v = ws.cell(champ_row, col).value
            if v and str(v).strip():
                name = clean_name(v)
                team = canon.get(name.upper(), name.title())
                champions.append({"player_slug": slug, "team": team})

    seed = {"players": players, "matches": matches, "picks": picks, "champions": champions}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(seed, ensure_ascii=False, indent=2), encoding="utf-8")

    finished = sum(1 for m in matches if m["status"] == "finished")
    teams = sorted({m["home"] for m in matches} | {m["away"] for m in matches})
    print(f"players={len(players)} matches={len(matches)} finished={finished} "
          f"picks={len(picks)} teams={len(teams)}")
    print("teams:", ", ".join(teams))
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
