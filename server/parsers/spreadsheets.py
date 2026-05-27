from io import BytesIO, StringIO
import pandas as pd


def parse_spreadsheet(name: str, contents: bytes):
    if name.endswith(".csv"):
        df = pd.read_csv(StringIO(contents.decode("utf-8", errors="ignore")))
    else:
        df = pd.read_excel(BytesIO(contents), engine="openpyxl")

    df = df.dropna(how="all")
    return df.to_dict(orient="records")
