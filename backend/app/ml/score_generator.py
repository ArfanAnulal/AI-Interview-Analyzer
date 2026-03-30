import os
import uuid
from fpdf import FPDF

# The directory where reports are saved
REPORTS_DIR = os.path.join("app", "uploads")

def calculate_heuristic_score(blink_count: int, poor_posture: bool, filler_words_count: int, keyword_match_percentage: float = 100.0, wpm: int = 150, hand_movement_score: int = 50) -> dict:
    """
    Calculates a heuristic score based on interview metrics.
    Returns the overall score and the breakdown of components.
    
    Args:
        blink_count: Total blinks detected in the video.
        poor_posture: Whether poor posture was detected.
        filler_words_count: Number of filler words in the transcript.
        keyword_match_percentage: 0-100 float of how many expected keywords appeared.
        wpm: Words Per Minute calculated from the audio.
        hand_movement_score: 0-100 derived from the wrist landmark positional variance.
    """
    # 1. Filler Words
    filler_score = max(0, 100 - (filler_words_count * 5))
    
    # 2. Posture
    posture_score = 50 if poor_posture else 100
    
    # 3. Blinks
    if blink_count == 0:
        blink_score = 60
    elif 5 <= blink_count <= 25:
         blink_score = 100
    elif blink_count > 25:
         blink_score = max(0, 100 - (blink_count - 25) * 4)
    else:
        blink_score = 80

    # 4. Keyword Match
    keyword_score = min(100, max(0, keyword_match_percentage))
        
    # 5. Words Per Minute (Confidence)
    if 130 <= wpm <= 160:
        wpm_score = 100
    elif wpm < 130:
        wpm_score = max(0, 100 - (130 - wpm) * 2)
    else:
        wpm_score = max(0, 100 - (wpm - 160) * 2)
        
    # 6. Hand Movements (Gestures)
    gestures_score = max(0, min(100, hand_movement_score))

    # Overall Score (weighted average, 6 items)
    # Filler 20%, Keywords 20%, Posture 15%, Blinks 15%, WPM 15%, Gestures 15%
    overall_score = int(
        0.20 * filler_score +
        0.20 * keyword_score +
        0.15 * posture_score +
        0.15 * blink_score +
        0.15 * wpm_score +
        0.15 * gestures_score
    )
    
    return {
        "overall": overall_score,
        "filler_words_score": filler_score,
        "posture_score": posture_score,
        "blink_score": blink_score,
        "keyword_score": int(keyword_score),
        "wpm_score": int(wpm_score),
        "hand_movement_score": int(gestures_score)
    }


