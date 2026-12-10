from __future__ import annotations

import html
import os
import re
import shutil
import subprocess
import zipfile
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Iterable
from urllib.parse import unquote
from xml.sax.saxutils import escape

from markdown_it import MarkdownIt
from PIL import Image

REPORT_DIR = Path(__file__).resolve().parent
ROOT_DIR = REPORT_DIR.parent
CHAPTERS_DIR = REPORT_DIR / "chapters"
DIAGRAMS_DIR = REPORT_DIR / "diagrams"
SCREENSHOTS_DIR = REPORT_DIR / "screenshots"

CHAPTER_FILES = [
    "00-front-matter.md",
    "01-introduction.md",
    "02-system-analysis.md",
    "03-system-design.md",
    "04-implementation.md",
    "05-testing.md",
    "06-conclusion-and-future-work.md",
    "references.md",
    "appendix.md",
]

OUTPUT_MARKDOWN = REPORT_DIR / "BookNest-Report.md"
OUTPUT_DOCX = REPORT_DIR / "BookNest-Report.docx"
OUTPUT_PDF = REPORT_DIR / "BookNest-Report.pdf"
OUTPUT_HTML = REPORT_DIR / "BookNest-Report.html"
REFERENCE_DOCX = REPORT_DIR / "reference.docx"
REPORT_CSS = REPORT_DIR / "report.css"

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
PIC_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture"
REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"
CT_NS = "http://schemas.openxmlformats.org/package/2006/content-types"

PAGE_WIDTH_TWIPS = 11906
PAGE_HEIGHT_TWIPS = 16838
MARGIN_TWIPS = 1418
CONTENT_WIDTH_TWIPS = PAGE_WIDTH_TWIPS - (MARGIN_TWIPS * 2)
MAX_IMAGE_WIDTH_EMU = 5_350_000
MAX_IMAGE_HEIGHT_EMU = 8_000_000
EMU_PER_INCH = 914_400


def xml_text(value: str) -> str:
    return escape(value, {'"': "&quot;"})


def run_text(text: str, props: str = "") -> str:
    preserved = ' xml:space="preserve"'
    return f"<w:r>{props}<w:t{preserved}>{xml_text(text)}</w:t></w:r>"


def render_inline(children: list[dict] | None, bold: bool = False) -> str:
    if not children:
        return ""

    output: list[str] = []
    is_bold = bold
    is_italic = False
    is_code = False

    for token in children:
        token_type = token.get("type", "")
        if token_type == "strong_open":
            is_bold = True
        elif token_type == "strong_close":
            is_bold = bold
        elif token_type == "em_open":
            is_italic = True
        elif token_type == "em_close":
            is_italic = False
        elif token_type == "code_inline":
            props = '<w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>'
            output.append(run_text(token.get("content", ""), props))
        elif token_type in {"softbreak", "hardbreak"}:
            output.append("<w:r><w:br/></w:r>")
        elif token_type == "text":
            props_parts: list[str] = []
            if is_bold:
                props_parts.append("<w:b/>")
            if is_italic:
                props_parts.append("<w:i/>")
            if is_code:
                props_parts.append('<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/>')
            props = f"<w:rPr>{''.join(props_parts)}</w:rPr>" if props_parts else ""
            output.append(run_text(token.get("content", ""), props))
        elif token_type == "link_open":
            pass
        elif token_type == "link_close":
            pass
        elif token_type == "image":
            attrs_raw = token.get("attrs") or {}
            attrs = dict(attrs_raw) if isinstance(attrs_raw, list) else attrs_raw
            src = attrs.get("src", "")
            alt = attrs.get("alt", token.get("content", ""))
            output.append(run_text(f"[Image: {alt or src}]"))
        elif token_type in {"html_inline", "html_block"}:
            output.append(run_text(token.get("content", "")))
        elif token.get("content"):
            output.append(run_text(token.get("content", "")))

    return "".join(output)


def inline_plain(children: list[dict] | None) -> str:
    if not children:
        return ""
    parts: list[str] = []
    for token in children:
        if token.get("type") == "text" or token.get("type") == "code_inline":
            parts.append(token.get("content", ""))
        elif token.get("content"):
            parts.append(token.get("content", ""))
    return "".join(parts).strip()


