import io
import os
import shutil
from typing import Any, Dict, List, Optional

from PIL import Image, ImageOps


def resolve_tesseract_cmd(explicit_cmd: Optional[str] = None) -> Optional[str]:
    """Resolve Tesseract binary via explicit path, TESSERACT_CMD env var, or PATH."""
    candidate = explicit_cmd or os.getenv("TESSERACT_CMD")
    if candidate and os.path.isfile(candidate):
        return candidate
    return shutil.which("tesseract")


def _ocr_image(image: Image.Image, tesseract_cmd: Optional[str] = None) -> str:
    import pytesseract

    cmd = resolve_tesseract_cmd(tesseract_cmd)
    if not cmd:
        raise RuntimeError(
            "Tesseract OCR binary not found. Install tesseract-ocr or set TESSERACT_CMD."
        )
    pytesseract.pytesseract.tesseract_cmd = cmd

    w, h = image.size
    if w <= 0 or h <= 0:
        raise ValueError("Invalid image dimensions.")
    scale = 2 if max(w, h) < 2000 else 1
    img_proc = (
        image.resize((w * scale, h * scale), Image.Resampling.LANCZOS)
        if scale > 1
        else image
    )
    gray = ImageOps.grayscale(img_proc)
    text = pytesseract.image_to_string(gray).strip()
    if not text:
        binarized = gray.point(lambda p: 255 if p > 120 else 0)
        text = pytesseract.image_to_string(binarized).strip()
    return text


def extract_text_from_bytes(
    data: bytes,
    mime_type: str,
    filename: str = "",
    max_pages: int = 50,
    max_pixels: int = 25_000_000,
    tesseract_cmd: Optional[str] = None,
) -> Dict[str, Any]:
    """Extract text from PDF, image, or plain text bytes without silent mock fallbacks."""
    if not data:
        raise ValueError("Document bytes are empty.")

    lower_name = filename.lower()
    if mime_type == "text/plain" or lower_name.endswith(".txt"):
        text = data.decode("utf-8", errors="replace").strip()
        return {
            "text": text,
            "pages": [{"page": 1, "text": text, "method": "plain_text"}],
            "ocr_quality": 1.0 if text else 0.0,
            "engine": "plain_text",
        }

    if mime_type.startswith("image/") or lower_name.endswith(
        (".png", ".jpg", ".jpeg", ".tiff", ".tif")
    ):
        image = Image.open(io.BytesIO(data))
        if image.width * image.height > max_pixels:
            raise ValueError(
                f"Image pixel count ({image.width * image.height}) exceeds limit ({max_pixels})."
            )
        text = _ocr_image(image, tesseract_cmd=tesseract_cmd)
        if not text:
            raise RuntimeError("OCR produced empty text for image.")
        quality = min(1.0, len(text) / 120.0)
        return {
            "text": text,
            "pages": [{"page": 1, "text": text, "method": "tesseract"}],
            "ocr_quality": round(quality, 2),
            "engine": "tesseract",
        }

    if mime_type == "application/pdf" or lower_name.endswith(".pdf"):
        import pypdf

        reader = pypdf.PdfReader(io.BytesIO(data))
        num_pages = len(reader.pages)
        if num_pages == 0:
            raise ValueError("PDF has zero pages.")
        if num_pages > max_pages:
            raise ValueError(
                f"PDF page count ({num_pages}) exceeds limit ({max_pages})."
            )

        pages: List[Dict[str, Any]] = []
        used_ocr = False
        pdfium_doc = None

        for idx, page in enumerate(reader.pages, start=1):
            page_text = (page.extract_text() or "").strip()
            method = "pypdf"
            if len(page_text) < 20:
                # Scanned page or minimal selectable text: render via pypdfium2 and run OCR
                try:
                    import pypdfium2 as pdfium

                    if pdfium_doc is None:
                        pdfium_doc = pdfium.PdfDocument(data)
                    pdf_page = pdfium_doc[idx - 1]
                    bitmap = pdf_page.render(scale=200 / 72)
                    pil_image = bitmap.to_pil()
                    if pil_image.width * pil_image.height > max_pixels:
                        raise ValueError("Rendered PDF page exceeds pixel limit.")
                    ocr_text = _ocr_image(pil_image, tesseract_cmd=tesseract_cmd)
                    if len(ocr_text) > len(page_text):
                        page_text = ocr_text
                        method = "pypdfium2_tesseract"
                        used_ocr = True
                except ImportError as exc:
                    if not page_text:
                        raise RuntimeError(
                            f"Scanned PDF page {idx} requires pypdfium2 and Tesseract OCR."
                        ) from exc

            pages.append({"page": idx, "text": page_text, "method": method})

        full_text = "\n\n".join(p["text"] for p in pages if p["text"]).strip()
        if not full_text:
            raise RuntimeError("No text could be extracted from PDF.")

        avg_len = len(full_text) / max(1, num_pages)
        quality = min(1.0, avg_len / 120.0) if used_ocr else 1.0
        return {
            "text": full_text,
            "pages": pages,
            "ocr_quality": round(quality, 2),
            "engine": "pypdfium2+tesseract" if used_ocr else "pypdf",
        }

    raise ValueError(f"Unsupported file type: {mime_type}")
