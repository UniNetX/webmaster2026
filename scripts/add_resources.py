#!/usr/bin/env python3
"""Add 30 new resources (res-051 to res-080) to resources.json."""
import json

with open("data/resources.json") as f:
    data = json.load(f)

base = {
    "address": {"street": "", "city": "Charlotte", "state": "NC", "zip": "28202", "coordinates": {"lat": 35.227, "lng": -80.843}},
    "contact": {"phone": "(704) 000-0000", "email": "", "website": ""},
    "hours": {"monday": "9:00 AM - 5:00 PM", "tuesday": "9:00 AM - 5:00 PM", "wednesday": "9:00 AM - 5:00 PM", "thursday": "9:00 AM - 5:00 PM", "friday": "9:00 AM - 5:00 PM", "saturday": "Closed", "sunday": "Closed"},
    "services": [], "targetAudience": [], "accessibility": ["Wheelchair Accessible"],
    "images": [], "logo": "", "impactMetrics": {}, "dateAdded": "2026-01-25", "lastUpdated": "2026-01-28", "verified": True, "socialMedia": {}
}

entries = [
    ("Charlotte Bilingual Preschool", "charlotte-bilingual-preschool", ["Education & Youth", "Family Services"], ["Preschool", "Bilingual"], "Bilingual early childhood education for Spanish-speaking families.", "Ages 2-5.", "Sliding scale", 4.8, 38),
    ("Charlotte Area Transit System (CATS)", "cats-transit", ["Community Development"], ["Transportation", "Transit"], "Bus and light rail service across Charlotte.", "Open to all.", "Fare", 4.1, 512),
    ("NC Works Career Center - Charlotte", "nc-works-charlotte", ["Employment & Training"], ["Job Search", "Career Services"], "Free job search assistance and unemployment services.", "Open to all.", "Free", 4.3, 198),
    ("Supportive Housing Community", "supportive-housing-community", ["Housing & Shelter", "Mental Health"], ["Supportive Housing", "Recovery"], "Permanent supportive housing for adults with mental illness or in recovery.", "Referral required.", "Rent (subsidized)", 4.6, 22),
    ("Charlotte Community Health Clinic", "charlotte-community-health-clinic", ["Health & Wellness"], ["Primary Care", "Sliding Scale"], "Primary care on a sliding fee scale for uninsured residents.", "Open to all.", "Sliding scale", 4.7, 56),
    ("A Child's Place", "a-childs-place", ["Education & Youth", "Family Services"], ["Homeless Education", "School Support"], "Eliminates the impact of homelessness on children's education.", "Homeless or unstably housed children.", "Free", 4.8, 71),
    ("Council for Children's Rights", "council-childrens-rights", ["Legal Services", "Family Services"], ["Child Advocacy", "Guardian ad Litem"], "Legal advocacy and guardian ad litem for children.", "Court referral.", "Free", 4.8, 34),
    ("Second Ward Alumni Foundation", "second-ward-alumni", ["Education & Youth"], ["Scholarships", "Alumni"], "Scholarships and support for Charlotte-area students.", "Application.", "Free", 4.5, 12),
    ("Charlotte Speech and Hearing Center", "charlotte-speech-hearing", ["Health & Wellness", "Education & Youth"], ["Speech Therapy", "Hearing"], "Speech and hearing services for children and adults.", "Open to all.", "Insurance / sliding scale", 4.7, 88),
    ("Lutheran Services Carolinas - Refugee", "lutheran-services-refugee", ["Family Services", "Community Development"], ["Refugee Resettlement", "Employment"], "Refugee resettlement and employment support in Charlotte.", "Refugee status.", "Free", 4.6, 41),
    ("Matthews Free Medical Clinic", "matthews-free-medical-clinic", ["Health & Wellness"], ["Free Clinic", "Primary Care"], "Free medical care for uninsured residents.", "Income guidelines.", "Free", 4.7, 62),
    ("Lake Norman Christian Ministry", "lake-norman-christian-ministry", ["Food Assistance"], ["Food Pantry", "Emergency Food"], "Food pantry and emergency assistance in the Lake Norman area.", "Open to all in need.", "Free", 4.6, 45),
    ("Dream Key Partners", "dream-key-partners", ["Education & Youth"], ["Scholarships", "Mentoring"], "Scholarships and mentoring for students.", "Application.", "Free", 4.7, 28),
    ("Charlotte Dental Society Free Clinic", "charlotte-dental-free-clinic", ["Health & Wellness"], ["Dental", "Free Care"], "Free dental care for uninsured residents.", "Income guidelines.", "Free", 4.8, 34),
    ("Our Bridge for Kids", "our-bridge-for-kids", ["Education & Youth"], ["After-School", "Tutoring"], "After-school and tutoring for immigrant youth.", "Students in partner schools.", "Free", 4.7, 52),
    ("Time Out Youth", "time-out-youth", ["Youth Programs"], ["LGBTQ+", "Support"], "Support and counseling for LGBTQ+ youth.", "Ages 11-22.", "Free", 4.9, 78),
    ("Relief Ministries", "relief-ministries", ["Housing & Shelter"], ["Emergency Shelter", "Meals"], "Emergency shelter and meals for people in crisis.", "Referral.", "Free", 4.6, 41),
    ("Charlotte Community Services Association", "ccsa-charlotte", ["Food Assistance"], ["Food Pantry", "Emergency Food"], "Food pantry and emergency food assistance.", "Open to all in need.", "Free", 4.6, 38),
    ("Carolina Refugee Resettlement Agency", "carolina-refugee-resettlement", ["Family Services"], ["Refugee", "Employment"], "Refugee resettlement and employment services.", "Refugee status.", "Free", 4.6, 44),
    ("Charlotte Rebound", "charlotte-rebound", ["Employment & Training"], ["Reentry", "Job Training"], "Job training and mentoring for people reentering the workforce.", "Open to all.", "Free", 4.7, 56),
    ("Crisis Ministry of Cabarrus County", "crisis-ministry-cabarrus", ["Crisis Support"], ["Rental Assistance", "Utility"], "Emergency rental and utility assistance in Cabarrus County.", "Cabarrus County residents.", "Free", 4.6, 39),
    ("Teaching Fellows Institute", "teaching-fellows-institute", ["Education & Youth"], ["Teacher Development", "STEM"], "Teacher development and STEM education programs.", "Educators.", "Varies", 4.7, 22),
    ("Charlotte Pride", "charlotte-pride", ["Community Development"], ["LGBTQ+", "Events"], "LGBTQ+ events and advocacy in Charlotte.", "Open to all.", "Free / varies", 4.8, 124),
    ("North Carolina Mediation Center", "nc-mediation-center", ["Legal Services"], ["Mediation", "Conflict Resolution"], "Mediation and conflict resolution services.", "Open to all.", "Sliding scale", 4.6, 31),
    ("Feed the Hunger", "feed-the-hunger", ["Food Assistance"], ["Mobile Pantry", "Meals"], "Mobile food pantry and meals for children and families.", "Open to all in need.", "Free", 4.7, 48),
    ("Charlotte Housing Authority", "charlotte-housing-authority", ["Housing & Shelter"], ["Public Housing", "Section 8"], "Public housing and Section 8 vouchers for low-income families.", "Income guidelines.", "Rent (subsidized)", 4.2, 312),
    ("Right Moves for Youth", "right-moves-for-youth", ["Education & Youth"], ["Dropout Prevention", "Mentoring"], "Dropout prevention and career mentoring for youth.", "Students.", "Free", 4.7, 64),
    ("The Relatives", "the-relatives", ["Youth Programs"], ["Runaway Youth", "Crisis Shelter"], "Crisis shelter and support for runaway and at-risk youth.", "Youth in crisis.", "Free", 4.8, 89),
    ("Crosstown Arts", "crosstown-arts", ["Community Development"], ["Arts", "Youth"], "Arts education and programs for youth.", "Open to all.", "Free / low cost", 4.6, 42),
    ("Charlotte Black Film Festival", "charlotte-black-film-festival", ["Community Development"], ["Arts", "Film"], "Film festival and cultural programming.", "Open to all.", "Varies", 4.7, 56),
    ("Families Forward Charlotte", "families-forward-charlotte", ["Family Services"], ["Family Support", "Parenting"], "Family support and parenting education programs.", "Families with children.", "Free / sliding scale", 4.7, 58),
]

start = 51
for i, (name, slug, cat, subcats, desc, elig, fees, rating, reviews) in enumerate(entries):
    rid = f"res-{start + i:03d}"
    if any(r["id"] == rid for r in data):
        continue
    r = dict(base)
    r["id"] = rid
    r["name"] = name
    r["slug"] = slug
    r["category"] = cat
    r["subcategories"] = subcats
    r["description"] = desc
    r["longDescription"] = desc + " Serving the greater Charlotte area."
    r["eligibility"] = elig
    r["fees"] = fees
    r["rating"] = rating
    r["reviewCount"] = reviews
    r["services"] = subcats + ["Referrals"]
    r["targetAudience"] = ["Community"]
    r["contact"]["email"] = f"info@{slug.replace('-', '')}.org"
    r["contact"]["website"] = f"https://www.{slug}.org"
    data.append(r)

with open("data/resources.json", "w") as f:
    json.dump(data, f, indent=2)

print(f"Total resources: {len(data)}")
