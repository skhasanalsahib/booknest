from __future__ import annotations

import os
import re
import shutil
import subprocess
import tempfile
from html import escape
from pathlib import Path

from markdown_it import MarkdownIt

REPORT_DIR = Path(__file__).resolve().parent
ROOT_DIR = REPORT_DIR.parent
CHAPTERS_DIR = REPORT_DIR / "short-chapters"
SCREENSHOTS_DIR = REPORT_DIR / "screenshots"
MIGRATION = ROOT_DIR / "supabase" / "migrations" / "001_schema.sql"

OUTPUT_MARKDOWN = REPORT_DIR / "BookNest-Report.md"
OUTPUT_DOCX = REPORT_DIR / "BookNest-Report.docx"
OUTPUT_PDF = REPORT_DIR / "BookNest-Report.pdf"
OUTPUT_HTML = REPORT_DIR / "BookNest-Report.html"
REPORT_CSS = REPORT_DIR / "report.css"

SECTIONS = [
    "01-introduction.md",
    "02-objectives.md",
    "03-system-scope.md",
    "04-business-rules.md",
    "05-entity-identification.md",
    "06-entity-and-relationship-overview.md",
    "07-data-flow-diagram.md",
    "08-er-diagram.md",
    "09-database-schema.md",
    "10-sql-create-table-statements.md",
    "11-application-system.md",
    "12-query-explanations.md",
    "13-normalization.md",
    "14-integrity-constraints.md",
    "15-conclusion.md",
]

SECTION_TITLES = [
    "1. Introduction",
    "2. Objectives",
    "3. System scope",
    "4. Business rules",
    "5. Entity identification",
    "6. Entity and relationship overview",
    "7. Data flow diagram",
    "8. ER diagram",
    "9. Database schema",
    "10. SQL CREATE TABLE statements",
    "11. Application/System",
    "12. Query explanations",
    "13. Normalization",
    "14. Integrity constraints",
    "15. Conclusion",
]

PAGE_BREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
UNDERSCORE = "________"


def read_chapter(name: str) -> str:
    return (CHAPTERS_DIR / name).read_text(encoding="utf-8").strip()


def extract_create_table(name: str) -> str:
    source = MIGRATION.read_text(encoding="utf-8")
    match = re.search(rf"create table public\.{name}\s*\(.*?\n\);", source, re.S)
    if not match:
        raise RuntimeError(f"CREATE TABLE statement not found for {name}")
    return match.group(0)


def extract_function(name: str) -> str:
    source = MIGRATION.read_text(encoding="utf-8")
    match = re.search(rf"create or replace function public\.{name}\(.*?\n\$\$;", source, re.S)
    if not match:
        raise RuntimeError(f"Function not found for {name}")
    return match.group(0)


def sql_create_tables() -> list[tuple[str, str]]:
    return [
        ("books", extract_create_table("books")),
        ("members", extract_create_table("members")),
        ("issues", extract_create_table("issues")),
    ]


def xml_escape(value: str) -> str:
    return escape(value, {'"': "&quot;"})


def sql_cell(sql: str, monospaced: bool = True) -> str:
    runs: list[str] = []
    lines = sql.splitlines() or [""]
    props = (
        '<w:rPr><w:rFonts w:ascii="Courier New" w:hAnsi="Courier New"/>'
        '<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>'
        if monospaced
        else ""
    )
    for index, line in enumerate(lines):
        if index:
            runs.append("<w:r><w:br/></w:r>")
        runs.append(
            f'<w:r>{props}<w:t xml:space="preserve">{xml_escape(line)}</w:t></w:r>'
        )
    return "".join(runs)