def paragraph(
    content_xml: str,
    style: str = "BodyText",
    page_break_before: bool = False,
    keep_next: bool = False,
) -> str:
    props: list[str] = [f'<w:pStyle w:val="{style}"/>']
    if page_break_before:
        props.append("<w:pageBreakBefore/>")
    if keep_next:
        props.append("<w:keepNext/>")
    props_xml = "<w:pPr>" + "".join(props) + "</w:pPr>"
    return f"<w:p>{props_xml}{content_xml}</w:p>"


def text_paragraph(
    text: str,
    style: str = "BodyText",
    page_break_before: bool = False,
    keep_next: bool = False,
) -> str:
    return paragraph(run_text(text), style, page_break_before, keep_next)


def code_block(content: str, language: str = "") -> str:
    lines = content.rstrip("\n").splitlines() or [""]
    runs: list[str] = []
    for index, line in enumerate(lines):
        if index:
            runs.append("<w:r><w:br/></w:r>")
        runs.append(run_text(line))
    props = '<w:pPr><w:pStyle w:val="CodeBlock"/><w:wordWrap w:val="true"/></w:pPr>'
    body = "".join(runs)
    font = '<w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>'
    body = body.replace("<w:r>", f"<w:r>{font}")
    return f"<w:p>{props}{body}</w:p>"


def horizontal_rule() -> str:
    return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="A0A0A0"/></w:pBdr></w:pPr></w:p>'


