# LaTeX to PDF Converter - Usage Guide

## Quick Start

1. **Start the server**
   ```bash
   npm install
   node app.js
   ```

2. **Open browser**
   Navigate to `http://localhost:3001`

3. **Convert LaTeX to PDF**
   - **Option A**: Paste your complete LaTeX document into the textarea
   - **Option B**: Click "Choose File" to upload a .tex file
   - Click "Convert to PDF"
   - Download your generated PDF

---

## Input Methods

### Method 1: Paste LaTeX Code
Simply paste your complete LaTeX document into the textarea:

```latex
\documentclass[11pt,a4paper]{article}
\usepackage{geometry}
\geometry{margin=1in}

\begin{document}
\title{My Document}
\author{Your Name}
\maketitle

\section{Introduction}
Your content here...

\end{document}
```

### Method 2: Upload .tex File
1. Click the "Choose File" button
2. Select your .tex file
3. The file contents will automatically populate the textarea
4. Click "Convert to PDF"

### Method 3: Use Example
Click "Show Example" to see a sample LaTeX document and generate a PDF from it.

---

## Supported LaTeX Features

### ✅ Fully Supported

- Complete LaTeX documents with `\documentclass`
- All standard document classes (article, report, book, letter)
- Common packages:
  - geometry (page layout)
  - amsmath, amssymb, amsfonts (mathematics)
  - graphicx (images - if uploaded with document)
  - hyperref (hyperlinks)
  - enumitem (lists)
  - titlesec (section formatting)
  - xcolor (colors)
  - fontenc, inputenc (fonts and encoding)

### Resume/CV Packages
- moderncv
- res
- europecv
- curve
- Any resume template packages in the Docker image

### ⚠️ Limited Support
- Multi-file documents using `\input` (main file only for now)
- External images (would need to be uploaded separately)
- Bibliography files (.bib)

### ❌ Not Supported (Security)
- `\write18` (shell escape)
- `\immediate\write` (file writing)
- Commands that access parent directories

---

## Document Types You Can Convert

### 1. Resumes/CVs
```latex
\documentclass[11pt]{article}
\usepackage{geometry}
\geometry{margin=0.75in}

\begin{document}
\begin{center}
{\Large \textbf{Your Name}}\\
Contact Information
\end{center}

\section*{Experience}
...
\end{document}
```

### 2. Academic Papers
```latex
\documentclass[12pt]{article}
\usepackage{amsmath}

\title{Research Paper Title}
\author{Author Name}
\date{\today}

\begin{document}
\maketitle

\begin{abstract}
Abstract text...
\end{abstract}

\section{Introduction}
...
\end{document}
```

### 3. Letters
```latex
\documentclass{letter}
\signature{Your Name}
\address{Your Address}

\begin{document}
\begin{letter}{Recipient\\Address}
\opening{Dear Sir/Madam,}

Letter content...

\closing{Sincerely,}
\end{letter}
\end{document}
```

### 4. Reports
```latex
\documentclass[12pt]{report}

\title{Project Report}
\author{Team Name}
\date{\today}

\begin{document}
\maketitle
\tableofcontents

\chapter{Introduction}
...
\end{document}
```

### 5. Simple Equations (Backward Compatible)
You can still enter simple math equations without the full document structure:

```latex
E = mc^2
```

Or:

```latex
\frac{\pi}{2} = \int_{-1}^{1} \sqrt{1-x^2}\ dx
```

The system will automatically wrap these in a minimal document template.

---

## Output

- **Format**: PDF
- **Naming**: `doc-{random-id}.pdf`
- **Location**: Served from `/output` directory
- **Pages**: Supports multi-page documents automatically
- **Download**: Click "Download PDF" button after successful conversion

---

## Error Handling

### Common Errors and Solutions

#### "No LaTeX input provided"
- **Cause**: Empty textarea
- **Solution**: Paste content or upload a file

#### "Unsupported command(s) found"
- **Cause**: Using `\write18` or `\immediate`
- **Solution**: Remove these commands (security restriction)

#### "Error converting LaTeX to PDF"
- **Possible Causes**:
  - Syntax error in LaTeX code
  - Missing `\end{document}`
  - Undefined command or package
  - Missing required package in Docker image
- **Solution**:
  - Check LaTeX syntax
  - Ensure document structure is complete
  - Verify all `\begin{}` have matching `\end{}`
  - Test LaTeX locally first if possible

#### "PDF file was not generated"
- **Cause**: LaTeX compilation failed
- **Solution**: Check LaTeX syntax and ensure all packages are available

---

## Processing Time