def sql_create_tables_docx() -> str:
    from build_docx import CONTENT_WIDTH_TWIPS, run_text, table_xml

    tables = sql_create_tables()
    header = [run_text("Table name"), run_text("SQL statement")]
    rows = [[run_text(name), sql_cell(sql)] for name, sql in tables]
    rendered = table_xml([header], rows, [header, *rows])
    first_width = 900
    second_width = CONTENT_WIDTH_TWIPS - first_width
    rendered = re.sub(
        r'(<w:tblGrid><w:gridCol w:w=")\d+("/><w:gridCol w:w=")\d+("/></w:tblGrid>)',
        rf"\g<1>{first_width}\g<2>{second_width}\g<3>",
        rendered,
        count=1,
    )
    cell_index = 0

    def replace_cell_width(_match: re.Match[str]) -> str:
        nonlocal cell_index
        width = first_width if cell_index % 2 == 0 else second_width
        cell_index += 1
        return f'<w:tcW w:w="{width}" w:type="dxa"/>'

    rendered = re.sub(r'<w:tcW w:w="\d+" w:type="dxa"/>', replace_cell_width, rendered)
    return rendered


def sql_create_tables_markdown() -> str:
    lines = [
        "| Table name | SQL statement |",
        "| --- | --- |",
    ]
    for name, sql in sql_create_tables():
        sql_html = sql.replace("\n", "<br>").replace("|", "\\|")
        cell = f'<span style="font-family:Courier New, monospace;font-size:9pt">{escape(sql_html)}</span>'
        lines.append(f"| `{name}` | {cell} |")
    return "\n".join(lines)


def sql_create_tables_html() -> str:
    body_rows = []
    for name, sql in sql_create_tables():
        sql_html = escape(sql)
        body_rows.append(
            f"<tr><td><code>{escape(name)}</code></td><td><pre>{sql_html}</pre></td></tr>"
        )
    return (
        '<table class="sql-create"><thead><tr><th>Table name</th><th>SQL statement</th></tr></thead>'
        f"<tbody>{''.join(body_rows)}</tbody></table>"
    )


def screenshot_items() -> list[tuple[str, str, str, str, bool]]:
    return [
        (
            "login.png",
            "Figure 11.1 Login page.",
            "Shows the BookNest librarian email and password sign-in form.",
            "login",
            True,
        ),
        (
            "dashboard.png",
            "Figure 11.2 Dashboard.",
            "Shows counts, quick actions, overdue items, recent loans, and collection health.",
            "dashboard",
            True,
        ),
        (
            "books-list.png",
            "Figure 11.3 Books.",
            "Shows book search, titles, authors, ISBNs, categories, copy counts, and actions.",
            "books-list",
            True,
        ),
        (
            "members.png",
            "Figure 11.4 Members.",
            "Shows member search, member codes, names, contact details, and member actions.",
            "members",
            True,
        ),
        (
            "issue-book.png",
            "Figure 11.5 Issue book.",
            "Shows available-book and eligible-member choices plus issue rules.",
            "issue-book",
            True,
        ),
        (
            "return-book-with-fine.png",
            "Figure 11.6 Return with fine.",
            "Shows returning a late loan and the collected fine amount.",
            "return-book-with-fine",
            False,
        ),
        (
            "overdue-list.png",
            "Figure 11.7 Overdue list.",
            "Shows overdue loans, days late, current fines, totals, and return actions.",
            "overdue-list",
            True,
        ),
    ]


def render_screenshots_docx(renderer) -> None:
    from build_docx import paragraph, placeholder_table, run_text

    for filename, caption, detail, _key, embed_actual in screenshot_items():
        source = SCREENSHOTS_DIR / filename
        if source.exists() and embed_actual:
            renderer.render_image(caption, str(source), SCREENSHOTS_DIR)
        else:
            renderer.blocks.append(placeholder_table("Screenshot placeholder", filename))
        caption_xml = run_text(f"{caption} {detail}")
        renderer.blocks.append(paragraph(caption_xml, "Caption"))


def screenshots_markdown() -> str:
    blocks: list[str] = []
    for filename, caption, detail, _key, embed_actual in screenshot_items():
        source = SCREENSHOTS_DIR / filename
        if source.exists() and embed_actual:
            image_markdown = f"![{caption}](screenshots/{filename})"
        else:
            safe_source = escape(filename)
            image_markdown = (
                '<div class="placeholder">'
                f"<strong>Screenshot placeholder</strong><br>{safe_source}"
                "</div>"
            )
        blocks.append(f"{image_markdown}\n\n**{caption}** {detail}")
    return "\n\n".join(blocks)