def table_xml(header_rows: list[list[str]], body_rows: list[list[str]], all_rows: list[list[str]]) -> str:
    rows = header_rows + body_rows
    if not rows:
        return ""
    num_cols = max(len(row) for row in all_rows + rows)
    num_cols = max(1, num_cols)
    col_width = max(500, CONTENT_WIDTH_TWIPS // num_cols)

    grid = "".join(f'<w:gridCol w:w="{col_width}"/>' for _ in range(num_cols))
    table_props = (
        '<w:tblPr>'
        '<w:tblStyle w:val="TableGrid"/>'
        '<w:tblW w:w="5000" w:type="pct"/>'
        '<w:tblLayout w:type="fixed"/>'
        '<w:tblBorders>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="A0A0A0"/>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="A0A0A0"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="A0A0A0"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="A0A0A0"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="D4D4D8"/>'
        '</w:tblBorders>'
        '<w:tblCellMar>'
        '<w:top w:w="80" w:type="dxa"/><w:left w:w="80" w:type="dxa"/>'
        '<w:bottom w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/>'
        '</w:tblCellMar>'
        '</w:tblPr>'
    )

    rendered_rows: list[str] = []
    all_rendered = [(row, True) for row in header_rows] + [(row, False) for row in body_rows]
    if not all_rendered:
        all_rendered = [(row, index == 0) for index, row in enumerate(all_rows)]
    elif not header_rows and all_rows:
        first = all_rows[0]
        all_rendered = [(first, True)] + [(row, False) for row in all_rows[1:]]

    for row, is_header in all_rendered:
        cells: list[str] = []
        for cell_index in range(num_cols):
            cell_xml = row[cell_index] if cell_index < len(row) else ""
            shading = '<w:shd w:val="clear" w:color="auto" w:fill="E4E4E7"/>' if is_header else ""
            cell_props = f'<w:tcPr><w:tcW w:w="{col_width}" w:type="dxa"/>{shading}<w:vAlign w:val="top"/></w:tcPr>'
            cell_para = (
                '<w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>'
                '<w:jc w:val="left"/></w:pPr>'
                f"{cell_xml}</w:p>"
            )
            cells.append(f"<w:tc>{cell_props}{cell_para}</w:tc>")
        tr_props = "<w:trPr><w:cantSplit/>" + ("<w:tblHeader/>" if is_header else "") + "</w:trPr>"
        rendered_rows.append(f"<w:tr>{tr_props}{''.join(cells)}</w:tr>")

    return f"<w:tbl>{table_props}<w:tblGrid>{grid}</w:tblGrid>{''.join(rendered_rows)}</w:tbl>"


def placeholder_table(alt: str, src: str) -> str:
    label = alt or "Required screenshot"
    detail = src or "missing image file"
    text = f"[PLACEHOLDER BOX: {label}. Save real image as {detail}.]"
    cell = paragraph(run_text(text), "BodyText").replace(
        '<w:pPr><w:pStyle w:val="BodyText"/></w:pPr>',
        '<w:pPr><w:pStyle w:val="BodyText"/><w:jc w:val="center"/></w:pPr>',
    )
    return (
        '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>'
        '<w:tblBorders><w:top w:val="single" w:sz="8" w:space="0" w:color="0A0A0A"/>'
        '<w:left w:val="single" w:sz="8" w:space="0" w:color="0A0A0A"/>'
        '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="0A0A0A"/>'
        '<w:right w:val="single" w:sz="8" w:space="0" w:color="0A0A0A"/></w:tblBorders>'
        '</w:tblPr><w:tblGrid><w:gridCol w:w="8000"/></w:tblGrid>'
        '<w:tr><w:trPr><w:trHeight w:val="2400"/></w:trPr><w:tc>'
        '<w:tcPr><w:tcW w:w="5000" w:type="pct"/></w:tcPr>'
        f"{cell}</w:tc></w:tr></w:tbl>"
    )


@dataclass
class ImagePart:
    rel_id: str
    filename: str
    data: bytes


class DocxRenderer:
    def __init__(self) -> None:
        self.blocks: list[str] = []
        self.images: list[ImagePart] = []
        self.markdown = MarkdownIt("commonmark").enable("table")

    def render_document(self, chunks: list[tuple[str, Path]], output: Path) -> None:
        for markdown_text, base_dir in chunks:
            self.render_markdown(markdown_text, base_dir)
        self.write(output)

    def render_markdown(self, markdown_text: str, base_dir: Path) -> None:
        tokens = [token.as_dict() for token in self.markdown.parse(markdown_text)]
        self.render_blocks(tokens, base_dir)

    def render_blocks(self, tokens: list[dict], base_dir: Path, start: int = 0, stop_type: str | None = None) -> int:
        i = start
        while i < len(tokens):
            token = tokens[i]
            token_type = token.get("type", "")
            if stop_type and token_type == stop_type:
                return i + 1

            if token_type == "heading_open":
                level = int(token.get("tag", "h1")[1:])
                inline = tokens[i + 1] if i + 1 < len(tokens) else {}
                text = inline_plain(inline.get("children"))
                content = render_inline(inline.get("children"))
                style = f"Heading{min(level, 4)}"
                page_break_before = level == 1 and bool(self.blocks) and (
                    text.startswith("Chapter ")
                    or text.startswith("Appendix")
                    or text == "References"
                )
                self.blocks.append(paragraph(content, style, page_break_before, keep_next=True))
                i += 3
                continue

            if token_type == "paragraph_open":
                inline = tokens[i + 1] if i + 1 < len(tokens) else {}
                children = inline.get("children") or []
                image_only = len(children) == 1 and children[0].get("type") == "image"
                if image_only:
                    attrs_raw = children[0].get("attrs") or {}
                    attrs = dict(attrs_raw) if isinstance(attrs_raw, list) else attrs_raw
                    alt = attrs.get("alt", children[0].get("content", ""))
                    src = attrs.get("src", "")
                    self.render_image(alt, src, base_dir)
                else:
                    content = render_inline(children)
                    plain = inline_plain(children)
                    if not content.strip():
                        i += 3
                        continue
                    if plain.startswith("Figure ") or plain.startswith("Table "):
                        style = "Caption"
                    else:
                        style = "BodyText"
                    self.blocks.append(paragraph(content, style, keep_next=plain.startswith("Figure ")))
                i += 3
                continue

            if token_type == "bullet_list_open":
                i = self.render_list(tokens, i, base_dir, ordered=False, level=0)
                continue

            if token_type == "ordered_list_open":
                i = self.render_list(tokens, i, base_dir, ordered=True, level=0)
                continue

            if token_type in {"fence", "code_block"}:
                self.blocks.append(code_block(token.get("content", ""), token.get("info", "")))
                i += 1
                continue

            if token_type == "table_open":
                table_block, i = self.render_table(tokens, i)
                self.blocks.append(table_block)
                self.blocks.append(text_paragraph("", "BodyText"))
                continue

            if token_type == "hr":
                self.blocks.append(horizontal_rule())
                i += 1
                continue

            if token_type == "blockquote_open":
                i = self.render_blocks(tokens, base_dir, i + 1, "blockquote_close")
                continue

            if token_type in {"html_block", "html_inline"}:
                content = token.get("content", "").strip()
                if content:
                    if "page-break" in content:
                        self.blocks.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
                    else:
                        self.blocks.append(paragraph(run_text(content), "BodyText"))
                i += 1
                continue

            i += 1

        return i

    def render_list(self, tokens: list[dict], i: int, base_dir: Path, ordered: bool, level: int) -> int:
        close_type = "ordered_list_close" if ordered else "bullet_list_close"
        i += 1
        item_no = 1
        prefix = "  " * level

        while i < len(tokens):
            token = tokens[i]
            if token.get("type") == close_type:
                return i + 1

            if token.get("type") != "list_item_open":
                i += 1
                continue

            i += 1
            item_started = False
            nested_rendered = False
            while i < len(tokens) and tokens[i].get("type") != "list_item_close":
                inner = tokens[i]
                inner_type = inner.get("type", "")
                if inner_type == "paragraph_open":
                    inline = tokens[i + 1] if i + 1 < len(tokens) else {}
                    children = inline.get("children") or []
                    content = render_inline(children)
                    marker = f"{item_no}. " if ordered and not item_started else ("- " if not item_started else "  ")
                    self.blocks.append(paragraph(run_text(prefix + marker) + content, "ListParagraph"))
                    item_started = True
                    i += 3
                    continue
                if inner_type == "bullet_list_open":
                    i = self.render_list(tokens, i, base_dir, ordered=False, level=level + 1)
                    nested_rendered = True
                    continue
                if inner_type == "ordered_list_open":
                    i = self.render_list(tokens, i, base_dir, ordered=True, level=level + 1)
                    nested_rendered = True
                    continue
                if inner_type in {"fence", "code_block"}:
                    self.blocks.append(code_block(inner.get("content", "")))
                    i += 1
                    continue
                i += 1

            if not item_started and not nested_rendered:
                marker = f"{item_no}. " if ordered else "- "
                self.blocks.append(text_paragraph(prefix + marker, "ListParagraph"))
            item_no += 1
            if i < len(tokens):
                i += 1

        return i

    def render_table(self, tokens: list[dict], i: int) -> tuple[str, int]:
        i += 1
        header_rows: list[list[str]] = []
        body_rows: list[list[str]] = []
        all_rows: list[list[str]] = []
        in_thead = False
        in_header_cell = False
        current_row: list[str] | None = None
        current_cell_header = False

        while i < len(tokens):
            token = tokens[i]
            token_type = token.get("type", "")
            if token_type == "table_close":
                i += 1
                break
            if token_type == "thead_open":
                in_thead = True
            elif token_type == "thead_close":
                in_thead = False
            elif token_type == "tr_open":
                current_row = []
            elif token_type in {"th_open", "td_open"}:
                current_cell_header = token_type == "th_open" or in_thead
                in_header_cell = current_cell_header
            elif token_type == "inline" and current_row is not None:
                current_row.append(render_inline(token.get("children") or []))
            elif token_type in {"th_close", "td_close"}:
                in_header_cell = False
            elif token_type == "tr_close" and current_row is not None:
                all_rows.append(current_row)
                if in_thead or any(tokens[j].get("type") == "th_open" for j in range(max(0, i - len(current_row) * 4), i)):
                    header_rows.append(current_row)
                else:
                    body_rows.append(current_row)
                current_row = None
            i += 1

        if not header_rows and all_rows:
            header_rows = [all_rows[0]]
            body_rows = all_rows[1:]

        return table_xml(header_rows, body_rows, all_rows), i

    def render_image(self, alt: str, src: str, base_dir: Path) -> None:
        if not src or re.match(r"^[a-z]+://", src):
            self.blocks.append(placeholder_table(alt, src))
            return

        source = (base_dir / unquote(src)).resolve()
        if not source.exists():
            display_src = src
            self.blocks.append(placeholder_table(alt, display_src))
            return

        image_id = len(self.images) + 1
        rel_id = f"rIdImage{image_id}"
        suffix = source.suffix.lower()
        if suffix != ".png":
            converted = source.with_suffix(".png")
            image = Image.open(source)
            image.save(converted)
            source = converted
        filename = f"image{image_id}.png"
        self.images.append(ImagePart(rel_id=rel_id, filename=filename, data=source.read_bytes()))

        image = Image.open(source)
        original_width, original_height = image.size
        width_emu = original_width * EMU_PER_INCH // max(1, getattr(image, "info", {}).get("dpi", (96, 96))[0])
        height_emu = original_height * EMU_PER_INCH // max(1, getattr(image, "info", {}).get("dpi", (96, 96))[1])
        if original_width / max(1, original_height) >= 1:
            width_emu = MAX_IMAGE_WIDTH_EMU
            height_emu = int(original_height * (MAX_IMAGE_WIDTH_EMU / original_width))
        else:
            width_emu = int(original_width * (MAX_IMAGE_HEIGHT_EMU / original_height))
            height_emu = MAX_IMAGE_HEIGHT_EMU
        if width_emu > MAX_IMAGE_WIDTH_EMU:
            scale = MAX_IMAGE_WIDTH_EMU / width_emu
            width_emu = int(width_emu * scale)
            height_emu = int(height_emu * scale)
        if height_emu > MAX_IMAGE_HEIGHT_EMU:
            scale = MAX_IMAGE_HEIGHT_EMU / height_emu
            width_emu = int(width_emu * scale)
            height_emu = int(height_emu * scale)

        name = xml_text(alt or source.stem)
        drawing = f"""
<w:p><w:pPr><w:jc w:val="center"/><w:keepNext/></w:pPr><w:r><w:drawing>
  <wp:inline distT="0" distB="0" distL="0" distR="0">
    <wp:extent cx="{width_emu}" cy="{height_emu}"/>
    <wp:effectExtent l="0" t="0" r="0" b="0"/>
    <wp:docPr id="{image_id}" name="{name}" descr="{name}"/>
    <wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>
    <a:graphic><a:graphicData uri="{PIC_NS}">
      <pic:pic>
        <pic:nvPicPr><pic:cNvPr id="{image_id}" name="{name}"/><pic:cNvPicPr/></pic:nvPicPr>
        <pic:blipFill><a:blip r:embed="{rel_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
        <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{width_emu}" cy="{height_emu}"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
      </pic:pic>
    </a:graphicData></a:graphic>
  </wp:inline>
</w:drawing></w:r></w:p>"""
        self.blocks.append(drawing)

    def write(self, output: Path) -> None:
        document = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="{W_NS}" xmlns:r="{R_NS}" xmlns:wp="{WP_NS}" xmlns:a="{A_NS}" xmlns:pic="{PIC_NS}">
  <w:body>
    {''.join(self.blocks)}
    <w:sectPr>
      <w:footerReference w:type="default" r:id="rIdFooter1"/>
      <w:pgSz w:w="{PAGE_WIDTH_TWIPS}" w:h="{PAGE_HEIGHT_TWIPS}"/>
      <w:pgMar w:top="{MARGIN_TWIPS}" w:right="{MARGIN_TWIPS}" w:bottom="{MARGIN_TWIPS}" w:left="{MARGIN_TWIPS}" w:header="708" w:footer="708" w:gutter="0"/>
      <w:cols w:space="708"/>
      <w:docGrid w:linePitch="360"/>
    </w:sectPr>
  </w:body>
</w:document>"""

        relationships = [
            f'<Relationship Id="rIdStyles" Type="{R_NS}/styles" Target="styles.xml"/>',
            f'<Relationship Id="rIdFooter1" Type="{R_NS}/footer" Target="footer1.xml"/>',
        ]
        for image in self.images:
            relationships.append(
                f'<Relationship Id="{image.rel_id}" Type="{R_NS}/image" Target="media/{image.filename}"/>'
            )

        content_overrides = [
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
            '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>',
            '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>',
            '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
            '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>',
        ]

        output.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as package:
            package.writestr(
                "[Content_Types].xml",
                f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="{CT_NS}">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  {''.join(content_overrides)}
</Types>""",
            )
            package.writestr(
                "_rels/.rels",
                f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="{REL_NS}">
  <Relationship Id="rId1" Type="{R_NS}/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="{R_NS}/extended-properties" Target="docProps/app.xml"/>
</Relationships>""",
            )
            package.writestr("word/document.xml", document)
            package.writestr(
                "word/_rels/document.xml.rels",
                f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="{REL_NS}">{"".join(relationships)}</Relationships>',
            )
            package.writestr("word/styles.xml", styles_xml())
            package.writestr(
                "word/footer1.xml",
                f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="{W_NS}">
  <w:p><w:pPr><w:jc w:val="center"/></w:pPr>
    <w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
  </w:p>
</w:ftr>""",
            )
            package.writestr(
                "docProps/core.xml",
                f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/">
  <dc:title>BookNest: Web-based Library Management Information System</dc:title>
  <dc:subject>University semester project report</dc:subject>
  <dcterms:created>{date.today().isoformat()}T00:00:00Z</dcterms:created>
</cp:coreProperties>""",
            )
            package.writestr(
                "docProps/app.xml",
                f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>BookNest report builder</Application></Properties>""",
            )
            for image in self.images:
                package.writestr(f"word/media/{image.filename}", image.data)


