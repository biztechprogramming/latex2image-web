var sampleDocument = `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath}
\\usepackage{geometry}
\\geometry{margin=1in}

\\title{Sample LaTeX Document}
\\author{LaTeX to PDF Converter}
\\date{\\today}

\\begin{document}

\\maketitle

\\section{Introduction}
This is a sample LaTeX document demonstrating the PDF conversion capability.

\\section{Mathematical Equations}
Here's a famous equation:
\\begin{equation}
E = mc^2
\\end{equation}

And the quadratic formula:
\\begin{equation}
x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}
\\end{equation}

\\section{Conclusion}
This document demonstrates that you can convert complete LaTeX documents to PDF.

\\end{document}`;

var hasShownBefore = false;

var ENDPOINT = '/convert';

$(document).ready(function() {
  function show(resultData) {
    function afterSlideUp() {
      var resultDataJSON;
      if ((resultDataJSON = JSON.parse(resultData)) && !resultDataJSON.error) {
        $('#downloadButton').attr('href', resultDataJSON.pdfURL);
        $('#resultCard').show();
        $('#errorAlert').hide();
      } else {
        $('#errorAlert').text(resultDataJSON.error || 'Invalid response received');
        $('#errorAlert').show();
        $('#resultCard').hide();

      }
      $('#result').slideDown(330);

      // Scroll window to bottom
      $("html, body").animate({
        scrollTop: $(document).height()
      }, 1000);

      hasShownBefore = true;
    }

    $('#result').slideUp(hasShownBefore ? 330 : 0, afterSlideUp);
  }

  // Handle file upload
  $('#latexFileInput').on('change', function(e) {
    var file = e.target.files[0];
    if (file) {
      var reader = new FileReader();
      reader.onload = function(e) {
        $('#latexInputTextArea').val(e.target.result);
      };
      reader.readAsText(file);
    }
  });

  $('#convertButton').click(function() {
    var latexInput = $('#latexInputTextArea').val();

    if (!latexInput) {
      show(JSON.stringify({ error: 'No LaTeX input provided.' }));
      return;
    }

    $('#result').slideUp(hasShownBefore ? 330 : 0);

    $('#convertButton').prop('disabled', true);
    $('#exampleButton').prop('disabled', true);
    $('#convertButtonText').html('Converting...');
    $('#convertSpinner').removeClass('d-none');
    $.ajax({
      url: ENDPOINT,
      type: 'POST',
      data: {
        latexInput: latexInput
      },
      success: function(data) {
        $('#convertButton').prop('disabled', false);
        $('#exampleButton').prop('disabled', false);
        $('#convertButtonText').html('Convert to PDF');
        $('#convertSpinner').addClass('d-none');
        show(data);
      },
      error: function() {
        $('#convertButton').prop('disabled', false);
        $('#exampleButton').prop('disabled', false);
        $('#convertButtonText').html('Convert to PDF');
        $('#convertSpinner').addClass('d-none');
        alert('Error communicating with server');
      }
    });
  });

  // Show and convert a sample document
  $('#exampleButton').click(function() {
    $('#latexInputTextArea').val(sampleDocument);
    $('#convertButton').click();
  });
});
