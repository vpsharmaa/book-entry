'use strict';

const STORAGE_KEY = 'accessibleBookEntry.books.v1';
const FIELDS = ['S.No', 'Book Name', 'Author', 'Publisher', 'Edition Year', 'ISBN', 'Category (DDC Number)'];
let books = loadBooks();
let editingSerial = null;

const $ = (id) => document.getElementById(id);
const status = $('status');

function announce(message) {
  status.textContent = '';
  window.setTimeout(() => { status.textContent = message; }, 20);
}

function loadBooks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveBooks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    return true;
  } catch (error) {
    announce('The browser could not save the catalogue. Please check available storage or export your data.');
    return false;
  }
}

function nextSerial() {
  return String(books.reduce((max, book) => Math.max(max, Number(book['S.No']) || 0), 0) + 1);
}

function showPanel(name) {
  ['add', 'view', 'search', 'edit'].forEach((item) => {
    $(`${item}-panel`).hidden = item !== name;
    const button = document.querySelector(`[data-view="${item}"]`);
    if (item === name) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (name === 'view') renderBooks($('all-books'), books, 'All books');
  if (name === 'edit') {
    $('edit-form').hidden = true;
    $('edit-serial').focus();
  } else {
    $(`${name}-heading`).focus?.();
  }
}

function renderBooks(container, records, caption) {
  container.replaceChildren();
  if (!records.length) {
    const message = document.createElement('p');
    message.textContent = 'No books available.';
    container.append(message);
    return;
  }
  const table = document.createElement('table');
  const cap = document.createElement('caption');
  cap.textContent = `${caption}: ${records.length} book${records.length === 1 ? '' : 's'}`;
  table.append(cap);
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  FIELDS.forEach((field) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = field;
    headRow.append(th);
  });
  thead.append(headRow);
  table.append(thead);
  const tbody = document.createElement('tbody');
  records.forEach((book) => {
    const row = document.createElement('tr');
    FIELDS.forEach((field) => {
      const cell = document.createElement('td');
      cell.textContent = book[field] || '';
      row.append(cell);
    });
    tbody.append(row);
  });
  table.append(tbody);
  container.append(table);
}

document.querySelectorAll('[data-view]').forEach((button) => {
  button.addEventListener('click', () => {
    showPanel(button.dataset.view);
    if (button.dataset.view !== 'edit') {
      const heading = $(`${button.dataset.view}-heading`);
      if (heading) heading.setAttribute('tabindex', '-1');
      heading?.focus();
    }
  });
});

$('add-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('book-name').value.trim();
  const author = $('author').value.trim();
  if (!name) { $('book-name').focus(); announce('Book name cannot be empty.'); return; }
  if (!author) { $('author').focus(); announce('Author cannot be empty.'); return; }
  books.push({
    'S.No': nextSerial(), 'Book Name': name, 'Author': author,
    'Publisher': $('publisher').value.trim(),
    'Edition Year': $('edition-year').value.trim(),
    'ISBN': $('isbn').value.trim(),
    'Category (DDC Number)': $('ddc-category').value.trim()
  });
  if (saveBooks()) {
    $('add-form').reset();
    $('book-name').focus();
    announce('Book saved successfully. Serial number ' + books[books.length - 1]['S.No'] + '.');
  }
});

$('search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const term = $('search-term').value.trim().toLocaleLowerCase();
  const found = term ? books.filter((book) =>
    (book['Book Name'] || '').toLocaleLowerCase().includes(term) ||
    (book.Author || '').toLocaleLowerCase().includes(term) ||
    (book['Category (DDC Number)'] || '').toLocaleLowerCase().includes(term)
  ) : [];
  renderBooks($('search-results'), found, 'Search results');
  announce(term ? `${found.length} matching book${found.length === 1 ? '' : 's'} found.` : 'Enter a book name or author to search.');
});

$('clear-search').addEventListener('click', () => {
  $('search-form').reset();
  $('search-results').replaceChildren();
  $('search-term').focus();
  announce('Search cleared.');
});