def styles_xml() -> str:
    def paragraph_style(style_id: str, name: str, size: int = 24, bold: bool = False, italic: bool = False, outline: int | None = None, space_before: int = 120, space_after: int = 120) -> str:
        outline_xml = f'<w:outlineLvl w:val="{outline}"/>' if outline is not None else ""
        bold_xml = "<w:b/>" if bold else ""
        italic_xml = "<w:i/>" if italic else ""
        return f"""
<w:style w:type="paragraph" w:styleId="{style_id}">
  <w:name w:val="{name}"/><w:basedOn w:val="Normal"/><w:next w:val="BodyText"/><w:qFormat/>
  <w:pPr><w:spacing w:before="{space_before}" w:after="{space_after}" w:line="360" w:lineRule="auto"/><w:jc w:val="left"/>{outline_xml}</w:pPr>
  <w:rPr>{bold_xml}{italic_xml}<w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr>
</w:style>"""

    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="{W_NS}">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  {paragraph_style("BodyText", "Body Text", 24, space_before=0, space_after=120)}
  {paragraph_style("Title", "Title", 36, bold=True, space_before=0, space_after=240, outline=None)}
  {paragraph_style("Heading1", "Heading 1", 32, bold=True, space_before=240, space_after=120, outline=0)}
  {paragraph_style("Heading2", "Heading 2", 28, bold=True, space_before=200, space_after=100, outline=1)}
  {paragraph_style("Heading3", "Heading 3", 24, bold=True, space_before=160, space_after=80, outline=2)}
  {paragraph_style("Heading4", "Heading 4", 24, bold=True, space_before=120, space_after=60, outline=3)}
  {paragraph_style("ListParagraph", "List Paragraph", 24, space_before=0, space_after=80)}
  {paragraph_style("Caption", "Caption", 22, italic=True, space_before=60, space_after=120)}
  {paragraph_style("CodeBlock", "Code Block", 20, space_before=120, space_after=120)}
  <w:style w:type="character" w:styleId="CodeChar"><w:name w:val="Code Character"/><w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/></w:rPr></w:style>
  <w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/></w:style>