def cover_markdown() -> str:
    return f"""# BookNest (Library Management System) Web Based Application

| Field | Detail |
| --- | --- |
| Course name | {UNDERSCORE} |
| Course code | {UNDERSCORE} |
| Project name | BookNest (Library Management System) Web Based Application |
| Report number | {UNDERSCORE} |

**Submitted to**

| Teacher name | {UNDERSCORE} |
| --- | --- |
| Designation | {UNDERSCORE} |
| Department | {UNDERSCORE} |

**Date of submission:** {UNDERSCORE}

**Submitted by**

| Student name | Student ID | Semester | Section |
| --- | --- | --- | --- |
| {UNDERSCORE} | {UNDERSCORE} | {UNDERSCORE} | {UNDERSCORE} |

| Student signature | Lecturer signature |
| --- | --- |
| {UNDERSCORE} | {UNDERSCORE} |"""


def render_cover(renderer) -> None:
    renderer.render_markdown(cover_markdown(), CHAPTERS_DIR)


def toc_markdown(pages: dict[str, int] | None = None) -> str:
    pages = pages or {}
    lines = ["## Table of contents", ""]
    for title in SECTION_TITLES:
        page = pages.get(title)
        page_text = str(page) if page else UNDERSCORE
        lines.append(f"{title} ........ {page_text}")
        lines.append("")
    return "\n".join(lines)


def render_toc(renderer, pages: dict[str, int] | None = None) -> None:
    renderer.render_markdown(toc_markdown(pages), CHAPTERS_DIR)


def chapter_markdown(name: str) -> str:
    return read_chapter(name)


def render_chapter(renderer, name: str) -> None:
    content = chapter_markdown(name)
    if name == "11-application-system.md":
        before, rest = content.split("{{SCREENSHOTS}}", 1)
        renderer.render_markdown(before, CHAPTERS_DIR)
        render_screenshots_docx(renderer)
        renderer.render_markdown(rest, CHAPTERS_DIR)
        return
    if name != "10-sql-create-table-statements.md":
        renderer.render_markdown(content, CHAPTERS_DIR)
        return

    before, rest = content.split("{{SQL_CREATE_TABLES}}", 1)
    renderer.render_markdown(before, CHAPTERS_DIR)
    renderer.blocks.append(sql_create_tables_docx())
    rest = rest.replace("{{ISSUE_BOOK_SQL}}", extract_function("issue_book"))
    rest = rest.replace("{{RETURN_BOOK_SQL}}", extract_function("return_book"))
    renderer.render_markdown(rest, CHAPTERS_DIR)


def combined_markdown(pages: dict[str, int] | None = None) -> str:
    parts = [
        cover_markdown().strip(),
        '<div class="page-break"></div>\n\n'
        + toc_markdown(pages).strip()
        + '\n\n<div class="page-break"></div>',
    ]
    for name in SECTIONS:
        content = chapter_markdown(name).strip()
        content = content.replace("](../diagrams/", "](diagrams/")
        content = content.replace("](../screenshots/", "](screenshots/")
        if name == "10-sql-create-table-statements.md":
            content = content.replace("{{SQL_CREATE_TABLES}}", sql_create_tables_html())
            content = content.replace("{{ISSUE_BOOK_SQL}}", extract_function("issue_book"))
            content = content.replace("{{RETURN_BOOK_SQL}}", extract_function("return_book"))
        if name == "11-application-system.md":
            content = content.replace("{{SCREENSHOTS}}", screenshots_markdown())
        parts.append(content)
    return "\n\n".join(parts) + "\n"


def render_docx(pages: dict[str, int] | None = None) -> None:
    from build_docx import DocxRenderer

    renderer = DocxRenderer()
    render_cover(renderer)
    renderer.blocks.append(PAGE_BREAK)
    render_toc(renderer, pages)
    renderer.blocks.append(PAGE_BREAK)
    for name in SECTIONS:
        render_chapter(renderer, name)
    renderer.write(OUTPUT_DOCX)
    OUTPUT_MARKDOWN.write_text(combined_markdown(pages), encoding="utf-8")