class PDFReport(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 20)
        self.cell(0, 15, 'Interview Analysis Report', border=False, align='C', new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(200, 200, 200)
        self.line(10, 25, 200, 25)
        self.ln(10)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Page {self.page_no()}', align='C')

def generate_pdf_report(metrics: dict, scores: dict) -> str:
    """
    Generates a PDF report using fpdf2 and saves it to app/uploads directory.
    Returns the generated filename.
    """
    os.makedirs(REPORTS_DIR, exist_ok=True)
    
    pdf = PDFReport()
    pdf.add_page()
    
    # --- Final Score Section ---
    pdf.set_font('helvetica', 'B', 16)
    pdf.cell(0, 10, 'Candidate Summary', new_x="LMARGIN", new_y="NEXT")
    
    pdf.set_font('helvetica', '', 14)
    if scores['overall'] >= 80:
        pdf.set_text_color(34, 139, 34) # Green
    elif scores['overall'] >= 50:
        pdf.set_text_color(218, 165, 32) # Goldenrod
    else:
        pdf.set_text_color(220, 20, 60) # Crimson
        
    pdf.cell(0, 10, f'Overall Score: {scores["overall"]} / 100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0) # Reset to black
    pdf.ln(5)
    
    # --- Metrics Breakdown Section ---
    pdf.set_font('helvetica', 'B', 14)
    pdf.cell(0, 10, 'Metric Breakdown', new_x="LMARGIN", new_y="NEXT")
    
    # 1. Speech Clarity
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Speech Clarity (Filler Words):', False)
    pdf.cell(40, 10, f'{scores["filler_words_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 6, f'  Detected {metrics["filler_words_count"]} filler words.', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)
    
    # 2. Eye Contact
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Eye Contact (Blinks):', False)
    pdf.cell(40, 10, f'{scores["blink_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 6, f'  Detected {metrics["blink_count"]} total blinks.', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)
    
    # 3. Posture
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Body Language (Posture):', False)
    pdf.cell(40, 10, f'{scores["posture_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    posture_text = "Suboptimal posture detected." if metrics["poor_posture"] else "Good posture maintained."
    pdf.cell(0, 6, f'  {posture_text}', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)

    # 4. Keyword Match
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Content Relevance (Keyword Match):', False)
    pdf.cell(40, 10, f'{scores["keyword_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    keyword_str = ", ".join(metrics.get("matched_keywords", [])) if metrics.get("matched_keywords") else "None"
    pdf.multi_cell(0, 6, f'  Matched keywords: {keyword_str}. ({metrics.get("matched_count", 0)}/{metrics.get("total_expected", 0)} expected)', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)

    # 5. Words Per Minute
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Confidence Tone (WPM):', False)
    pdf.cell(40, 10, f'{scores["wpm_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 6, f'  Detected {metrics.get("wpm", 0)} words per minute.', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(2)

    # 6. Hand Gestures
    pdf.set_font('helvetica', '', 12)
    pdf.cell(80, 10, f'- Engagement (Hand Gestures):', False)
    pdf.cell(40, 10, f'{scores["hand_movement_score"]}/100', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('helvetica', 'I', 10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 6, f'  Algorithm registered an active gesture score of {scores["hand_movement_score"]}.', new_x="LMARGIN", new_y="NEXT")
    pdf.set_text_color(0, 0, 0)
    pdf.ln(10)
    
    # --- Advice Section ---
    pdf.set_font('helvetica', 'B', 14)
    pdf.cell(0, 10, 'Personalized Advice', new_x="LMARGIN", new_y="NEXT")
    
    pdf.set_font('helvetica', '', 12)
    
    advice = []
    if scores.get('keyword_score', 0) < 60:
        advice.append("Your response missed key expected topics. Ensure you specifically address the keywords associated with the question.")
    if scores['filler_words_score'] < 70:
        advice.append("Try to take a brief pause instead of using filler words like 'um' or 'uh'. This projects more confidence.")
    if scores['posture_score'] < 100:
        advice.append("Ensure your shoulders are relaxed and you are sitting up straight to convey confidence.")
    if scores['blink_score'] < 70:
        advice.append("Maintain steady eye contact. Excessive blinking might signal nervousness, while staring might seem unnatural.")
    if scores.get('wpm_score', 0) < 70:
        wpm_val = metrics.get('wpm', 150)
        if wpm_val < 130:
            advice.append("Your speaking rate is somewhat slow. Try to speak a bit faster to sound more confident and engaged.")
        else:
            advice.append("Your speaking rate is very fast. Try to pace yourself so the listener can easily process your answers.")
    if scores.get('hand_movement_score', 0) < 40:
        advice.append("Use more hand gestures! Controlled hand movements show active engagement and passion for the subject.")
        
    if not advice:
        advice.append("Great job! Your metrics look excellent. Keep up the good work and maintain this level of professionalism.")
        
    for item in advice:
        pdf.multi_cell(0, 8, f"- {item}", new_x="LMARGIN", new_y="NEXT")
        
    # Generate unique filename
    filename = f"report_{uuid.uuid4().hex}.pdf"
    file_path = os.path.join(REPORTS_DIR, filename)
    
    pdf.output(file_path)
    return filename
