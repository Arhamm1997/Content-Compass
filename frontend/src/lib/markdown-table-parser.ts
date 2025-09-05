
import type { ContentCalendar, ContentCalendarEntry } from './types';

export function parseMarkdownTable(markdown: string): ContentCalendar {
  const lines = markdown.trim().split('\n').filter(line => line.trim() !== '' && !line.startsWith('```'));

  if (lines.length < 2) {
    return [];
  }

  const sanitizeHeader = (header: string): string => {
    return header
      .trim()
      .toLowerCase()
      // First, replace content within parentheses
      .replace(/\s*\([^)]*\)/g, '')
      // Then, replace remaining spaces with underscores
      .replace(/\s+/g, '_')
      // Finally, remove any characters that are not letters, numbers, or underscores
      .replace(/[^a-z0-9_]/g, '');
  }

  const headerLine = lines[0];
  // Remove leading and trailing pipes before splitting
  const cleanedHeaderLine = headerLine.replace(/^\||\|$/g, '');
  const headers = cleanedHeaderLine.split('|').map(h => h.trim()).filter(Boolean).map(sanitizeHeader);
  
  const separatorLineIndex = lines.findIndex(line => line.includes('---'));
  if (separatorLineIndex === -1) return [];
  
  const dataRows = lines.slice(separatorLineIndex + 1);

  return dataRows.map(row => {
    // Remove leading and trailing pipes from data rows as well
    const cleanedRow = row.replace(/^\||\|$/g, '');
    const values = cleanedRow.split('|').map(v => v.trim());
    
    const entry: ContentCalendarEntry = {};
    headers.forEach((header, index) => {
      if (values[index] !== undefined) {
        // Remove markdown bolding (**) from values
        entry[header] = values[index].replace(/\*\*/g, '');
      }
    });
    return entry;
  }).filter(entry => Object.values(entry).some(val => val && val.trim() !== ''));
}

    