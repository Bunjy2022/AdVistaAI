from parsers.spreadsheets import parse_spreadsheet
from parsers.pdf import parse_pdf
from parsers.documents import parse_document
from parsers.images import parse_image


async def parse_upload(file):
    name = (file.filename or "").lower()
    contents = await file.read()

    if name.endswith((".xlsx", ".csv")):
        return parse_spreadsheet(name, contents)
    if name.endswith(".pdf"):
        return parse_pdf(contents)
    if name.endswith((".doc", ".docx")):
        return parse_document(contents)
    if name.endswith((".png", ".jpg", ".jpeg", ".webp")):
        return parse_image(contents)

    raise ValueError("Unsupported file type")
