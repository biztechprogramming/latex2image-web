const fs = require('fs');
const fsPromises = fs.promises;
const shell = require('shelljs');
const express = require('express');
const promiseRouter = require('express-promise-router');
const queue = require('express-queue');
const Promise = require('bluebird');

const port = 3001;

const staticDir = 'static';
const tempDir = 'temp';
const outputDir = 'output';
const httpOutputDir = 'output';

// Note: No longer using validFormats or scaleMap as we're generating PDFs only

// Security: Still block dangerous commands that could execute system commands
const unsupportedCommands = ['\\write18', '\\immediate'];

const app = express();

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Allow static html files and output files to be accessible
app.use('/', express.static(staticDir));
app.use('/output', express.static(outputDir));

const conversionRouter = promiseRouter();
app.use(conversionRouter);

// Queue requests to ensure that only one is processed at a time, preventing
// multiple concurrent Docker containers from exhausting system resources
conversionRouter.use(queue({ activeLimit: 1, queuedLimit: -1 }));

// Conversion request endpoint
conversionRouter.post('/convert', async (req, res) => {
  const id = generateID(); // Generate a unique ID for this request

  try {
    if (!req.body.latexInput) {
      res.end(JSON.stringify({ error: 'No LaTeX input provided.' }));
      return;
    }

    const unsupportedCommandsPresent = unsupportedCommands.filter(cmd => req.body.latexInput.includes(cmd));
    if (unsupportedCommandsPresent.length > 0) {
      res.end(JSON.stringify({ error: `Unsupported command(s) found: ${unsupportedCommandsPresent.join(', ')}. Please remove them and try again.` }));
      return;
    }

    const latexInput = req.body.latexInput.trim();

    // Generate and write the .tex file
    await fsPromises.mkdir(`${tempDir}/${id}`);

    // Check if input is a complete LaTeX document or just content to wrap
    const isCompleteDocument = latexInput.includes('\\documentclass');
    const texContent = isCompleteDocument ? latexInput : getLatexTemplate(latexInput);

    await fsPromises.writeFile(`${tempDir}/${id}/document.tex`, texContent);

    // Run the LaTeX compiler and generate a PDF file
    await execAsync(getDockerCommand(id));

    const inputPdfFileName = `${tempDir}/${id}/document.pdf`;
    const outputFileName = `${outputDir}/doc-${id}.pdf`;

    // Check if PDF was generated successfully
    if (!fs.existsSync(inputPdfFileName)) {
      // Try to read the log file for detailed error information
      const logFileName = `${tempDir}/${id}/document.log`;
      let errorDetail = 'Please check your LaTeX syntax.';

      if (fs.existsSync(logFileName)) {
        try {
          const logContent = await fsPromises.readFile(logFileName, 'utf8');
          // Extract key error lines from the log
          const errorLines = logContent.split('\n').filter(line =>
            line.includes('! LaTeX Error') ||
            line.includes('! Error') ||
            line.includes('not found') ||
            line.includes('Fatal error')
          ).slice(0, 5); // Limit to first 5 error lines

          if (errorLines.length > 0) {
            errorDetail = errorLines.join('\n');
          }
        } catch (logError) {
          // If we can't read the log, use generic message
        }
      }

      await cleanupTempFilesAsync(id);
      res.end(JSON.stringify({ error: `PDF compilation failed. ${errorDetail}` }));
      return;
    }

    // Copy the PDF to the output directory
    await fsPromises.copyFile(inputPdfFileName, outputFileName);

    await cleanupTempFilesAsync(id);
    res.end(JSON.stringify({ pdfURL: `${httpOutputDir}/doc-${id}.pdf` }));

  // An exception occurred somewhere, return an error
  } catch (e) {
    console.error(e);
    await cleanupTempFilesAsync(id);
    res.end(JSON.stringify({ error: 'Error converting LaTeX to PDF. Please ensure the input is valid.' }));
  }
});

// Create temp and output directories if they don't exist yet
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir);
}
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

// Start the server
app.listen(port, () => console.log(`LaTeX to PDF converter listening at http://localhost:${port}`));

//// Helper functions

// Get the LaTeX document template for the requested equation
function getLatexTemplate(equation) {
  return `
    \\documentclass[12pt]{article}
    \\usepackage{amsmath}
    \\usepackage{amssymb}
    \\usepackage{amsfonts}
    \\usepackage{xcolor}
    \\usepackage{siunitx}
    \\usepackage[utf8]{inputenc}
    \\thispagestyle{empty}
    \\begin{document}
    ${equation}
    \\end{document}`;
}

// Get the final command responsible for launching the Docker container and generating a PDF file
function getDockerCommand(id) {
  // Commands to run within the container
  const containerCmds = `
    # Prevent LaTeX from reading/writing files in parent directories
    echo 'openout_any = p\nopenin_any = p' > /tmp/texmf.cnf
    export TEXMFCNF='/tmp:'

    # Compile .tex file to .pdf file. Timeout kills it after 30 seconds if held up
    # Using pdflatex instead of latex for direct PDF output
    timeout 30 pdflatex -no-shell-escape -interaction=nonstopmode document.tex`;

  // Start the container in the appropriate directory and run commands within it.
  // Files in this directory will be accessible under /data within the container.
  return `
    cd ${tempDir}/${id}
    docker run --rm -i --user="$(id -u):$(id -g)" \
        --net=none -v "$PWD":/data "blang/latex:ubuntu" \
        /bin/bash -c "${containerCmds}"`;
}

// Deletes temporary files created during a conversion request
function cleanupTempFilesAsync(id) {
  return fsPromises.rmdir(`${tempDir}/${id}`, { recursive: true });
}

// Execute a shell command
function execAsync(cmd, opts = {}) {
  return new Promise((resolve, reject) => {
    shell.exec(cmd, opts, (code, stdout, stderr) => {
      if (code != 0) reject(new Error(stderr));
      else resolve(stdout);
    });
  });
}

function generateID() {
  // Generate a random 16-char hexadecimal ID
  let output = '';
  for (let i = 0; i < 16; i++) {
    output += '0123456789abcdef'.charAt(Math.floor(Math.random() * 16));
  }
  return output;
}
