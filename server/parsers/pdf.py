from io import BytesIO
import pdfplumber


def parse_pdf(contents: bytes):
    rows = []
    with pdfplumber.open(BytesIO(contents)) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables() or []:
                if not table:
                    continue
                headers = table[0]
                for raw in table[1:]:
                    rows.append(dict(zip(headers, raw)))
    return rows
