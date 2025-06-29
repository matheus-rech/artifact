export class ExportService {
  constructor() {
    this.canvas = null;
    this.context = null;
  }

  // Create a temporary canvas for combining PDF and annotations
  createCombinedCanvas(pdfCanvas, annotationCanvas) {
    if (!pdfCanvas) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = pdfCanvas.width;
    canvas.height = pdfCanvas.height;
    
    // Draw PDF content
    ctx.drawImage(pdfCanvas, 0, 0);
    
    // Draw annotations on top if they exist
    if (annotationCanvas) {
      ctx.drawImage(annotationCanvas, 0, 0);
    }
    
    return canvas;
  }

  // Export current page as image with annotations
  exportPageAsImage(pdfCanvas, annotationCanvas, filename = 'page', format = 'png') {
    const combinedCanvas = this.createCombinedCanvas(pdfCanvas, annotationCanvas);
    if (!combinedCanvas) return false;

    const mimeType = format === 'jpg' || format === 'jpeg' 
      ? 'image/jpeg' 
      : 'image/png';

    combinedCanvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, mimeType, 0.9);

    return true;
  }

  // Export annotations data as JSON
  exportAnnotationsData(annotations, documentId, filename = 'annotations') {
    const exportData = {
      documentId,
      totalAnnotations: annotations.length,
      exportedAt: new Date().toISOString(),
      annotations: annotations.map(annotation => ({
        id: annotation.id,
        type: annotation.type,
        tool: annotation.tool,
        color: annotation.color,
        size: annotation.size,
        points: annotation.points,
        timestamp: annotation.timestamp,
        pageNum: annotation.pageNum || 1
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }

  // Export Q&A session as text file
  exportQASession(qaPairs, documentName, filename = 'qa-session') {
    let content = `Q&A Session for: ${documentName}\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += `Total Questions: ${qaPairs.length}\n\n`;
    content += '='.repeat(80) + '\n\n';

    qaPairs.forEach((qa, index) => {
      content += `Question ${index + 1}:\n`;
      content += `${qa.question}\n\n`;
      content += `Answer:\n`;
      content += `${qa.answer?.text || 'No answer available'}\n\n`;
      
      if (qa.answer?.citations?.length) {
        content += `Citations:\n`;
        qa.answer.citations.forEach((citation, citIndex) => {
          content += `  ${citIndex + 1}. ${citation.text}`;
          if (citation.pageReference) {
            content += ` (${citation.pageReference})`;
          }
          content += '\n';
        });
        content += '\n';
      }
      
      content += '-'.repeat(40) + '\n\n';
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }

  // Export search results as text file
  exportSearchResults(searchResults, searchTerm, filename = 'search-results') {
    let content = `Search Results for: "${searchTerm}"\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += `Total Results: ${searchResults.length}\n\n`;
    content += '='.repeat(80) + '\n\n';

    searchResults.forEach((result, index) => {
      content += `Result ${index + 1}:\n`;
      content += `Page: ${result.pageNum}\n`;
      content += `Match: "${result.match}"\n`;
      content += `Context:\n${result.context}\n\n`;
      content += '-'.repeat(40) + '\n\n';
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }

  // Export comprehensive session data
  exportCompleteSession(sessionData, filename = 'session-export') {
    const {
      documentName,
      annotations = [],
      qaPairs = [],
      searchResults = [],
      tables = [],
      metadata = {}
    } = sessionData;

    const exportData = {
      metadata: {
        documentName,
        exportedAt: new Date().toISOString(),
        version: '1.0.0',
        ...metadata
      },
      statistics: {
        totalAnnotations: annotations.length,
        totalQuestions: qaPairs.length,
        totalSearchResults: searchResults.length,
        totalTables: tables.length
      },
      annotations,
      qaPairs,
      searchResults,
      tables
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }

  // Generate report as HTML
  generateHTMLReport(sessionData, filename = 'session-report') {
    const {
      documentName,
      annotations = [],
      qaPairs = [],
      searchResults = [],
      tables = [],
      metadata = {}
    } = sessionData;

    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDF Intelligence Hub - Session Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; margin: 40px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
        h2 { color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-top: 30px; }
        .metadata { background: #f9fafb; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .stat-card { background: #eff6ff; padding: 15px; border-radius: 6px; text-align: center; }
        .stat-number { font-size: 2em; font-weight: bold; color: #2563eb; }
        .qa-item { background: #f8fafc; padding: 15px; margin: 10px 0; border-radius: 6px; border-left: 4px solid #10b981; }
        .question { font-weight: 600; color: #374151; margin-bottom: 8px; }
        .answer { color: #6b7280; }
        .citations { margin-top: 10px; font-size: 0.9em; }
        .citation { background: #fef3c7; padding: 3px 8px; border-radius: 3px; margin: 2px; display: inline-block; }
        .table-container { overflow-x: auto; margin: 10px 0; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #f9fafb; font-weight: 600; }
        .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 0.9em; border-top: 1px solid #e5e7eb; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>PDF Intelligence Hub - Session Report</h1>
        
        <div class="metadata">
            <h3>Document Information</h3>
            <p><strong>Document:</strong> ${documentName}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        </div>

        <div class="stats">
            <div class="stat-card">
                <div class="stat-number">${annotations.length}</div>
                <div>Annotations</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${qaPairs.length}</div>
                <div>Q&A Pairs</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${searchResults.length}</div>
                <div>Search Results</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${tables.length}</div>
                <div>Tables Extracted</div>
            </div>
        </div>
`;

    // Add Q&A Section
    if (qaPairs.length > 0) {
      html += `
        <h2>Questions & Answers (${qaPairs.length})</h2>
`;
      qaPairs.forEach((qa, index) => {
        html += `
        <div class="qa-item">
            <div class="question">Q${index + 1}: ${qa.question}</div>
            <div class="answer">${qa.answer?.text || 'No answer available'}</div>
`;
        if (qa.answer?.citations?.length) {
          html += `
            <div class="citations">
                <strong>Citations:</strong>
`;
          qa.answer.citations.forEach(citation => {
            html += `<span class="citation">${citation.text}</span>`;
          });
          html += `
            </div>
`;
        }
        html += `
        </div>
`;
      });
    }

    // Add Tables Section
    if (tables.length > 0) {
      html += `
        <h2>Extracted Tables (${tables.length})</h2>
`;
      tables.forEach((table, index) => {
        html += `
        <h3>${table.title}</h3>
        <p><em>Page ${table.pageNum} - ${table.rows.length} rows, ${table.headers.length} columns</em></p>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
`;
        table.headers.forEach(header => {
          html += `<th>${header}</th>`;
        });
        html += `
                    </tr>
                </thead>
                <tbody>
`;
        table.rows.forEach(row => {
          html += `<tr>`;
          row.forEach(cell => {
            html += `<td>${cell}</td>`;
          });
          html += `</tr>`;
        });
        html += `
                </tbody>
            </table>
        </div>
`;
      });
    }

    html += `
        <div class="footer">
            <p>Generated by PDF Intelligence Hub</p>
            <p>Powered by AI-driven document analysis</p>
        </div>
    </div>
</body>
</html>
`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return true;
  }

  // Import session data from file
  async importSessionData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          resolve(data);
        } catch (error) {
          reject(new Error('Invalid JSON file format'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
}