def render_pdf(output_path: Path, pages: dict[str, int] | None = None, probe: bool = False) -> None:
    source_markdown = combined_markdown(pages)
    html_body = MarkdownIt("commonmark").enable("table").render(source_markdown)
    css = REPORT_CSS.read_text(encoding="utf-8") if REPORT_CSS.exists() else ""
    extra_css = """
@page { size: A4; margin: 2.5cm; }
body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; text-align: justify; }
h1 { page-break-before: auto; }
h1:first-child { page-break-before: auto; }
.page-break { page-break-before: always; }
.sql-create { font-size: 9pt; }
.sql-create td:first-child { width: 18%; }
.sql-create pre { font-family: "Courier New", monospace; font-size: 9pt; white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; }
.toc-entry { margin: 0.2em 0; }
"""
    html = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><style>{css}\n{extra_css}</style></head><body>{html_body}</body></html>'
    OUTPUT_HTML.write_text(html, encoding="utf-8")

    chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium") or shutil.which("chromium-browser")
    node = shutil.which("node")
    if not chrome or not node:
        return

    renderer = REPORT_DIR / "render-pdf.mjs"
    puppeteer_core_path = find_puppeteer_core_path()
    command = [
        node,
        str(renderer),
        OUTPUT_HTML.as_uri(),
        str(output_path),
        chrome,
        puppeteer_core_path or "",
    ]
    subprocess.run(command, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def find_puppeteer_core_path() -> str | None:
    explicit = os.environ.get("PUPPETEER_CORE_PATH")
    if explicit:
        return explicit
    cache = Path.home() / ".npm" / "_npx"
    if not cache.exists():
        return None
    for package in cache.glob("*/node_modules/puppeteer-core"):
        return str(package.parent)
    return None


def pdf_page_count(path: Path) -> int:
    result = subprocess.run(["pdfinfo", str(path)], check=False, capture_output=True, text=True)
    match = re.search(r"^Pages:\s+(\d+)", result.stdout, re.MULTILINE)
    return int(match.group(1)) if match else 0


def pdf_page_text(path: Path, page: int) -> str:
    result = subprocess.run(
        ["pdftotext", "-f", str(page), "-l", str(page), str(path), "-"],
        check=False,
        capture_output=True,
        text=True,
    )
    return result.stdout


def find_section_pages(probe_pdf: Path) -> dict[str, int]:
    page_total = pdf_page_count(probe_pdf)
    pages = [pdf_page_text(probe_pdf, page) for page in range(1, page_total + 1)]
    found: dict[str, int] = {}
    for title in SECTION_TITLES:
        pattern = re.compile(rf"(?m)^{re.escape(title)}\s*$")
        occurrences = [index + 1 for index, text in enumerate(pages) if pattern.search(text)]
        if not occurrences:
            bare_title = title.split(". ", 1)[1] if ". " in title else title
            bare_pattern = re.compile(rf"(?m)^{re.escape(bare_title)}\s*$")
            occurrences = [index + 1 for index, text in enumerate(pages) if bare_pattern.search(text)]
        if occurrences:
            found[title] = occurrences[0]
    return found


def build() -> None:
    if shutil.which("pdftotext") and shutil.which("pdfinfo"):
        with tempfile.TemporaryDirectory(dir="/tmp/opencode") as temp_dir:
            probe = Path(temp_dir) / "probe.pdf"
            render_pdf(probe, pages=None, probe=True)
            pages = find_section_pages(probe) if probe.exists() else {}
    else:
        pages = {}

    render_docx(pages)
    render_pdf(OUTPUT_PDF, pages=pages)
    print(f"Created {OUTPUT_DOCX}")
    if OUTPUT_PDF.exists():
        print(f"Created {OUTPUT_PDF}")
    print(f"Created {OUTPUT_MARKDOWN}")


if __name__ == "__main__":
    build()
