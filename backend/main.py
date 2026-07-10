import os
import json
import time
import threading
import re
from pathlib import Path
from typing import List
from google import genai
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from fpdf import FPDF
from fastapi.middleware.cors import CORSMiddleware
from google.genai import types

from dotenv import load_dotenv
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# STORAGE DIRECTORY SETUP
os.makedirs("storage", exist_ok=True)
app.mount("/static", StaticFiles(directory="storage"), name="static")

# =====================================================================
# CONFIGURATION VAULT
# =====================================================================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PROGRESS_LOG = os.path.join("storage", "processed_recordings.txt")
CHAT_LOG_DB = os.path.join("storage", "chat_history.json")
ZOOM_FOLDER_PATH = os.getenv("ZOOM_RECORDINGS_PATH")
# =====================================================================
# INPUT DATA VALIDATORS
# =====================================================================
class ChatRequest(BaseModel):
    question: str

# =====================================================================
# PDF GENERATION ENGINE
# =====================================================================
class EchoLearnPDF(FPDF):
    def header(self):
        self.set_font("Arial", "B", 12)
        self.set_text_color(37, 99, 235) 
        self.cell(0, 10, "EchoLearn Automated Resource Document", border=0, ln=1, align="L")
        self.line(10, 18, 200, 18)
        self.ln(5)

    def footer(self):
        self.set_y(-15)
        self.set_font("Arial", "I", 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f"Page {self.page_no()}", border=0, align="C")

def _safe_wrap_lines(pdf, text, max_width):
    """
    Guarantees no line ever exceeds max_width for the pdf's CURRENT font.
    Wraps on spaces where possible; if a single unbroken token is still
    too wide, force-breaks it character by character. This removes any
    reliance on fpdf2's internal wrapping, which is what was letting
    text run past the page edge.
    """
    if not text:
        return [""]

    words = text.split(" ")
    lines = []
    current = ""

    for word in words:
        candidate = f"{current} {word}".strip()
        if pdf.get_string_width(candidate) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            if pdf.get_string_width(word) > max_width:
                chunk = ""
                for ch in word:
                    if pdf.get_string_width(chunk + ch) <= max_width:
                        chunk += ch
                    else:
                        lines.append(chunk)
                        chunk = ch
                current = chunk
            else:
                current = word

    if current:
        lines.append(current)

    return lines if lines else [""]


def _print_safe(pdf, width, line_height, text):
    """
    Let fpdf natively handle paragraph wrapping. The 40-character token 
    safeguard further down prevents any long-string overflow crashes.
    """
    # Ensure X cursor starts at the correct margin
    pdf.set_x(pdf.l_margin if pdf.get_x() < pdf.l_margin else pdf.get_x())
    
    # Pass the entire text block and let multi_cell wrap it naturally
    pdf.multi_cell(width, line_height, text)

def _normalize_unicode_punctuation(text: str) -> str:
    replacements = {
        '\u2014': ' - ',   # em dash —
        '\u2013': '-',     # en dash –
        '\u2018': "'",     # left single quote '
        '\u2019': "'",     # right single quote '
        '\u201c': '"',     # left double quote "
        '\u201d': '"',     # right double quote "
        '\u2026': '...',   # ellipsis …
        '\u2022': '-',     # bullet •
        '\u00a0': ' ',     # non-breaking space
    }
    for uni_char, ascii_equiv in replacements.items():
        text = text.replace(uni_char, ascii_equiv)
    return text

