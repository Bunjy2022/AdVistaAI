from rapidfuzz import fuzz

ALIASES = {
    "campaignName": ["campaign name", "campaign"],
    "adSetName": ["ad set name", "adset name", "ad set"],
    "adName": ["ad name", "ad", "creative"],
    "reach": ["reach", "people reached"],
    "impressions": ["impressions", "impr"],
    "spend": ["amount spent", "spend", "cost"],
    "ctr": ["ctr", "click-through rate"],
    "cpc": ["cpc", "cost per click"],
    "cpm": ["cpm", "cost per 1,000 impressions"],
    "landingPageViews": ["landing page views", "lp views"],
    "leads": ["leads", "lead"],
    "results": ["results", "conversions"],
    "costPerResult": ["cost per result", "cpr"],
    "frequency": ["frequency", "freq"],
    "clicks": ["clicks", "link clicks"],
}

NUMERIC = {
    "reach", "impressions", "spend", "ctr", "cpc", "cpm", "landingPageViews",
    "leads", "results", "costPerResult", "frequency", "clicks"
}


def _score(left, right):
    def compact(value):
        return "".join(ch for ch in value.lower() if ch.isalnum())

    left_compact = compact(left)
    right_compact = compact(right)
    if left_compact == right_compact:
        return 1
    if left_compact in right_compact or right_compact in left_compact:
        return 0.92
    return fuzz.ratio(left_compact, right_compact) / 100


def _map_header(header):
    best_key, best_score = None, 0
    for key, candidates in ALIASES.items():
        score = max(_score(header, candidate) for candidate in candidates)
        if score > best_score:
            best_key, best_score = key, score
    return best_key if best_score >= 0.72 else None


def _number(value):
    if value is None:
        return 0
    cleaned = str(value).replace("₹", "").replace(",", "").replace("%", "").strip()
    try:
        return float(cleaned)
    except ValueError:
        return 0


def normalize_meta_ads_rows(rows):
    normalized = []
    for row in rows:
        record = {
            "campaignName": "Unassigned Campaign",
            "adSetName": "Unassigned Ad Set",
            "adName": "Unassigned Ad",
        }
        for source, value in row.items():
            target = _map_header(str(source))
            if target:
                record[target] = _number(value) if target in NUMERIC else str(value or "")
        for field in NUMERIC:
            record[field] = _number(record.get(field))
        normalized.append(record)
    return normalized
