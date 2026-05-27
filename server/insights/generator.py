def generate_insights(records, audience="ceo"):
    if not records:
        return []

    winner = max(records, key=lambda row: row.get("leads", 0))
    costly = max(records, key=lambda row: row.get("costPerResult", 0))
    fatigue = next((row for row in records if row.get("frequency", 0) >= 3), None)

    insights = [
        {
            "title": f"{winner.get('campaignName')} is the best lead driver",
            "summary": f"It generated {winner.get('leads', 0)} leads and deserves budget protection.",
            "action": "Scale carefully while checking lead quality.",
            "audience": audience,
            "severity": "win",
        },
        {
            "title": f"{costly.get('campaignName')} has high acquisition cost",
            "summary": "The campaign is spending without enough conversion efficiency.",
            "action": "Pause weak ads or refresh the offer before increasing spend.",
            "audience": audience,
            "severity": "warning",
        },
    ]

    if fatigue:
        insights.append({
            "title": f"{fatigue.get('campaignName')} may be fatiguing",
            "summary": f"Frequency is {fatigue.get('frequency')}, so the audience may be overexposed.",
            "action": "Refresh creative and rotate audiences.",
            "audience": audience,
            "severity": "info",
        })

    return insights