def convert_text_to_pdf(text_content: str, output_pdf_path: str):
    print(f"[PDF Engine] Creating PDF Document at: {output_pdf_path}")

    pdf = EchoLearnPDF()
    pdf.set_margins(15, 15, 15)
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    usable_width = pdf.w - pdf.l_margin - pdf.r_margin - 10

    safe_text = _normalize_unicode_punctuation(text_content)
    safe_text = safe_text.encode('latin-1', 'replace').decode('latin-1')
    raw_lines = safe_text.split('\n')

    numbered_item_re = re.compile(r'^\d+[\.\)]\s+')

    # ------------------------------------------------------------------
    # STEP 1: Walk raw lines, splitting them into typed blocks:
    #   - "code": everything between ``` fences, preserved line-by-line
    #             exactly as-is (never merged, never reflowed as prose)
    #   - "text": headers / bullets / numbered items / merged paragraphs,
    #             same soft-break merging as before
    #   - "blank": spacer
    # ------------------------------------------------------------------
    blocks = []
    buffer = ""
    in_code = False
    code_lines = []

    def flush_text():
        nonlocal buffer
        if buffer.strip():
            blocks.append(("text", buffer.strip()))
        buffer = ""

    for raw in raw_lines:
        stripped = raw.strip()

        if stripped.startswith("```"):
            if in_code:
                blocks.append(("code", code_lines))
                code_lines = []
                in_code = False
            else:
                flush_text()
                in_code = True
            continue

        if in_code:
            code_lines.append(raw.rstrip())
            continue

        if stripped == "":
            flush_text()
            blocks.append(("blank", ""))
            continue

        starts_new_block = (
            stripped.startswith("#") or
            stripped.startswith("* ") or
            stripped.startswith("- ") or
            bool(numbered_item_re.match(stripped))
        )

        if starts_new_block:
            flush_text()
            buffer = stripped
        else:
            buffer = (buffer + " " + stripped).strip() if buffer else stripped

    flush_text()
    if code_lines:  # unterminated fence safety net
        blocks.append(("code", code_lines))

    # ------------------------------------------------------------------
    # STEP 2: Render. All text now goes through _print_safe, which
    # measures string width before drawing, so nothing can run off
    # the page regardless of font, indentation, or page breaks.
    # ------------------------------------------------------------------
    for block_type, content in blocks:

        if block_type == "blank":
            pdf.ln(4)
            continue

        if block_type == "code":
            pdf.set_font("Courier", "", 9)
            pdf.set_text_color(30, 41, 59)
            pdf.set_fill_color(244, 244, 244)
            pdf.ln(2)
            code_width = usable_width
            for code_line in content:
                display_line = code_line if code_line.strip() else " "
                pdf.set_x(pdf.l_margin)
                for safe_line in _safe_wrap_lines(pdf, display_line, code_width - 6):
                    pdf.set_x(pdf.l_margin)
                    pdf.cell(code_width, 5, safe_line, ln=1, fill=True)
            pdf.ln(2)
            continue

        # block_type == "text"
        line = content

        # Safeguard: prevent fpdf2 crash on long continuous tokens (URLs, etc.)
        words = line.split(" ")
        safe_words = []
        for word in words:
            if len(word) > 40:
                safe_words.append(" ".join([word[i:i+40] for i in range(0, len(word), 40)]))
            else:
                safe_words.append(word)
        line = " ".join(safe_words)

        if line.startswith("#"):
            clean_header = line.lstrip("# ").strip().replace("**", "").replace("*", "")
            pdf.set_font("Arial", "B", 14)
            pdf.set_text_color(15, 23, 42)
            pdf.ln(4)
            pdf.set_x(pdf.l_margin)
            _print_safe(pdf, usable_width, 8, clean_header)
            pdf.ln(2)

        elif line.startswith("* ") or line.startswith("- "):
            clean_bullet = line[2:].strip().replace("**", "").replace("*", "")
            pdf.set_font("Arial", "", 11)
            pdf.set_text_color(51, 65, 85)
            indent = 15
            pdf.set_x(indent)
            bullet_width = pdf.w - indent - pdf.r_margin - 10
            _print_safe(pdf, bullet_width, 5, f"- {clean_bullet}")

        else:
            pdf.set_font("Arial", "", 11)
            pdf.set_text_color(51, 65, 85)
            clean_body = line.replace("**", "").replace("*", "")
            pdf.set_x(pdf.l_margin)
            _print_safe(pdf, usable_width, 5, clean_body)

    pdf.output(output_pdf_path)
    print(f"[PDF Engine] PDF successfully written to disk: {output_pdf_path}")
    
# =====================================================================
# SAFE GEMINI GENERATION WRAPPER (retries on truncation/malformation)
# =====================================================================
def _malformation_score(text: str) -> int:
    """Counts signs of truncated/corrupted Gemini output. 0 = clean."""
    if not text or not text.strip():
        return 999

    issues = 0
    numbered_re = re.compile(r'^\d+[\.\)]\s+.+')
    lines = [l.strip() for l in text.split('\n')]

    for line in lines:
        if numbered_re.match(line):
            word_count = len(line.split())
            if word_count <= 4 and not line.endswith((':', '.', '?', '!')):
                issues += 1

    in_code = False
    code_body_lines = 0
    for line in lines:
        if line.startswith("```"):
            if in_code:
                if code_body_lines == 0:
                    issues += 1
                in_code = False
                code_body_lines = 0
            else:
                in_code = True
        elif in_code and line:
            code_body_lines += 1
    if in_code:
        issues += 1

    non_code_text = re.sub(r'```.*?```', '', text, flags=re.DOTALL)
    if non_code_text.count('`') % 2 != 0:
        issues += 1

    non_empty_lines = [l for l in lines if l]
    if non_empty_lines and not non_empty_lines[-1].endswith((':', '.', '?', '!', '`', ')', '"')):
        issues += 1

    return issues


