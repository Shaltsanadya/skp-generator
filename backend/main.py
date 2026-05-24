from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from docxtpl import DocxTemplate
import io
import os
import subprocess
import tempfile
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="SKP Generator API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

TEMPLATES = {
    "general": os.path.join(BASE_DIR, "templates", "SKP_General_TEMPLATE.docx"),
    "event":   os.path.join(BASE_DIR, "templates", "SKP_Event_TEMPLATE.docx"),
    "listing": os.path.join(BASE_DIR, "templates", "SKP_Listing_TEMPLATE.docx"),
    "rental":  os.path.join(BASE_DIR, "templates", "SKP_Rental_TEMPLATE.docx"),
}

# LibreOffice possible paths (Windows + Linux)
LO_CANDIDATES = [
    "libreoffice",
    "soffice",
    r"C:\Program Files\LibreOffice\program\soffice.exe",
    r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
]


def convert_docx_to_pdf(docx_path: str) -> bytes:
    """Convert a DOCX file to PDF bytes.
    Tries docx2pdf (Word on Windows) first, then LibreOffice headless.
    """
    pdf_path = os.path.splitext(docx_path)[0] + ".pdf"

    # ── Option 1: docx2pdf (uses Word COM on Windows) ──────────────
    try:
        from docx2pdf import convert as d2p
        d2p(docx_path, pdf_path)
        if os.path.exists(pdf_path):
            with open(pdf_path, "rb") as f:
                return f.read()
    except Exception as e:
        logger.warning(f"docx2pdf failed ({e}), trying LibreOffice...")

    # ── Option 2: LibreOffice headless ─────────────────────────────
    out_dir = os.path.dirname(docx_path)
    for lo in LO_CANDIDATES:
        try:
            result = subprocess.run(
                [lo, "--headless", "--convert-to", "pdf", "--outdir", out_dir, docx_path],
                capture_output=True,
                timeout=60,
            )
            if result.returncode == 0 and os.path.exists(pdf_path):
                with open(pdf_path, "rb") as f:
                    return f.read()
        except FileNotFoundError:
            continue
        except Exception as e:
            logger.warning(f"LibreOffice ({lo}) failed: {e}")

    raise RuntimeError(
        "Konversi PDF gagal. Pastikan Microsoft Word atau LibreOffice terinstall."
    )


class GenerateRequest(BaseModel):
    template_type: str
    output_format: str = "docx"   # "docx" or "pdf"
    data: dict


@app.post("/api/generate")
async def generate_skp(request: GenerateRequest):
    template_type = request.template_type.lower()
    fmt = request.output_format.lower()

    template_path = TEMPLATES.get(template_type)
    if not template_path:
        raise HTTPException(status_code=400, detail=f"Template '{template_type}' tidak dikenal")
    if not os.path.exists(template_path):
        raise HTTPException(status_code=404, detail="File template tidak ditemukan di folder 'templates/'")

    no_skp_raw = request.data.get("no_skp") or request.data.get("no_SKP") or "draft"
    no_skp_safe = "".join(c for c in str(no_skp_raw) if c.isalnum() or c in "-_.")

    try:
        doc = DocxTemplate(template_path)
        doc.render(request.data)

        if fmt == "pdf":
            # Write DOCX to a temp file, convert to PDF, return PDF bytes
            with tempfile.TemporaryDirectory() as tmp_dir:
                tmp_docx = os.path.join(tmp_dir, "output.docx")
                doc.save(tmp_docx)
                pdf_bytes = convert_docx_to_pdf(tmp_docx)

            filename = f"SKP_{template_type.upper()}_{no_skp_safe}.pdf"
            return StreamingResponse(
                io.BytesIO(pdf_bytes),
                media_type="application/pdf",
                headers={"Content-Disposition": f'attachment; filename="{filename}"'},
            )
        else:
            buffer = io.BytesIO()
            doc.save(buffer)
            buffer.seek(0)
            filename = f"SKP_{template_type.upper()}_{no_skp_safe}.docx"
            return StreamingResponse(
                buffer,
                media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                headers={"Content-Disposition": f'attachment; filename="{filename}"'},
            )

    except RuntimeError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Error generating document: {e}")
        raise HTTPException(status_code=500, detail=f"Gagal membuat dokumen: {str(e)}")


@app.get("/health")
async def health():
    # Check if any PDF converter is available
    pdf_support = False
    try:
        import docx2pdf  # noqa
        pdf_support = True
    except ImportError:
        for lo in LO_CANDIDATES:
            try:
                subprocess.run([lo, "--version"], capture_output=True, timeout=5)
                pdf_support = True
                break
            except Exception:
                continue

    return {
        "status": "ok",
        "templates": {k: os.path.exists(v) for k, v in TEMPLATES.items()},
        "pdf_support": pdf_support,
    }


@app.get("/")
async def root():
    return {"message": "SKP Generator API is running"}
