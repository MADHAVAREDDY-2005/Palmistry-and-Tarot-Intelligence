"""
Builds an Excel workbook of a user's full palm + tarot reading history,
using openpyxl.
"""

import io

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HEADER_FILL = PatternFill(start_color="7C3AED", end_color="7C3AED", fill_type="solid")
HEADER_FONT = Font(color="FFFFFF", bold=True)


def _write_sheet(ws, headers, rows):
    for col, header in enumerate(headers, start=1):
        cell = ws.cell(row=1, column=col, value=header)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(vertical="center")

    for row_idx, row in enumerate(rows, start=2):
        for col_idx, value in enumerate(row, start=1):
            ws.cell(row=row_idx, column=col_idx, value=value)

    for col_idx, header in enumerate(headers, start=1):
        max_len = len(str(header))
        for row in rows:
            val = row[col_idx - 1]
            if val is not None:
                max_len = max(max_len, len(str(val)))
        ws.column_dimensions[get_column_letter(col_idx)].width = min(max_len + 4, 60)

    ws.freeze_panes = "A2"


def build_history_excel(user_name: str, palm_readings: list, tarot_readings: list) -> bytes:
    wb = Workbook()

    ws_palm = wb.active
    ws_palm.title = "Palm Readings"
    _write_sheet(
        ws_palm,
        ["ID", "Palm Shape", "Confidence", "Summary", "Date"],
        [
            [r["id"], r.get("palm_shape") or "N/A",
             f"{round(r['confidence'] * 100)}%" if r.get("confidence") is not None else "N/A",
             r.get("summary") or "", r.get("created_at") or ""]
            for r in palm_readings
        ],
    )

    ws_tarot = wb.create_sheet("Tarot Readings")
    _write_sheet(
        ws_tarot,
        ["ID", "Spread", "Confidence", "Summary", "Date"],
        [
            [r["id"], r.get("spread_name") or "N/A",
             f"{round(r['confidence'] * 100)}%" if r.get("confidence") is not None else "N/A",
             r.get("summary") or "", r.get("created_at") or ""]
            for r in tarot_readings
        ],
    )

    ws_summary = wb.create_sheet("Summary", 0)
    _write_sheet(
        ws_summary,
        ["Field", "Value"],
        [
            ["User", user_name],
            ["Total Palm Readings", len(palm_readings)],
            ["Total Tarot Readings", len(tarot_readings)],
            ["Total Readings", len(palm_readings) + len(tarot_readings)],
        ],
    )

    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()