$('find-edit-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const serial = $('edit-serial').value.trim();
  const book = books.find((item) => String(item['S.No']) === serial);
  if (!book) {
    $('edit-form').hidden = true;
    announce('Serial number not found.');
    $('edit-serial').focus();
    return;
  }
  editingSerial = serial;
  $('edit-name').value = book['Book Name'] || '';
  $('edit-author').value = book.Author || '';
  $('edit-publisher').value = book.Publisher || '';
  $('edit-year').value = book['Edition Year'] || '';
  $('edit-isbn').value = book.ISBN || '';
  $('edit-ddc-category').value = book['Category (DDC Number)'] || '';
  $('edit-form').hidden = false;
  $('edit-name').focus();
  announce(`Book ${serial} found. Edit the fields and save changes.`);
});

$('edit-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const book = books.find((item) => String(item['S.No']) === editingSerial);
  if (!book) { announce('The selected book could not be found.'); return; }
  const name = $('edit-name').value.trim();
  const author = $('edit-author').value.trim();
  if (!name || !author) { announce('Book name and author cannot be empty.'); return; }
  book['Book Name'] = name;
  book.Author = author;
  book.Publisher = $('edit-publisher').value.trim();
  book['Edition Year'] = $('edit-year').value.trim();
  book.ISBN = $('edit-isbn').value.trim();
  book['Category (DDC Number)'] = $('edit-ddc-category').value.trim();
  if (saveBooks()) {
    $('edit-form').hidden = true;
    $('edit-serial').value = '';
    $('edit-serial').focus();
    announce('Book updated successfully.');
  }
});

$('cancel-edit').addEventListener('click', () => {
  $('edit-form').hidden = true;
  $('edit-serial').focus();
  announce('Editing cancelled.');
});

function csvEscape(value) {
  const text = String(value ?? '');
  return '"' + text.replace(/"/g, '""') + '"';
}

$('export-csv').addEventListener('click', () => {
  const lines = [FIELDS.map(csvEscape).join(',')];
  books.forEach((book) => lines.push(FIELDS.map((field) => csvEscape(book[field] || '')).join(',')));
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'books.csv';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  announce('CSV backup download started.');
});

// CSV parser supports quoted fields, commas and escaped quotation marks.
function parseCSV(text) {
  const rows = [];
  let row = [], value = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (ch === '"') quoted = false;
      else value += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(value); value = ''; }
    else if (ch === '\n') { row.push(value.replace(/\r$/, '')); rows.push(row); row = []; value = ''; }
    else value += ch;
  }
  if (value.length || row.length) { row.push(value.replace(/\r$/, '')); rows.push(row); }
  return rows;
}

$('import-csv').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const rows = parseCSV((await file.text()).replace(/^\ufeff/, ''));
    if (rows.length < 2) throw new Error('The CSV file contains no book records.');
    const headers = rows[0].map((header) => header.trim());
    const required = ['Book Name', 'Author'];
    if (!required.every((field) => headers.includes(field))) {
      throw new Error('CSV must contain Book Name and Author columns.');
    }
    let added = 0;
    rows.slice(1).forEach((cells) => {
      if (!cells.some((cell) => cell.trim())) return;
      const record = {};
      headers.forEach((header, index) => { record[header] = (cells[index] || '').trim(); });
      if (!record['Book Name'] || !record.Author) return;
      books.push({
        'S.No': nextSerial(), 'Book Name': record['Book Name'], Author: record.Author,
        Publisher: record.Publisher || '', 'Edition Year': record['Edition Year'] || '',
        ISBN: record.ISBN || '',
        'Category (DDC Number)': record['Category (DDC Number)'] || record['DDC Number'] || record.Category || ''
      });
      added++;
    });
    if (saveBooks()) announce(`${added} book record${added === 1 ? '' : 's'} imported.`);
  } catch (error) {
    announce('Import failed: ' + error.message);
  } finally {
    event.target.value = '';
  }
});

showPanel('add');
