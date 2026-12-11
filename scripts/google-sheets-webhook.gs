/**
 * OpenVolta — sondaggio verso Google Sheets.
 *
 * Installazione:
 * 1. Crea un nuovo foglio Google con il tuo account scolastico.
 * 2. Intestazioni nella riga 1 del primo foglio:
 *    Data e ora | ID biglietto | Codice biglietto | Nome sul biglietto |
 *    N. persone | Posizione | Nome | Cognome |
 *    Scuola o classe di provenienza | Preferenza (valore) | Preferenza | Tappe
 * 3. Apri Estensioni -> Apps Script e incolla tutto questo file.
 * 4. Sostituisci CAMBIA-QUESTO-TOKEN con una frase lunga e casuale.
 *    La stessa frase va salvata nel sito come GOOGLE_SHEETS_TOKEN.
 * 5. Premere Esegui -> doPost una volta e autorizza l'accesso al foglio.
 * 6. Distribuisci -> Nuova distribuzione -> App web.
 *    Esegui come: me. Chi puo accedere: chiunque.
 * 7. Copia l'URL della distribuzione e salvalo nel sito come
 *    GOOGLE_SHEETS_WEBHOOK_URL. Non metterlo nelle pagine pubbliche.
 */

const SHEET_SHARE_TOKEN = 'CAMBIA-QUESTO-TOKEN'

function stringifyCell_(value) {
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}')

    if (!payload.token || payload.token !== SHEET_SHARE_TOKEN) {
      return json_({ ok: false, error: 'Token non valido' })
    }

    const respondents = Array.isArray(payload.respondents) ? payload.respondents : []
    if (!payload.assignmentId || respondents.length === 0) {
      return json_({ ok: false, error: 'Dati mancanti' })
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet()
    const submittedAt = payload.submittedAt || new Date().toISOString()
    const rows = respondents.map(function (person) {
      return [
        submittedAt,
        stringifyCell_(payload.assignmentId),
        stringifyCell_(payload.scanCode),
        stringifyCell_(payload.ticketName),
        stringifyCell_(payload.groupSize),
        stringifyCell_(person.position),
        stringifyCell_(person.firstName),
        stringifyCell_(person.lastName),
        stringifyCell_(person.origin),
        stringifyCell_(person.preference),
        stringifyCell_(person.preferenceLabel),
        stringifyCell_(payload.stationSlugs),
      ]
    })

    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows)
    SpreadsheetApp.flush()

    return json_({ ok: true, rows: rows.length })
  } catch (error) {
    return json_({ ok: false, error: String(error) })
  }
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  )
}