</w:styles>"""


def read_chapter(name: str) -> str:
    return (CHAPTERS_DIR / name).read_text(encoding="utf-8")


def full_schema_sql() -> str:
    migration_001 = (ROOT_DIR / "supabase" / "migrations" / "001_schema.sql").read_text(encoding="utf-8")
    migration_002 = (ROOT_DIR / "supabase" / "migrations" / "002_book_copies.sql").read_text(encoding="utf-8")
    return migration_001.rstrip() + "\n\n-- Migration 002: keep copy counts consistent when total_copies changes.\n\n" + migration_002.strip() + "\n"


def test_cases_table() -> str:
    source = (ROOT_DIR / "docs" / "test-cases.md").read_text(encoding="utf-8").splitlines()
    header = "| ID | Scenario | Steps | Expected result | Status |"
    separator = "| --- | --- | --- | --- | --- |"
    rows = [line for line in source if re.match(r"^\| TC-\d+", line)]
    return "\n".join([header, separator, *rows])


def slug(text: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    return re.sub(r"\s+", "-", cleaned)


def heading_entries() -> list[tuple[int, str]]:
    entries: list[tuple[int, str]] = []
    markdown = MarkdownIt("commonmark").enable("table")
    for name in CHAPTER_FILES[1:]:
        tokens = markdown.parse(read_chapter(name))
        for index, token in enumerate(tokens):
            if token.type != "heading_open" or index + 1 >= len(tokens):
                continue
            level = int(token.tag[1:])
            if level > 3:
                continue
            title = tokens[index + 1].content.strip()
            entries.append((level, title))
    return entries


def figure_entries() -> list[str]:
    entries: list[str] = []
    pattern = re.compile(r"!\[((?:Figure)\s+[^\]]+)\]\(")
    for name in CHAPTER_FILES:
        for match in pattern.finditer(read_chapter(name)):
            entries.append(match.group(1))
    return entries


def table_entries() -> list[str]:
    entries: list[str] = []
    pattern = re.compile(r"^(Table\s+\d+\.\d+\s*:.+)$", re.MULTILINE)
    for name in CHAPTER_FILES:
        for match in pattern.finditer(read_chapter(name)):
            entries.append(match.group(1).strip())
    return entries


def markdown_list(items: Iterable[str], indent_key=None) -> str:
    return "\n".join(f"- {item}" for item in items) if items else "- None"


def toc_markdown() -> str:
    lines: list[str] = []
    for level, title in heading_entries():
        indent = "  " * max(0, level - 1)
        lines.append(f"{indent}- [{title}](#{slug(title)})")
    return "\n".join(lines)


def insert_generated_lists(front_matter: str) -> str:
    marker = "## Table of contents"
    source_marker = "## Source documents checked"
    if marker not in front_matter or source_marker not in front_matter:
        return front_matter

    before, rest = front_matter.split(marker, 1)
    _, after = rest.split(source_marker, 1)
    generated = (
        "## Table of contents\n\n"
        + toc_markdown()
        + "\n\n## List of figures\n\n"
        + markdown_list(figure_entries())
        + "\n\n## List of tables\n\n"
        + markdown_list(table_entries())
        + "\n\n"
        + source_marker
        + after
    )
    return before + generated


def combined_markdown() -> str:
    chunks: list[str] = []
    for name in CHAPTER_FILES:
        content = read_chapter(name)
        if name == "00-front-matter.md":
            content = insert_generated_lists(content)
        chunks.append(content.strip())
    combined = "\n\n---\n\n".join(chunks)
    combined = combined.replace("{{FULL_SCHEMA_SQL}}", full_schema_sql().rstrip())
    combined = combined.replace("{{TEST_CASES_TABLE}}", test_cases_table())
    return combined + "\n"


def chapter_chunks_for_docx() -> list[tuple[str, Path]]:
    combined = combined_markdown()
    _ = combined
    chunks: list[tuple[str, Path]] = []
    for name in CHAPTER_FILES:
        content = read_chapter(name)
        if name == "00-front-matter.md":
            content = insert_generated_lists(content)
        chunks.append((content, CHAPTERS_DIR))
    appendix_index = CHAPTER_FILES.index("appendix.md")
    appendix = chunks[appendix_index][0]
    appendix = appendix.replace("{{FULL_SCHEMA_SQL}}", full_schema_sql().rstrip())
    appendix = appendix.replace("{{TEST_CASES_TABLE}}", test_cases_table())
    chunks[appendix_index] = (appendix, CHAPTERS_DIR)
    return chunks


def html_output() -> None:
    rendered = combined_markdown()
    rendered = rendered.replace("](../diagrams/", "](diagrams/")
    rendered = rendered.replace("](../screenshots/", "](screenshots/")
    body = MarkdownIt("commonmark").enable("table").render(rendered)

    def replace_missing_image(match: re.Match[str]) -> str:
        src = match.group(1)
        alt = match.group(2)
        image_path = REPORT_DIR / src
        if image_path.exists():
            return match.group(0)
        safe_alt = html.escape(alt)
        safe_src = html.escape(src)
        return f'<div class="placeholder"><strong>Placeholder box</strong><br>{safe_alt}<br><code>{safe_src}</code></div>'

    body = re.sub(r'<img src="([^"]+)" alt="([^"]*)"[^>]*>', replace_missing_image, body)
    css = REPORT_CSS.read_text(encoding="utf-8") if REPORT_CSS.exists() else ""
    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>BookNest Project Report</title><style>{css}</style></head>
<body>{body}</body></html>"""
    OUTPUT_HTML.write_text(page, encoding="utf-8")


