from io import BytesIO
from docx import Document


def parse_document(contents: bytes):
    document = Document(BytesIO(contents))
    rows = []
    for table in document.tables:
        headers = [cell.text.strip() for cell in table.rows[0].cells]
        for row in table.rows[1:]:
            rows.append(dict(zip(headers, [cell.text.strip() for cell in row.cells])))
    return rows
