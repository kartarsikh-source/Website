// Website lead catcher. Paste into Extensions > Apps Script of the "Website Leads" Google Sheet.
var NOTIFY_EMAIL = "dhaulkartar@gmail.com";
var HEADERS = ["name", "phone", "email", "message", "date", "lead_source", "page", "interest", "property_address"];

function doPost(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  if (p.website) { return ok_(); } // spam trap field was filled in

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Website Leads") || ss.getSheets()[0];
  if (sheet.getLastRow() === 0) { sheet.appendRow(HEADERS); }

  var row = [
    clean_(p.name), clean_(p.phone), clean_(p.email), clean_(p.message),
    new Date(), clean_(p.lead_source), clean_(p.page),
    clean_(p.interest), clean_(p.property_address)
  ];
  sheet.appendRow(row);

  var body =
    "New website lead\n\n" +
    "Name: " + row[0] + "\nPhone: " + row[1] + "\nEmail: " + row[2] + "\n" +
    "Interested in: " + row[7] + "\nProperty address: " + row[8] + "\n" +
    "Page: " + row[6] + "\nSource: " + row[5] + "\n\nMessage:\n" + row[3];
  MailApp.sendEmail(NOTIFY_EMAIL, "New website lead: " + row[0], body);

  return ok_();
}

function clean_(v) {
  v = v ? String(v).substring(0, 2000) : "";
  // stops a cell from being read as a formula
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function ok_() {
  return ContentService.createTextOutput("ok");
}
