import requests

def fetch_dummy_india():
    """
    Mock fetcher since we might not have a valid API key.
    """
    return [
        {
            "title": "National Green Hydrogen Mission",
            "body": "India aims to produce 5 million tonnes of green hydrogen by 2030, supported by an initial outlay of ₹19,744 crore.",
            "url": "https://mnre.gov.in/national-green-hydrogen-mission",
            "country": "India",
            "org": "MNRE",
            "domain": "Energy"
        },
        {
            "title": "Digital India Act 2023",
            "body": "Proposed framework to replace the IT Act 2000, focusing on online safety, trust, and accountability of intermediaries.",
            "url": "https://www.meity.gov.in/digital-india-act",
            "country": "India",
            "org": "MeitY",
            "domain": "Technology"
        }
    ]

def fetch_eu_data():
    """
    Fetch real data from EU Open Data Portal.
    """
    url = "https://data.europa.eu/api/hub/search/search?q=policy&limit=5"
    try:
        res = requests.get(url, timeout=10)
        res.raise_for_status()
        data = res.json()
        results = []
        for item in data.get("result", {}).get("results", []):
            title = item.get("title", {}).get("en", "EU Policy Dataset")
            description = item.get("description", {}).get("en", "No description available.")
            source_url = f"https://data.europa.eu/data/datasets/{item.get('id')}"
            results.append({
                "title": title,
                "body": description,
                "url": source_url,
                "country": "EU",
                "org": "European Union",
                "domain": "Policy"
            })
        return results
    except Exception as e:
        print(f"Error fetching EU data: {e}")
        return []

def fetch_us_data():
    """
    Fetch data from US data.gov.
    """
    url = "https://catalog.data.gov/api/action/package_search?q=trade&rows=5"
    try:
        res = requests.get(url, timeout=10)
        res.raise_for_status()
        data = res.json()
        results = []
        for item in data.get("result", {}).get("results", []):
            title = item.get("title", "US Dataset")
            notes = item.get("notes", "No notes available.")
            source_url = f"https://catalog.data.gov/dataset/{item.get('name')}"
            results.append({
                "title": title,
                "body": notes[:500], # Limit body size
                "url": source_url,
                "country": "US",
                "org": "US Govt",
                "domain": "Trade"
            })
        return results
    except Exception as e:
        print(f"Error fetching US data: {e}")
        return []

def fetch_and_store(db_session):
    """
    Ingest data from sources and store in Postgres sources table.
    """
    from models import Source
    
    # Fetch from multiple sources
    data = fetch_dummy_india() + fetch_eu_data() + fetch_us_data()
    
    inserted = 0
    for item in data:
        # Check if already exists based on URL
        existing = db_session.query(Source).filter(Source.source_url == item["url"]).first()
        if not existing:
            new_source = Source(
                title=item["title"],
                body=item["body"],
                source_url=item["url"]
            )
            db_session.add(new_source)
            inserted += 1
            
    db_session.commit()
    return inserted
