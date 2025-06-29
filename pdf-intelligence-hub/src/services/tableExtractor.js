import { aiService } from './aiService';

export class TableExtractor {
  constructor() {
    this.extractedTables = [];
    this.isProcessing = false;
  }

  async extractTablesFromDocument(textContent, figures = []) {
    this.isProcessing = true;
    this.extractedTables = [];

    try {
      const tables = [];

      // Process each page
      for (const pageData of textContent) {
        const pageTables = await this.extractTablesFromPage(pageData, figures);
        tables.push(...pageTables);
      }

      this.extractedTables = tables;
      return tables;
    } catch (error) {
      console.error('Table extraction failed:', error);
      throw error;
    } finally {
      this.isProcessing = false;
    }
  }

  async extractTablesFromPage(pageData, figures) {
    const { pageNum, text } = pageData;
    const tables = [];

    // Check if page contains table-like patterns
    if (!this.containsTablePatterns(text)) {
      return tables;
    }

    try {
      // Use AI to identify and structure tables
      const prompt = `
Analyze the following text from page ${pageNum} of a PDF document and extract any tables you find.
For each table:
1. Identify the table structure (rows, columns, headers)
2. Extract the data in a structured format
3. Provide a descriptive title for the table
4. Note the approximate location in the text

Text content:
${text}

Return your response as a JSON array of tables with this structure:
[
  {
    "title": "Descriptive title for the table",
    "headers": ["Column 1", "Column 2", "Column 3"],
    "rows": [
      ["Row 1 Col 1", "Row 1 Col 2", "Row 1 Col 3"],
      ["Row 2 Col 1", "Row 2 Col 2", "Row 2 Col 3"]
    ],
    "pageNum": ${pageNum},
    "location": "Brief description of where in the page",
    "confidence": 0.85
  }
]

If no tables are found, return an empty array [].
`;

      const response = await aiService.analyzeTable([{ text, pageNum }], prompt);
      
      if (response?.content) {
        const extractedTables = this.parseAIResponse(response.content, pageNum);
        tables.push(...extractedTables);
      }
    } catch (error) {
      console.warn(`Failed to extract tables from page ${pageNum}:`, error);
    }

    return tables;
  }

  containsTablePatterns(text) {
    // Simple heuristics to detect table-like content
    const patterns = [
      /\|.*\|.*\|/,  // Pipe-separated values
      /^\s*\d+\.?\s+\w+.*\d+.*$/m,  // Numbered rows with data
      /\t.*\t.*\t/,  // Tab-separated values
      /\b(table|figure|chart)\s+\d+/i,  // Table/Figure references
      /\b(row|column|cell)\b/i,  // Table terminology
      /^\s*[-+|]+\s*$/m,  // Table borders made with ASCII
      /^\s*[A-Za-z\s]+\s+[A-Za-z\s]+\s+[A-Za-z\s]+.*$/m  // Multi-column layout
    ];

    return patterns.some(pattern => pattern.test(text));
  }

  parseAIResponse(content, pageNum) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const tables = JSON.parse(jsonMatch[0]);
        return tables.map((table, index) => ({
          id: `table_${pageNum}_${index}`,
          ...table,
          pageNum,
          extractedAt: Date.now()
        }));
      }
    } catch (error) {
      console.warn('Failed to parse AI table extraction response:', error);
    }

    // Fallback: try to extract table manually from text
    return this.fallbackTableExtraction(content, pageNum);
  }

  fallbackTableExtraction(content, pageNum) {
    const tables = [];
    
    // Look for structured data patterns
    const lines = content.split('\n');
    let currentTable = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Detect table start
      if (this.isTableHeader(line)) {
        if (currentTable) {
          tables.push(currentTable);
        }
        
        currentTable = {
          id: `fallback_table_${pageNum}_${tables.length}`,
          title: `Table ${tables.length + 1} (Page ${pageNum})`,
          headers: this.parseTableRow(line),
          rows: [],
          pageNum,
          location: `Line ${i + 1}`,
          confidence: 0.6,
          extractedAt: Date.now()
        };
      }
      // Detect table rows
      else if (currentTable && this.isTableRow(line)) {
        const row = this.parseTableRow(line);
        if (row.length === currentTable.headers.length) {
          currentTable.rows.push(row);
        }
      }
      // Detect table end
      else if (currentTable && line === '') {
        tables.push(currentTable);
        currentTable = null;
      }
    }
    
    if (currentTable) {
      tables.push(currentTable);
    }
    
    return tables;
  }

  isTableHeader(line) {
    // Heuristics to detect table headers
    return line.includes('|') || line.includes('\t') || 
           /^[A-Za-z\s]+\s+[A-Za-z\s]+/.test(line);
  }

  isTableRow(line) {
    // Heuristics to detect table rows
    return line.includes('|') || line.includes('\t') || 
           /^\s*\w+.*\s+\w+/.test(line);
  }

  parseTableRow(line) {
    // Parse different table formats
    if (line.includes('|')) {
      return line.split('|').map(cell => cell.trim()).filter(cell => cell);
    } else if (line.includes('\t')) {
      return line.split('\t').map(cell => cell.trim()).filter(cell => cell);
    } else {
      // Split on multiple spaces
      return line.split(/\s{2,}/).map(cell => cell.trim()).filter(cell => cell);
    }
  }

  // Convert table to CSV format
  tableToCSV(table) {
    const rows = [table.headers, ...table.rows];
    return rows.map(row => 
      row.map(cell => 
        `"${cell.toString().replace(/"/g, '""')}"`
      ).join(',')
    ).join('\n');
  }

  // Convert table to HTML format
  tableToHTML(table) {
    let html = `<table class="extracted-table">\n`;
    html += `  <caption>${table.title}</caption>\n`;
    
    // Headers
    html += `  <thead>\n    <tr>\n`;
    table.headers.forEach(header => {
      html += `      <th>${header}</th>\n`;
    });
    html += `    </tr>\n  </thead>\n`;
    
    // Rows
    html += `  <tbody>\n`;
    table.rows.forEach(row => {
      html += `    <tr>\n`;
      row.forEach(cell => {
        html += `      <td>${cell}</td>\n`;
      });
      html += `    </tr>\n`;
    });
    html += `  </tbody>\n</table>`;
    
    return html;
  }

  // Export all tables in various formats
  exportTables(format = 'json') {
    switch (format.toLowerCase()) {
      case 'csv':
        return this.extractedTables.map(table => ({
          title: table.title,
          csv: this.tableToCSV(table),
          pageNum: table.pageNum
        }));
      
      case 'html':
        return this.extractedTables.map(table => ({
          title: table.title,
          html: this.tableToHTML(table),
          pageNum: table.pageNum
        }));
      
      case 'json':
      default:
        return this.extractedTables;
    }
  }

  getTables() {
    return this.extractedTables;
  }

  getTableCount() {
    return this.extractedTables.length;
  }

  isExtracting() {
    return this.isProcessing;
  }
}