def pandoc_build() -> bool:
    pandoc = shutil.which("pandoc")
    if not pandoc:
        print("Pandoc not found. Install on Debian or Ubuntu with: sudo apt-get update && sudo apt-get install pandoc")
        return False

    if not REFERENCE_DOCX.exists():
        DocxRenderer().render_document([], REFERENCE_DOCX)

    combined = combined_markdown()
    OUTPUT_MARKDOWN.write_text(combined, encoding="utf-8")
    resource_path = os.pathsep.join([str(REPORT_DIR), str(CHAPTERS_DIR), str(DIAGRAMS_DIR), str(SCREENSHOTS_DIR)])
    subprocess.run(
        [
            pandoc,
            str(OUTPUT_MARKDOWN),
            "-o",
            str(OUTPUT_DOCX),
            "--reference-doc",
            str(REFERENCE_DOCX),
            "--toc",
            "--toc-depth=3",
            "--resource-path",
            resource_path,
        ],
        check=True,
    )

    pdf_engines = ["xelatex", "lualatex", "pdflatex", "tectonic", "wkhtmltopdf", "weasyprint"]
    engine = next((name for name in pdf_engines if shutil.which(name)), None)
    if engine:
        subprocess.run(
            [
                pandoc,
                str(OUTPUT_MARKDOWN),
                "-o",
                str(OUTPUT_PDF),
                "--resource-path",
                resource_path,
                "--pdf-engine",
                engine,
            ],
            check=True,
        )
    return True


