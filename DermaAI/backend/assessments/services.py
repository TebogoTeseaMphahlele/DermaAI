def create_safe_guidance(data):
    """Transparent symptom-based safety guidance; not an AI diagnosis."""
    urgent = []
    prompt_care = []
    if data.get("fever") and data.get("spreading"):
        urgent.append("A spreading skin problem together with fever needs urgent same-day medical assessment.")
    if data.get("pain") and data.get("spreading"):
        prompt_care.append("Pain with spreading symptoms should be assessed promptly by a healthcare professional.")
    if data.get("fever"):
        prompt_care.append("Fever alongside a skin concern should be discussed with a clinician promptly.")
    if data.get("pain"):
        prompt_care.append("Pain that is significant, worsening or persistent should be assessed.")
    if data.get("spreading"):
        prompt_care.append("A rash or affected area that is spreading should be assessed by a clinician.")
    if urgent:
        level = "urgent"
        professional = "Seek urgent medical care today (for example, an emergency department or urgent-care service)."
    elif prompt_care:
        level = "prompt"
        professional = "Contact a general practitioner or dermatologist promptly."
    else:
        level = "routine"
        professional = "If the concern persists, worsens, recurs or worries you, arrange an appointment with a general practitioner or dermatologist."

    general = [
        "Avoid scratching, picking or applying harsh products to the affected area.",
        "Use gentle, fragrance-free cleansing and avoid introducing several new skincare products at once.",
        "Protect exposed skin from sun exposure with shade, clothing and suitable broad-spectrum sunscreen.",
        "Do not use prescription creams or someone else's medication without advice from a qualified clinician.",
    ]
    emergency = (
        "If you have trouble breathing, swelling of the lips/tongue/throat, faintness, a rapidly worsening severe reaction, "
        "or serious eye involvement, seek emergency help immediately."
    )
    return {
        "assessment_type": "symptom_based_safety_guidance",
        "is_diagnosis": False,
        "urgency": level,
        "possible_explanation": "A photograph and questionnaire cannot reliably identify a skin condition. A clinician needs to assess the full history and examine the skin.",
        "recommendation": professional,
        "alerts": urgent + prompt_care,
        "general_care": general,
        "emergency_guidance": emergency,
        "image_analysis": "The uploaded photograph is saved with this assessment but has not been interpreted by a validated medical image-analysis model.",
    }