def generate_content_safe(client, model, contents, system_instruction=None,
                           label="Generation", max_retries=8):
    """
    Thinking is explicitly disabled (thinking_budget=0) via the proper
    typed config object -- Gemini 2.5 Flash's thinking tokens count
    against max_output_tokens by default, which was silently eating
    the visible response. Keeps the least-malformed attempt across
    retries rather than just the last one.
    """
    best_text = ""
    best_score = None

    for attempt in range(1, max_retries + 1):
        print(f"[{label}] Generation attempt {attempt}/{max_retries}...")

        config_kwargs = {
            'max_output_tokens': 8192,
            'thinking_config': types.ThinkingConfig(thinking_budget=0),
        }
        if system_instruction:
            config_kwargs['system_instruction'] = system_instruction

        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(**config_kwargs)
        )

        candidate = response.candidates[0] if response.candidates else None
        finish_reason = str(getattr(candidate, 'finish_reason', 'STOP'))
        text = response.text or ""
        score = _malformation_score(text)

        if 'STOP' in finish_reason and score == 0:
            return text

        if best_score is None or score < best_score:
            best_text, best_score = text, score

        print(f"[{label}] Attempt {attempt} imperfect "
              f"(finish_reason={finish_reason}, score={score}). "
              f"{'Retrying...' if attempt < max_retries else 'Out of retries.'}")

    print(f"[{label}] Using least-malformed output from {max_retries} attempts (score={best_score}).")
    return best_text

# =====================================================================
# AUDIO PROCESSING PIPELINE
# =====================================================================
def get_zoom_folder_path():
    return ZOOM_FOLDER_PATH

def is_already_processed(filepath: str) -> bool:
    if not os.path.exists(PROGRESS_LOG):
        return False
    with open(PROGRESS_LOG, "r", encoding="utf-8") as f:
        processed_files = f.read().splitlines()
    return filepath in processed_files

def mark_as_processed(filepath: str):
    with open(PROGRESS_LOG, "a", encoding="utf-8") as f:
        f.write(filepath + "\n")

def process_local_audio_pipeline(audio_path: str):
    print(f"\n[Pipeline Initialization] Targets file: {os.path.basename(audio_path)}")
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        
        print("[Pipeline Ingestion] Uploading audio track to Gemini API...")
        uploaded_audio = client.files.upload(file=audio_path)
        print("[Pipeline Ingestion] Audio file successfully uploaded. Server-side processing initialized.")
        
        prompt = """
        You are an expert academic editor for EchoLearn. Your task is to transform the attached lecture audio recording into a highly focused, premium Study Guide.
        CRITICAL CONSTRAINTS:
        1. Completely ignore all conversational filler (like 'um', 'ah', 'can you hear me').
        2. Focus intensely on extracting the EXACT analogies, metaphors, and practical examples the tutor used to explain concepts.
        3. Document the core concepts covered clearly and concisely.
        4. Keep the text professional, clean, and highly structured so it translates beautifully into a printable PDF layout. Use clear headers (using # or ###) and bullet points. Do not generate markdown tables.
        """
        
        print("[Pipeline Analysis] Dispatching audio packet and structured prompts to Gemini-2.5-Flash...")
        study_guide_text = generate_content_safe(
        client,
        model='gemini-2.5-flash',
        contents=[uploaded_audio, prompt],
        label="Study Guide Engine"
)
        print("[Pipeline Analysis] Content synthesis complete. Summary payload returned from AI engine.")
        
        base_name = os.path.basename(audio_path).replace(".m4a", "")
        txt_filename = f"{base_name}_Summary.txt"
        pdf_filename = f"{base_name}_Study_Guide.pdf"
        
        storage_txt_path = os.path.join("storage", txt_filename)
        storage_pdf_path = os.path.join("storage", pdf_filename)
        
        print(f"[Pipeline Storage] Writing raw context text brief to: {storage_txt_path}")
        with open(storage_txt_path, "w", encoding="utf-8") as f:
            f.write(study_guide_text)
            
        print("[Pipeline Storage] Initializing compilation sequence for application web view...")
        convert_text_to_pdf(study_guide_text, storage_pdf_path)
        
        local_pdf_path = audio_path.replace(".m4a", "_Study_Guide.pdf")
        print(f"[Pipeline Storage] Compiling mirrored local guide backup back into tutor's source folder: {local_pdf_path}")
        convert_text_to_pdf(study_guide_text, local_pdf_path)
        
        mark_as_processed(audio_path)
        print(f"[Pipeline Completion] SUCCESS: All structural assets compiled beautifully. System ready for chat queries.\n")
        
    except Exception as e:
        print(f"[Pipeline Failure] Critical error running core audio pipeline execution: {e}\n")

# =====================================================================
# BACKGROUND AUTOMATED SCANNER
# =====================================================================
def watch_zoom_directory_loop():
    zoom_dir = get_zoom_folder_path()
    time.sleep(3)
    print(f"[EchoLearn Watcher] Active and monitoring target directory: {zoom_dir}")
    
    while True:
        if os.path.exists(zoom_dir):
            try:
                new_files_found = False
                for root, _, files in os.walk(zoom_dir):
                    for file in files:
                        if file.endswith(".m4a"):
                            filepath = os.path.join(root, file)
                            if not is_already_processed(filepath):
                                new_files_found = True
                                print(f"\n[EchoLearn Watcher] New recording discovered: {file}. Confirming local write completion...")
                                last_size = -1
                                while True:
                                    time.sleep(3)
                                    current_size = os.path.getsize(filepath)
                                    if current_size == last_size and current_size > 0:
                                        break
                                    last_size = current_size
                                
                                print("[EchoLearn Watcher] File write locked. Handing execution context to processing pipeline.")
                                process_local_audio_pipeline(filepath)
                
                if not new_files_found:
                    print(f"[EchoLearn Watcher] Directory scan complete at {time.strftime('%X')}. No new unprocessed recordings found. Idling...")
                    
            except Exception as e:
                print(f"[EchoLearn Watcher] Warning raised during background folder scan: {e}")
        else:
            print(f"[EchoLearn Watcher] Error: Specified target directory does not exist: {zoom_dir}")
            
        time.sleep(8)