def fallback_build() -> None:
    combined = combined_markdown()
    OUTPUT_MARKDOWN.write_text(combined, encoding="utf-8")
    renderer = DocxRenderer()
    renderer.render_document(chapter_chunks_for_docx(), OUTPUT_DOCX)
    if not REFERENCE_DOCX.exists():
        renderer_reference = DocxRenderer()
        renderer_reference.render_document([], REFERENCE_DOCX)


def pdf_build() -> bool:
    chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium") or shutil.which("chromium-browser")
    if not chrome:
        return False

    html_output()
    command = [
        chrome,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        f"--print-to-pdf={OUTPUT_PDF}",
        OUTPUT_HTML.as_uri(),
    ]
    result = subprocess.run(command, check=False, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode != 0 and OUTPUT_PDF.exists():
        return True
    if result.returncode != 0:
        print(result.stderr[-2000:])
        return False
    return OUTPUT_PDF.exists()


def main() -> None:
    used_pandoc = pandoc_build()
    if not used_pandoc:
        fallback_build()
        if OUTPUT_DOCX.exists():
            print(f"Created {OUTPUT_DOCX}")
        if pdf_build():
            print(f"Created {OUTPUT_PDF}")
        else:
            print("No working PDF engine was found.")
    else:
        print(f"Created {OUTPUT_DOCX}")
        if OUTPUT_PDF.exists():
            print(f"Created {OUTPUT_PDF}")
        elif pdf_build():
            print(f"Created {OUTPUT_PDF}")

    print(f"Created {OUTPUT_MARKDOWN}")


if __name__ == "__main__":
    main()
