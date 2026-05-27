def summarize_performance(records):
    spend = sum(row.get("spend", 0) for row in records)
    leads = sum(row.get("leads", 0) for row in records)
    clicks = sum(row.get("clicks", 0) for row in records)
    impressions = sum(row.get("impressions", 0) for row in records)
    return {
        "spend": spend,
        "leads": leads,
        "clicks": clicks,
        "impressions": impressions,
        "costPerLead": spend / leads if leads else 0,
        "ctr": (clicks / impressions) * 100 if impressions else 0,
    }
