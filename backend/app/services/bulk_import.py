import csv
import io
import re
from typing import Any

from openpyxl import load_workbook
from sqlalchemy.orm import Session

from app.models.employee import Employee, RoleEnum
from app.models.project import EmployeeProject, Project
from app.utils.auth import hash_password

# Hashing hundreds of passwords at the default cost outlasts the request on the
# small production server; 10 is still an accepted bcrypt minimum.
BULK_HASH_ROUNDS = 10

HEADER_ALIASES = {
    "project name": "project_name",
    "project number": "project_number",
    "user name": "user_name",
    "mobile number": "mobile_number",
    "password": "password",
}


def _clean(value: Any) -> str:
    if value is None:
        return ""
    # Excel stores numbers as floats; "9876543210.0" would gain a digit.
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip()


def _name_key(value: str) -> str:
    return " ".join(value.split()).casefold()


def _normalize_mobile(value: str) -> str:
    digits = re.sub(r"\D", "", value)
    if len(digits) > 10:
        digits = digits[-10:]
    return digits


def _map_headers(raw_headers: list[Any]) -> dict[int, str]:
    mapping: dict[int, str] = {}
    for idx, header in enumerate(raw_headers):
        key = _clean(header).lower()
        if key in HEADER_ALIASES:
            mapping[idx] = HEADER_ALIASES[key]
    return mapping


def _row_from_values(values: list[Any], header_map: dict[int, str]) -> dict[str, str]:
    row: dict[str, str] = {}
    for idx, field in header_map.items():
        if idx < len(values):
            row[field] = _clean(values[idx])
    return row


def parse_upload_file(filename: str, content: bytes) -> list[dict[str, str]]:
    lower_name = filename.lower()
    if lower_name.endswith(".csv"):
        return _parse_csv(content)
    if lower_name.endswith((".xlsx", ".xlsm", ".xltx", ".xltm")):
        return _parse_xlsx(content)
    raise ValueError("Unsupported file type. Upload a .csv or .xlsx file.")


def _parse_csv(content: bytes) -> list[dict[str, str]]:
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        # Excel's plain "CSV" format on Windows is not UTF-8.
        text = content.decode("cp1252", errors="replace")
    reader = csv.reader(io.StringIO(text))
    rows = list(reader)
    if not rows:
        raise ValueError("The file is empty.")

    header_map = _map_headers(rows[0])
    if len(header_map) < 5:
        raise ValueError(
            "Missing required columns. Expected: Project Name, Project Number, "
            "User Name, Mobile Number, Password."
        )

    parsed: list[dict[str, str]] = []
    for values in rows[1:]:
        row = _row_from_values(values, header_map)
        if any(row.values()):
            parsed.append(row)
    return parsed


def _parse_xlsx(content: bytes) -> list[dict[str, str]]:
    workbook = load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    sheet = workbook.active
    sheet_rows = list(sheet.iter_rows(values_only=True))
    workbook.close()

    if not sheet_rows:
        raise ValueError("The file is empty.")

    header_map = _map_headers(list(sheet_rows[0]))
    if len(header_map) < 5:
        raise ValueError(
            "Missing required columns. Expected: Project Name, Project Number, "
            "User Name, Mobile Number, Password."
        )

    parsed: list[dict[str, str]] = []
    for values in sheet_rows[1:]:
        row = _row_from_values(list(values or []), header_map)
        if any(row.values()):
            parsed.append(row)
    return parsed


def import_employee_rows(
    db: Session,
    rows: list[dict[str, str]],
    owner_admin_id: int | None = None,
) -> dict[str, Any]:
    projects_created = 0
    employees_created = 0
    assignments_created = 0
    rows_processed = 0
    rows_skipped = 0
    errors: list[str] = []

    # Load everything up front: one query per row is too slow on a remote database.
    projects = {p.project_number.strip(): p for p in db.query(Project).all()}
    employees = {e.mobile_number: e for e in db.query(Employee).all()}
    assignments = {
        (a.employee_id, a.project_id) for a in db.query(EmployeeProject).all()
    }

    for line_no, row in enumerate(rows, start=2):
        project_name = row.get("project_name", "").strip()
        project_number = row.get("project_number", "").strip()
        user_name = row.get("user_name", "").strip()
        mobile_number = _normalize_mobile(row.get("mobile_number", ""))
        password = row.get("password", "").strip()

        if not project_name and not project_number and not user_name and not mobile_number:
            rows_skipped += 1
            continue

        employee = employees.get(mobile_number)
        error = None
        if not project_number or not project_name:
            error = "project name and project number are required."
        elif not user_name or not mobile_number:
            error = "user name and mobile number are required."
        elif not re.fullmatch(r"\d{10}", mobile_number):
            error = f"mobile number must be 10 digits ({mobile_number})."
        elif employee and employee.role != RoleEnum.employee:
            error = f"mobile number {mobile_number} belongs to an admin account."
        elif employee and _name_key(employee.name) != _name_key(user_name):
            # The mobile number is the login ID, so two people cannot share one.
            error = (
                f"{user_name} was not added because mobile number {mobile_number} "
                f"is already used by {employee.name}. Each employee needs a unique number."
            )
        elif not employee and len(password) < 6:
            error = "password must be at least 6 characters."

        if error:
            errors.append(f"Row {line_no}: {error}")
            rows_skipped += 1
            continue

        try:
            project = projects.get(project_number)
            new_project = project is None
            new_employee = employee is None
            with db.begin_nested():
                if new_project:
                    project = Project(
                        project_number=project_number,
                        project_name=project_name,
                        owner_admin_id=owner_admin_id,
                    )
                    db.add(project)
                if new_employee:
                    employee = Employee(
                        name=user_name,
                        mobile_number=mobile_number,
                        password_hash=hash_password(password, rounds=BULK_HASH_ROUNDS),
                        role=RoleEnum.employee,
                        owner_admin_id=owner_admin_id,
                    )
                    db.add(employee)
                if new_project or new_employee:
                    db.flush()

                link = (employee.id, project.id)
                new_assignment = link not in assignments
                if new_assignment:
                    db.add(EmployeeProject(employee_id=link[0], project_id=link[1]))

            # Record results only once the row has been saved.
            projects[project_number] = project
            employees[mobile_number] = employee
            assignments.add(link)
            projects_created += new_project
            employees_created += new_employee
            assignments_created += new_assignment
            rows_processed += 1
        except Exception as exc:
            errors.append(f"Row {line_no}: {exc}")
            rows_skipped += 1

    db.commit()
    return {
        "projects_created": projects_created,
        "employees_created": employees_created,
        "assignments_created": assignments_created,
        "rows_processed": rows_processed,
        "rows_skipped": rows_skipped,
        "errors": errors[:20],
    }
