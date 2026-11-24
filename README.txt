ACCESSIBLE BOOK ENTRY — HTML / CSS / JAVASCRIPT

Files
- index.html: page structure and forms
- styles.css: readable layout and visible keyboard focus
- app.js: add, view, search, edit, persistence and CSV import/export

How to run
1. Extract the ZIP file into a folder.
2. Open index.html in Microsoft Edge or another modern browser.
3. Use Tab and Shift+Tab to move through controls; press Enter or Space on buttons.
4. The app stores records in the browser's local storage on this device and browser.

Important data note
A web page cannot automatically read and overwrite books.csv on your computer for security reasons.
This version saves data in browser storage. Use "Export Books to CSV" to create books.csv as a backup.
Use "Import Books from CSV" to add records from an existing CSV file. Keep regular backups.
Browser storage is separate for each browser and may be cleared by browser cleanup.

Accessibility
- Semantic headings, navigation, main landmark, labelled form controls
- Skip link, keyboard-operable buttons and visible focus indicator
- Screen-reader status announcements for save, search, edit and import actions
- Accessible table with caption and column headers
- Required Book Name and Author fields

The app follows the supplied Python program's main functions and fields:
S.No, Book Name, Author, Publisher, Edition Year and ISBN.


DDC CATEGORY FIELD
- Add and edit forms include an optional "Category (DDC Number)" field.
- The number is shown in the catalogue and included in CSV export.
- Search accepts a DDC number as well as a book name or author.
- Older CSV files without this field remain importable.
- The field is intentionally free text so the cataloguer can enter the
  appropriate DDC number, including decimal subdivisions. The app does not
  automatically assign or validate DDC numbers.