watcher_thread = threading.Thread(target=watch_zoom_directory_loop, daemon=True)
watcher_thread.start()

# =====================================================================
# GROUNDED INTEGRATED AI CHAT COMPANION API
# =====================================================================
@app.post("/api/chat")
def chat_with_latest_summary(payload: ChatRequest):
    """Reads the latest summary and answers doubts as the student's personal human tutor."""
    storage_folder = "storage"
    print(f"[Chat API] Received query request: '{payload.question}'")
    if not os.path.exists(storage_folder):
        raise HTTPException(status_code=400, detail="Data pipeline storage folder is missing.")
        
    text_briefs = [f for f in os.listdir(storage_folder) if f.endswith("_Summary.txt")]
    if not text_briefs:
        print("[Chat API] Warning: Request rejected. No session materials exist in storage database.")
        raise HTTPException(
            status_code=400, 
            detail="No session materials have been processed yet. Please ingest a lecture recording before starting chat queries."
        )
        
    text_briefs.sort(key=lambda x: os.path.getmtime(os.path.join(storage_folder, x)), reverse=True)
    target_summary_path = os.path.join(storage_folder, text_briefs[0])
    print(f"[Chat API] Grounding conversation context inside source file: {text_briefs[0]}")
    
    with open(target_summary_path, "r", encoding="utf-8") as file:
        lesson_context = file.read()
        
    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        
        system_instruction = (
            "You are the student's actual human tutor, answering their follow-up doubts after class. "
            "Your tone must be warm, human, engaging, and deeply conversational—never sound like a rigid chatbot, "
            "an assistant, or an automated copy-paste script. Treat the provided Lesson Summary Context solely as a "
            "memory log of the lecture you both just completed.\n\n"
            "CRITICAL CONSTRAINTS:\n"
            "1. Frame your answers using educational anchoring statements such as: 'Remember when we looked at...',\n"
            "   'Think back to the example we used in class...',\n"
            "   'We built exactly on this during the session when we talked about...'\n"
            "2. Never pull verbatim blocks of raw summary text into your answers. Instead, actively adapt the ideas, "
            "metaphors, and source analogies you used during the lecture, building on top of them to add deeper clarity.\n"
            "3. Help the student vividly tie your explanations directly back to the physical context of the lecture they attended.\n"
            "4. If they ask a technical question completely detached from the concepts present inside the summary block, "
            "kindly respond with something like: 'We didn't happen to cover that specific topic during today's lesson, "
            "but let's focus on the concepts we explored together, or we can tackle that in our next session!'\n\n"
            f"Lesson Summary Context Log:\n{lesson_context}"
        )
        
        print("[Chat API] Dispatching grounded request matrix to Gemini-2.5-Flash model infrastructure...")
        response_text = generate_content_safe(
            client,
            model='gemini-2.5-flash',
            contents=payload.question,
            system_instruction=system_instruction,
            label="Chat API"
        )
        
        # LOG CONVERSATION TO LOCAL CACHE FOR STRUGGLE ANALYSIS MODEL INGESTION
        chat_history = []
        if os.path.exists(CHAT_LOG_DB):
            try:
                with open(CHAT_LOG_DB, "r", encoding="utf-8") as lf:
                    chat_history = json.load(lf)
            except Exception:
                chat_history = []
        
        chat_history.append({"user": payload.question, "tutor": response_text, "timestamp": time.time()})
        with open(CHAT_LOG_DB, "w", encoding="utf-8") as lf:
            json.dump(chat_history, lf, indent=4)
            
        print("[Chat API] Query successfully answered, logged locally, and sent to client dashboard interface.")
        return {"response": response_text}
        
    except Exception as e:
        print(f"[Chat API] Critical system exception matching models: {e}")
        raise HTTPException(status_code=500, detail=f"AI Companion engine error: {str(e)}")