- **Simple equations**: ~2-3 seconds
- **One-page documents**: ~3-5 seconds
- **Multi-page documents**: ~5-10 seconds
- **Complex documents with many packages**: ~10-30 seconds
- **Maximum timeout**: 30 seconds

---

## File Size Limits

Currently no hard limits set, but recommendations:
- Keep documents under 100 pages
- Limit embedded content
- Split very large documents if possible

---

## Tips for Best Results

### 1. Test Your LaTeX First
If possible, test your LaTeX code locally before uploading to ensure it compiles correctly.

### 2. Use Standard Packages
Stick to common, well-supported LaTeX packages available in the TeX Live distribution.

### 3. Complete Documents
Always include:
```latex
\documentclass{...}
\begin{document}
...
\end{document}
```

### 4. Check Encoding
Use UTF-8 encoding for special characters:
```latex
\usepackage[utf8]{inputenc}
```

### 5. Simplify Dependencies
Minimize external dependencies (images, bibliographies) for web conversion.

---

## Examples Included

### Click "Show Example" to see:
- Complete document structure
- Proper package usage
- Multiple sections
- Mathematical equations
- Professional formatting

---

## Troubleshooting

### LaTeX Won't Compile
1. Check for matching braces `{}`
2. Verify all environments have `\begin{}` and `\end{}`
3. Ensure `\documentclass` is first line
4. Check package names are spelled correctly

### PDF Not Downloading
1. Check browser popup blocker
2. Try right-click → "Save Link As"
3. Check browser downloads folder

### Timeout Errors
1. Simplify your document
2. Remove unnecessary packages
3. Reduce document length
4. Check for infinite loops in custom commands

---

## API Usage (For Developers)

### Endpoint
```
POST http://localhost:3001/convert
```

### Request
```json
{
  "latexInput": "\\documentclass{article}\\begin{document}Hello\\end{document}"
}
```

### Response (Success)
```json
{
  "pdfURL": "output/doc-abc123def456.pdf"
}
```

### Response (Error)
```json
{
  "error": "Error converting LaTeX to PDF. Please ensure the input is valid."
}
```

---

## Requirements

### Server Requirements
- Node.js (v12+)
- Docker
- Docker image: `blang/latex:ubuntu`

### Browser Requirements
- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- File API support (for file uploads)

---

## Docker Setup

If running for the first time:

```bash
# Pull the LaTeX Docker image
docker pull blang/latex:ubuntu

# Verify Docker is working
docker run --rm blang/latex:ubuntu pdflatex --version
```

---

## Support & Issues

For issues, bugs, or feature requests:
- Check the GitHub repository
- Review error messages carefully
- Test LaTeX locally first
- Provide sample code that reproduces the issue

---

## Privacy & Security

- Documents are processed locally on the server
- Temporary files are deleted after conversion
- No documents are stored permanently
- Docker isolation provides security
- Network access disabled during compilation
- File system access restricted

---

## Limitations

1. **Single file only**: Multi-file projects with `\input` need all content in one file
2. **No external images**: Images must be base64 encoded or included
3. **Package availability**: Limited to packages in Docker image
4. **30-second timeout**: Very large documents may timeout
5. **No bibliography**: BibTeX not currently supported in workflow

---

## Advanced Usage

### Encoding Custom Fonts
For custom fonts, base64 encode them:
```latex
\usepackage{fontspec}
% Include font data inline
```

### Inline Images
Use base64 encoding for images:
```latex
\usepackage{graphicx}
\includegraphics{data:image/png;base64,...}
```

---

## Performance Tips

1. **Minimize packages**: Only load what you need
2. **Optimize images**: Use lower resolution
3. **Simplify math**: Reduce complex equations if possible
4. **Test incrementally**: Build document section by section
5. **Use standard classes**: Avoid overly complex custom classes

---

## Quick Reference

| Feature | Support |
|---------|---------|
| PDF Output | ✅ Full |
| Multi-page | ✅ Full |
| Math equations | ✅ Full |
| Tables | ✅ Full |
| Standard packages | ✅ Full |
| File upload | ✅ Full |
| External images | ⚠️ Limited |
| BibTeX | ❌ Not yet |
| Multiple files | ⚠️ Limited |
| Shell escape | ❌ Security |

---

## Version Information

- **Conversion Date**: October 2024
- **Original Purpose**: LaTeX equations to images
- **Current Purpose**: Full LaTeX documents to PDF
- **Backward Compatible**: Yes (simple equations still work)

---

For more information, see `CONVERSION_SUMMARY.md` for technical details.
