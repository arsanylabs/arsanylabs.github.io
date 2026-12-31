import PDFDocument from 'pdfkit';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

export async function writeResume(path, person, cv, contacts, blocks) {
  const doc = new PDFDocument({
    size: 'A4', margin: 38, bufferPages: true,
    info: { Title: person.name + ' | ' + person.title, Author: person.name, CreationDate: new Date(0) }
  });
  const navy = '#102333';
  const width = doc.page.width - 76;
  function line(text, size, bold, gap, options = {}) {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(size).fillColor(bold ? navy : '#253342')
      .text(text, 38, doc.y, { width, lineGap: 1.3, ...options });
    doc.y += gap;
  }
  function heading(title) {
    doc.y += 5;
    line(title.toUpperCase(), 10, true, 1, { characterSpacing: 1 });
    doc.moveTo(38, doc.y).lineTo(38 + width, doc.y).strokeColor('#82919c').lineWidth(.6).stroke();
    doc.y += 6;
  }
  line(person.name, 24, true, 1);
  line(person.title + '   |   ' + cv.specialties, 11, true, 3);
  line(cv.location, 10, false, 3);
  let x = 38;
  for (const [label, link] of contacts) {
    doc.fontSize(9.3).fillColor(navy).text(label, x, doc.y, { link, underline: true, lineBreak: false });
    x += doc.widthOfString(label) + 16;
  }
  doc.y += 15;
  for (const [type, label, value] of blocks) {
    if (type === 'page') {
      doc.addPage();
      line(person.name + '   /   ' + person.title, 12, true, 4);
      heading('Experience continued');
    } else if (type === 'heading') heading(label);
    else if (type === 'job') line(label, 11.2, true, 5);
    else if (type === 'body') line(label, 10.4, false, 6);
    else {
      const size = type === 'skill' ? 10 : 10.4;
      line(label + ': ', size, true, 0, { continued: true });
      doc.font('Helvetica').fillColor('#253342').text(value);
      doc.y += type === 'skill' ? 3 : 7;
    }
  }
  const pages = doc.bufferedPageRange().count;
  for (let i = 0; i < pages; i++) {
    doc.switchToPage(i);
    doc.font('Helvetica').fontSize(9).fillColor('#465461').text(person.name + '    /    ' + (i + 1) + ' of ' + pages,
      38, 790, { width, align: 'right', lineBreak: false });
  }
  if (pages !== 2) throw new Error('Check the two-page résumé layout.');
  const done = pipeline(doc, createWriteStream(path));
  doc.end();
  await done;
}