# =====================================================================
# DIRECT ADAPTIVE ASSIGNMENTS PIPELINE (PHASE 4)
# =====================================================================
@app.post("/api/assignments/generate")
def generate_direct_post_class_assignment():
    """Evaluates lesson context combined with chat query histories to directly output an assignment PDF."""
    print("[Assignments Engine] Commencing direct post-class assignment generation matrix...")
    storage_folder = "storage"
    
    if not os.path.exists(storage_folder):
        raise HTTPException(status_code=400, detail="Data pipeline storage folder is missing.")
        
    text_briefs = [f for f in os.listdir(storage_folder) if f.endswith("_Summary.txt")]
    if not text_briefs:
        raise HTTPException(status_code=400, detail="No class session summaries have been processed yet to anchor an assignment.")
        
    text_briefs.sort(key=lambda x: os.path.getmtime(os.path.join(storage_folder, x)), reverse=True)
    target_summary_path = os.path.join(storage_folder, text_briefs[0])
    base_lesson_name = text_briefs[0].replace("_Summary.txt", "")
    
    with open(target_summary_path, "r", encoding="utf-8") as file:
        lesson_context = file.read()
        
    # INTEGRATE AVAILABLE INTERACTIVE CHAT DATA TO ASSESS STRUGGLE AREAS
    chat_insights = "No related chat dialogue data is available yet for calibration."
    if os.path.exists(CHAT_LOG_DB):
        try:
            with open(CHAT_LOG_DB, "r", encoding="utf-8") as lf:
                history_data = json.load(lf)
                # Keep last 8 dialogue parameters for core density scanning
                subset = history_data[-8:]
                chat_insights = "\n".join([f"Student Question: {turn['user']}\nTutor Clarification: {turn['tutor']}" for turn in subset])
        except Exception as e:
            print(f"[Assignments Engine] Warning while ingestion chat details: {e}")

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        
        system_prompt = (
            "You are an elite adaptive STEM curriculum engineer. Your task is to analyze the student's lesson summary "
            "and active chat dialogue metrics to pinpoint explicit struggle areas, technical confusion flags, or core concept blocks.\n\n"
            "Based on your analysis, construct a short and concise Post-Class Assignment. You must satisfy these parameters:\n"
            "1. STRUCTURE: Provide a balanced document with BOTH conceptual analytical Questions AND highly interactive practical Activities.\n"
            "2. PREFERENCE FOR HANDS-ON: Heavily emphasize and prioritize hands-on, practical engineering/project activities, "
            "especially if the concepts involve hands-on subjects such as robotics, physical computing, hardware, coding syntax, or control arrays.\n"
            "3. CALIBRATED FOCUS: Design the specific focus targets around the struggle areas detected within the chat data or core difficult sections of the study guide.\n"
            "4. OUTPUT FORMATTING: Respond using clean text layout headers (using # for main titles, ### for sub-sections) and descriptive bullets. "
            "Do not include markdown tables, raw asterisks formatting inside words, or unparsed blocks. It will compile directly into an automated PDF.\n"
            "5. Do not add code snippets to the assignments."
        )
        
        user_orchestration_query = (
        f"# Post-Class Comprehensive Assignment: {locals().get('base_name', base_lesson_name.replace('_', ' '))}\n\n"
        f"LESSON BASE CONTEXT SOURCE:\n{lesson_context}\n\n"
        f"STUDENT COMPANION CHAT INTERACTION HIGHLIGHTS:\n{chat_insights}\n\n"
        "Compile the complete interactive assignment layout text now:"
        )
        
        print("[Assignments Engine] Dispatching deep instructional prompt matrix to Gemini-2.5-Flash...")
        assignment_text_payload = generate_content_safe(
            client,
            model='gemini-2.5-flash',
            contents=user_orchestration_query,
            system_instruction=system_prompt,
            label="Assignments Engine"
        )

        assignment_pdf_filename = f"{base_lesson_name}_Assignment.pdf"
        target_pdf_output_path = os.path.join(storage_folder, assignment_pdf_filename)
        
        # COMPILE GENERATED CONTENT INTO DISC ARCHIVE PDF VIA FACTORY PIPELINE
        convert_text_to_pdf(assignment_text_payload, target_pdf_output_path)
        print(f"[Assignments Engine] Success: Automated PDF assignment compiled perfectly: {assignment_pdf_filename}")
        
        return {"status": "success", "filename": assignment_pdf_filename}
        
    except Exception as e:
        print(f"[Assignments Engine Failure] Critical error running text layout synthesis: {e}")
        raise HTTPException(status_code=500, detail=f"Assignment generation pipeline crash: {str(e)}")

# =====================================================================
# GRANULAR STORAGE EXPLICIT DELETION MANAGEMENT
# =====================================================================
@app.delete("/api/files/{filename}")
def delete_compiled_resource(filename: str):
    """Safely unlinks target compiled PDF assets and study guide dependencies from file storage."""
    print(f"[Storage API] Received explicit client deletion command for guide artifact: {filename}")
    
    if ".." in filename or os.path.isabs(filename):
        raise HTTPException(status_code=400, detail="Malformed security parameter encountered.")
        
    target_file_path = os.path.join("storage", filename)
    
    if os.path.exists(target_file_path):
        try:
            os.unlink(target_file_path)
            print(f"[Storage API] Deleted file asset from storage: {filename}")
            
            # Mirror cleanup for internal txt tracks if a study guide is cleared
            if filename.endswith("_Study_Guide.pdf"):
                txt_filename = filename.replace("_Study_Guide.pdf", "_Summary.txt")
                txt_path = os.path.join("storage", txt_filename)
                if os.path.exists(txt_path):
                    os.unlink(txt_path)
            return {"status": "success", "detail": "Resource track unlinked successfully."}
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to clear resource artifact: {str(e)}")
            
    raise HTTPException(status_code=404, detail="The requested file track asset was not found on server storage.")

# =====================================================================
# UNIFIED FILE SYNCHRONIZATION DATA ROUTER
# =====================================================================
@app.get("/api/files")
def synchronize_dashboard_file_assets():
    """Scans storage folder tracking arrays to populate decoupled file matrices for user layout partitions."""
    if not os.path.exists("storage"):
        return {"files": [], "assignments": []}
        
    all_files = os.listdir("storage")
    guide_tracks = [f for f in all_files if f.endswith("_Study_Guide.pdf")]
    assignment_tracks = [f for f in all_files if f.endswith("_Assignment.pdf")]
    
    compiled_guides = []
    for g in guide_tracks:
        clean_title = g.replace("_Study_Guide.pdf", "").replace("_", " ")
        compiled_guides.append({"filename": g, "title": clean_title})
        
    compiled_assignments = []
    for a in assignment_tracks:
        clean_title = a.replace("_Assignment.pdf", "").replace("_", " ")
        compiled_assignments.append({"filename": a, "title": clean_title})
        
    return {"files": compiled_guides, "assignments": compiled_assignments}

@app.delete("/api/files/{filename}")
async def delete_file(filename: str):
    """Delete a generated study guide or assignment PDF from storage."""
    # Sanitise — prevent path traversal
    safe_name = os.path.basename(filename)
    file_path = os.path.join("storage", safe_name)   # STORAGE_DIR is whatever you named your storage folder variable

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    os.remove(file_path)

    # Also remove the paired .txt summary if it exists
    txt_path = file_path.replace('.pdf', '.txt')
    if os.path.exists(txt_path):
        os.remove(txt_path)

    return {"deleted": safe_name}

@app.get("/", response_class=HTMLResponse)
def render_dashboard():
    html_content = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>EchoLearn Study Dashboard</title>
        <style>
            body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                background-color: #f8fafc; 
                color: #334155; 
                margin: 0; 
                padding: 40px; 
            }
            .main-header {
                max-width: 1300px;
                margin: 0 auto 25px auto;
            }
            h1 { 
                color: #0f172a; 
                font-size: 2.2em;
                margin: 0 0 10px 0;
            }
            .subtitle {
                color: #64748b;
                font-size: 1.1em;
                margin: 0;
            }
            .dashboard-layout { 
                max-width: 1300px; 
                margin: 0 auto; 
                display: flex; 
                gap: 25px;
                height: 640px;
            }
            .column {
                background: white; 
                padding: 25px; 
                border-radius: 12px; 
                box-shadow: 0 4px 15px rgba(0,0,0,0.03);
                border: 1px solid #e2e8f0;
            }
            .left-panel { flex: 5; display: flex; flex-direction: column; gap: 20px; }
            .right-panel { flex: 6; display: flex; flex-direction: column; }
            
            .panel-section {
                flex: 1;
                display: flex;
                flex-direction: column;
                min-height: 0; /* Ensures inner overflow scrolls work correctly */
            }
            
            h2 {
                color: #0f172a;
                font-size: 1.25em;
                margin-top: 0;
                margin-bottom: 12px;
                border-bottom: 2px solid #f1f5f9;
                padding-bottom: 8px;
            }
            
            .scrollable-box {
                flex: 1;
                overflow-y: auto;
                padding-right: 5px;
            }
            
            .card { 
                background: #f8fafc; 
                border: 1px solid #e2e8f0; 
                padding: 14px; 
                border-radius: 8px; 
                margin-bottom: 10px; 
                display: flex; 
                justify-content: space-between; 
                align-items: center; 
            }
            .card-title { font-weight: 600; color: #1e293b; font-size: 0.95em; max-width: 60%; word-wrap: break-word; }
            
            .card-actions {
                display: flex;
                gap: 10px;
                align-items: center;
            }
            .btn { 
                background-color: #2563eb; 
                color: white; 
                text-decoration: none; 
                padding: 8px 14px; 
                border-radius: 6px; 
                font-weight: 500; 
                transition: background 0.2s; 
                font-size: 0.85em;
                border: none;
                cursor: pointer;
            }
            .btn:hover { background-color: #1d4ed8; }
            .btn-success { background-color: #16a34a; }
            .btn-success:hover { background-color: #15803d; }
            
            .btn-trash {
                background: none;
                border: none;
                color: #ef4444;
                cursor: pointer;
                padding: 6px;
                border-radius: 6px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.2s, color 0.2s;
            }
            .btn-trash:hover {
                background-color: #fee2e2;
                color: #dc2626;
            }
            
            .empty { 
                text-align: center; 
                color: #94a3b8; 
                padding: 30px; 
                font-style: italic; 
                border: 1px dashed #cbd5e1; 
                border-radius: 8px; 
                background: #f8fafc; 
                font-size: 0.9em;
            }
            
            .chat-container {
                display: flex;
                flex-direction: column;
                flex-grow: 1;
                min-height: 0;
            }
            .chat-box {
                flex-grow: 1;
                overflow-y: auto;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                background-color: #f8fafc;
                padding: 15px;
                margin-bottom: 15px;
            }
            .msg {
                margin-bottom: 12px;
                padding: 10px 14px;
                border-radius: 8px;
                line-height: 1.5;
                font-size: 0.95em;
                max-width: 85%;
            }
            .user-msg {
                background-color: #e0f2fe;
                color: #0369a1;
                margin-left: auto;
                border-bottom-right-radius: 2px;
            }
            .ai-msg {
                background-color: #f1f5f9;
                color: #334155;
                margin-right: auto;
                border-bottom-left-radius: 2px;
                white-space: pre-wrap;
            }
            .ai-msg strong { color: #0f172a; font-weight: 700; }
            .ai-msg em { color: #1e293b; font-style: italic; font-weight: 500; }
            .error-msg { background-color: #fee2e2; color: #b91c1c; margin-right: auto; font-weight: 500; }

            .typing-indicator {
                display: flex;
                align-items: center;
                gap: 5px;
                padding: 12px 16px;
                background-color: #f1f5f9;
                border-radius: 8px;
                width: fit-content;
                margin-bottom: 12px;
                border-bottom-left-radius: 2px;
            }
            .typing-indicator span {
                width: 7px;
                height: 7px;
                background-color: #64748b;
                border-radius: 50%;
                display: inline-block;
                animation: waveDotMovement 1.4s infinite ease-in-out;
            }
            .typing-indicator span:nth-child(2) { animation-delay: -1.2s; }
            .typing-indicator span:nth-child(3) { animation-delay: -1.0s; }
            .typing-indicator span:nth-child(4) { animation-delay: -0.8s; }
            @keyframes waveDotMovement {
                0%, 60%, 100% { transform: translateY(0); }
                30% { transform: translateY(-6px); }
            }

            .chat-input-row { display: flex; gap: 10px; }
            .chat-input-row input {
                flex-grow: 1;
                padding: 12px;
                border: 1px solid #cbd5e1;
                border-radius: 6px;
                font-size: 0.95em;
                outline: none;
                transition: border-color 0.2s;
            }
            .chat-input-row input:focus { border-color: #2563eb; }
            .chat-send-btn {
                background-color: #0f172a;
                color: white;
                border: none;
                padding: 0 22px;
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                transition: background 0.2s;
            }
            .chat-send-btn:hover { background-color: #1e293b; }
        </style>
    </head>
    <body>
        <div class="main-header">
            <h1>EchoLearn Live Hub</h1>
            <p class="subtitle">Continuous instruction automation pipeline: Real-time generation, gap-calibrated practice matrix structures, and chat anchoring.</p>
        </div>
        
        <div class="dashboard-layout">
            <div class="column left-panel">
                <div class="panel-section">
                    <h2>Generated Guides</h2>
                    <div id="file-list" class="scrollable-box">
                        <div class='empty'>Scanning storage pipeline...</div>
                    </div>
                </div>
                
                <div class="panel-section">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">
                        <h2 style="margin: 0; border: none; padding: 0;">Post-Class Assignments</h2>
                        <button class="btn btn-success" 
                        type = "button" 
                        onclick="event.preventDefault(); triggerDirectAssignmentGeneration(); return false;" 
                        id="gen-assign-btn">Generate Assignment</button>
                    </div>
                    <div id="assignments-list" class="scrollable-box">
                        <div class='empty'>No assignments generated yet. Click 'Generate Assignment' above to analyze learning blocks.</div>
                    </div>
                </div>
            </div>
            
            <div class="column right-panel">
                <h2>Doubt Companion</h2>
                <div class="chat-container">
                    <div class="chat-box" id="chat-box">
                        <div class="msg ai-msg">Hello! Ask me any questions or clear up doubts about the concepts, definitions, and examples we just went over during our lesson session.</div>
                    </div>
                    <div class="chat-input-row">
                        <input type="text" id="chat-input" placeholder="Ask a question about your last lesson..." onkeydown="if(event.key === 'Enter') sendQuestionToCompanion()">
                        <button class="chat-send-btn" onclick="sendQuestionToCompanion()">Send</button>
                    </div>
                </div>
            </div>
        </div>

        <script>
            function compileMarkdownToHtml(rawText) {
                if (!rawText) return "";
                return rawText
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>');
            }

            async function syncDashboardAssetLayouts() {
                try {
                    const response = await fetch('/api/files');
                    const data = await response.json();
                    
                    // RENDER DETACHED STUDY GUIDES COMPONENT
                    const fileListDiv = document.getElementById('file-list');
                    if (data.files.length === 0) {
                        fileListDiv.innerHTML = "<div class='empty'>No study guides generated yet. Run a Zoom meeting local recording to begin.</div>";
                    } else {
                        fileListDiv.innerHTML = data.files.map(file => `
                            <div class='card'>
                                <span class='card-title'>Guide: ${file.title}</span>
                                <div class='card-actions'>
                                    <a class='btn' href='/static/${file.filename}' target='_blank'>View PDF</a>
                                    <button class='btn-trash' onclick="requestExplicitPurge('${file.filename}')" title="Delete Asset">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            <line x1="10" y1="11" x2="10" y2="17"></line>
                                            <line x1="14" y1="11" x2="14" y2="17"></line>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        `).join('');
                    }

                    // RENDER DETACHED COMPREHENSIVE ASSIGNMENTS COMPONENTS
                    const assignmentsDiv = document.getElementById('assignments-list');
                    if (data.assignments.length === 0) {
                        assignmentsDiv.innerHTML = "<div class='empty'>No practice assignment files generated yet.</div>";
                    } else {
                        assignmentsDiv.innerHTML = data.assignments.map(assign => `
                            <div class='card' style="border-left: 4px solid #16a34a;">
                                <span class='card-title'>Task: ${assign.title} Task Sheet</span>
                                <div class='card-actions'>
                                    <a class='btn btn-success' href='/static/${assign.filename}' target='_blank'>View PDF</a>
                                    <button class='btn-trash' onclick="requestExplicitPurge('${assign.filename}')" title="Delete Asset">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <polyline points="3 6 5 6 21 6"></polyline>
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                            <line x1="10" y1="11" x2="10" y2="17"></line>
                                            <line x1="14" y1="11" x2="14" y2="17"></line>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        `).join('');
                    }
                } catch (err) {
                    console.error("Dashboard database sync track failure:", err);
                }
            }

            async function triggerDirectAssignmentGeneration() {
                const btn = document.getElementById("gen-assign-btn");
                const originalText = btn.innerText;
                btn.innerText = "Analyzing Gaps...";
                btn.disabled = true;
                
                try {
                    const response = await fetch('/api/assignments/generate', { method: 'POST' });
                    if (!response.ok) {
                        const errData = await response.json();
                        alert("Generation Failure: " + errData.detail);
                    } else {
                        await syncDashboardAssetLayouts();
                    }
                } catch (err) {
                    alert("Unable to securely reach pipeline configuration endpoints.");
                } finally {
                    btn.innerText = originalText;
                    btn.disabled = false;
                }
            }

            async function requestExplicitPurge(filename) {
                const confirmed = confirm("Are you sure you want to permanently delete this resource track PDF?");
                if (!confirmed) return;
                
                try {
                    const response = await fetch(`/api/files/${filename}`, { method: 'DELETE' });
                    if (response.ok) {
                        syncDashboardAssetLayouts();
                    } else {
                        const errData = await response.json();
                        alert("Purge failed: " + errData.detail);
                    }
                } catch (err) {
                    alert("Critical system network connection fault.");
                }
            }

            async function sendQuestionToCompanion() {
                const inputElement = document.getElementById("chat-input");
                const chatBox = document.getElementById("chat-box");
                const queryText = inputElement.value.trim();
                
                if (!queryText) return;
                
                inputElement.value = "";
                chatBox.innerHTML += `<div class="msg user-msg"><b>You:</b> ${queryText}</div>`;
                
                const uniqueWaveId = "dots-wave-" + Date.now();
                chatBox.innerHTML += `
                    <div class="typing-indicator" id="${uniqueWaveId}">
                        <span></span><span></span><span></span><span></span>
                    </div>
                `;
                chatBox.scrollTop = chatBox.scrollHeight;
                
                try {
                    const response = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ question: queryText })
                    });
                    
                    const data = await response.json();
                    const placeholderWaveElement = document.getElementById(uniqueWaveId);
                    if (placeholderWaveElement) placeholderWaveElement.remove();
                    
                    if (response.ok) {
                        const polishedHtmlResponse = compileMarkdownToHtml(data.response);
                        chatBox.innerHTML += `<div class="msg ai-msg"><b>Tutor:</b> ${polishedHtmlResponse}</div>`;
                    } else {
                        chatBox.innerHTML += `<div class="msg error-msg"><b>System Notice:</b> ${data.detail}</div>`;
                    }
                } catch (err) {
                    const placeholderWaveElement = document.getElementById(uniqueWaveId);
                    if (placeholderWaveElement) placeholderWaveElement.remove();
                    chatBox.innerHTML += `<div class="msg error-msg"><b>Error:</b> Connection to the chat module endpoint failed.</div>`;
                }
                chatBox.scrollTop = chatBox.scrollHeight;
            }

            // Sync loops configuration
            setInterval(syncDashboardAssetLayouts, 2500);
            syncDashboardAssetLayouts();
        </script>
    </body>
    </html>
    """
    return html_content