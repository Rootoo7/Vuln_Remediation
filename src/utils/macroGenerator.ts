/**
 * Excel Macro (VBA) and Office Script Generator for Vulnerability Remediations
 */

export interface MacroConfig {
  sheetName: string;
  startRow: number;
  titleCol: string;
  severityCol: string;
  descCol: string;
  impactCol: string;
  mitigationCol: string;
  codePatchCol: string;
  verificationCol: string;
  effortCol: string;
  techStack: string;
  apiUrl: string;
  useAiApi: boolean;
}

export const DEFAULT_MACRO_CONFIG: MacroConfig = {
  sheetName: 'Vulnerabilities',
  startRow: 2,
  titleCol: 'B',
  severityCol: 'C',
  descCol: 'D',
  impactCol: 'E',
  mitigationCol: 'F',
  codePatchCol: 'G',
  verificationCol: 'H',
  effortCol: 'I',
  techStack: 'Node.js / TypeScript',
  apiUrl: window.location.origin ? `${window.location.origin}/api/mitigate` : 'https://your-server.com/api/mitigate',
  useAiApi: true,
};

/**
 * Generates ready-to-run Microsoft Excel VBA (.bas) Macro module
 */
export function generateVbaMacroCode(config: MacroConfig): string {
  const {
    sheetName,
    startRow,
    titleCol,
    severityCol,
    descCol,
    impactCol,
    mitigationCol,
    codePatchCol,
    verificationCol,
    effortCol,
    techStack,
    apiUrl,
    useAiApi,
  } = config;

  return `' ==============================================================================
' MODULE: VulnRemediate_Engine.bas
' PURPOSE: Reads vulnerability Description & Impact from the active sheet and
'          generates the most optimized developer mitigation and codebase patch
'          immediately ready to implement.
' INSTRUCTIONS:
' 1. Open Microsoft Excel and press ALT + F11 to open the VBA Editor.
' 2. In the menu, click "Insert" -> "Module".
' 3. Paste this entire code into the module window.
' 4. Return to Excel, press ALT + F8, select "GenerateVulnerabilityMitigations", and click "Run".
' ==============================================================================

Option Explicit

Public Sub GenerateVulnerabilityMitigations()
    Dim ws As Worksheet
    Dim lastRow As Long
    Dim r As Long
    Dim titleText As String
    Dim severityText As String
    Dim descText As String
    Dim impactText As String
    Dim mitigationText As String
    Dim patchCode As String
    Dim verifyText As String
    Dim effortText As String
    Dim processedCount As Long
    Dim errorCount As Long
    
    On Error GoTo ErrorHandler
    
    ' Optimize Excel performance during macro run
    Application.ScreenUpdating = False
    Application.Calculation = xlCalculationManual
    Application.StatusBar = "VulnRemediate: Analyzing vulnerability spreadsheet..."
    
    Set ws = ActiveSheet
    
    ' Ensure header titles exist in output columns
    Call SetupHeaders(ws)
    
    ' Find last occupied row based on Description or Impact column
    lastRow = ws.Cells(ws.Rows.Count, "${descCol}").End(xlUp).Row
    If lastRow < ${startRow} Then
        lastRow = ws.Cells(ws.Rows.Count, "${impactCol}").End(xlUp).Row
    End If
    
    If lastRow < ${startRow} Then
        MsgBox "No vulnerability data found starting at row ${startRow}.", vbExclamation, "VulnRemediate Macro"
        GoTo CleanUp
    End If
    
    processedCount = 0
    errorCount = 0
    
    ' Loop through every vulnerability row
    For r = ${startRow} To lastRow
        titleText = Trim(CStr(ws.Range("${titleCol}" & r).Value))
        severityText = Trim(CStr(ws.Range("${severityCol}" & r).Value))
        descText = Trim(CStr(ws.Range("${descCol}" & r).Value))
        impactText = Trim(CStr(ws.Range("${impactCol}" & r).Value))
        
        ' Skip empty rows
        If Len(descText) > 0 Or Len(impactText) > 0 Then
            Application.StatusBar = "Processing Row " & r & " of " & lastRow & " (" & titleText & ")..."
            
            mitigationText = ""
            patchCode = ""
            verifyText = ""
            effortText = ""
            
            ${
              useAiApi
                ? `' Attempt AI-powered remote remediation via API
            Dim success As Boolean
            success = CallMitigationApi(titleText, severityText, descText, impactText, "${techStack}", _
                                        mitigationText, patchCode, verifyText, effortText)
            
            ' If API call fails or offline, smoothly fallback to built-in rule engine
            If Not success Then
                Call StandaloneRuleEngine(titleText, descText, impactText, "${techStack}", _
                                          mitigationText, patchCode, verifyText, effortText)
            End If`
                : `' Standalone Offline Remediation Mode
            Call StandaloneRuleEngine(titleText, descText, impactText, "${techStack}", _
                                      mitigationText, patchCode, verifyText, effortText)`
            }
            
            ' Populate output columns
            ws.Range("${mitigationCol}" & r).Value = mitigationText
            ws.Range("${codePatchCol}" & r).Value = patchCode
            ws.Range("${verificationCol}" & r).Value = verifyText
            ws.Range("${effortCol}" & r).Value = effortText
            
            ' Apply cell formatting
            ws.Range("${mitigationCol}" & r).WrapText = True
            ws.Range("${codePatchCol}" & r).WrapText = True
            ws.Range("${codePatchCol}" & r).Font.Name = "Consolas"
            ws.Range("${codePatchCol}" & r).Font.Size = 9
            ws.Range("${verificationCol}" & r).WrapText = True
            ws.Range("${effortCol}" & r).HorizontalAlignment = xlCenter
            
            processedCount = processedCount + 1
        End If
    Next r
    
    ' Auto-fit row heights and adjust columns for clean reading
    ws.Columns("${mitigationCol}").ColumnWidth = 38
    ws.Columns("${codePatchCol}").ColumnWidth = 46
    ws.Columns("${verificationCol}").ColumnWidth = 32
    ws.Columns("${effortCol}").ColumnWidth = 16
    
    ' Generate native Excel Summary Matrix & Charts
    Call CreateRemediationMatrixCharts(ws, ${startRow}, "${severityCol}", "${mitigationCol}", "${descCol}")
    
    Application.StatusBar = False
    Application.ScreenUpdating = True
    Application.Calculation = xlCalculationAutomatic
    
    MsgBox "Remediation complete! " & vbCrLf & _
           "Successfully generated optimized mitigations, developer code patches, and Executive Matrix Charts for " & _
           processedCount & " vulnerabilities.", vbInformation, "VulnRemediate Macro Finished"
    Exit Sub

ErrorHandler:
    MsgBox "An error occurred during macro execution: " & Err.Description, vbCritical, "VulnRemediate Error"
    
CleanUp:
    Application.StatusBar = False
    Application.ScreenUpdating = True
    Application.Calculation = xlCalculationAutomatic
End Sub

' ------------------------------------------------------------------------------
' HELPER: Ensure clean, professional headers in the target columns
' ------------------------------------------------------------------------------
Private Sub SetupHeaders(ByRef ws As Worksheet)
    Dim headerRow As Long
    headerRow = ${startRow} - 1
    If headerRow < 1 Then headerRow = 1
    
    With ws.Range("${mitigationCol}" & headerRow)
        .Value = "Optimized Mitigation (Developer Fix)"
        .Font.Bold = True
        .Interior.Color = RGB(224, 242, 254) ' Light blue
        .Font.Color = RGB(3, 105, 161)
    End With
    
    With ws.Range("${codePatchCol}" & headerRow)
        .Value = "Immediate Code Patch / Snippet"
        .Font.Bold = True
        .Interior.Color = RGB(220, 252, 231) ' Light green
        .Font.Color = RGB(21, 128, 61)
    End With
    
    With ws.Range("${verificationCol}" & headerRow)
        .Value = "Verification Step / Test Assertion"
        .Font.Bold = True
        .Interior.Color = RGB(254, 243, 199) ' Light amber
        .Font.Color = RGB(180, 83, 9)
    End With
    
    With ws.Range("${effortCol}" & headerRow)
        .Value = "Remediation Effort"
        .Font.Bold = True
        .Interior.Color = RGB(243, 244, 246)
        .Font.Color = RGB(55, 65, 81)
        .HorizontalAlignment = xlCenter
    End With
End Sub

' ------------------------------------------------------------------------------
' CHARTS & KPI MATRIX GENERATOR:
' Automatically builds summary tables and native Excel Charts on the worksheet
' ------------------------------------------------------------------------------
Private Sub CreateRemediationMatrixCharts(ByRef ws As Worksheet, ByVal startRow As Long, _
                                          ByVal sevCol As String, ByVal mitCol As String, _
                                          ByVal descCol As String)
    Dim lastRow As Long
    Dim r As Long
    Dim critCount As Long, highCount As Long, medCount As Long, lowCount As Long
    Dim mitCount As Long, pendCount As Long
    Dim sevVal As String
    Dim kpiCol As String
    Dim valCol As String
    Dim chartObj As ChartObject
    Dim existingChart As ChartObject
    
    On Error Resume Next
    
    lastRow = ws.Cells(ws.Rows.Count, descCol).End(xlUp).Row
    If lastRow < startRow Then Exit Sub
    
    critCount = 0: highCount = 0: medCount = 0: lowCount = 0
    mitCount = 0: pendCount = 0
    
    For r = startRow To lastRow
        sevVal = UCase(Trim(CStr(ws.Range(sevCol & r).Value)))
        If InStr(sevVal, "CRIT") > 0 Then
            critCount = critCount + 1
        ElseIf InStr(sevVal, "HIGH") > 0 Then
            highCount = highCount + 1
        ElseIf InStr(sevVal, "MED") > 0 Then
            medCount = medCount + 1
        ElseIf InStr(sevVal, "LOW") > 0 Then
            lowCount = lowCount + 1
        End If
        
        If Len(Trim(CStr(ws.Range(mitCol & r).Value))) > 0 Then
            mitCount = mitCount + 1
        Else
            pendCount = pendCount + 1
        End If
    Next r
    
    ' Position KPI matrix in Column L & M
    kpiCol = "L"
    valCol = "M"
    
    ' Delete old chart objects if re-running
    For Each existingChart In ws.ChartObjects
        If existingChart.Name Like "VulnChart*" Then
            existingChart.Delete
        End If
    Next existingChart
    
    ' Table 1: Severity Matrix Data
    ws.Range(kpiCol & "1").Value = "Severity Matrix"
    ws.Range(valCol & "1").Value = "Count"
    ws.Range(kpiCol & "1:" & valCol & "1").Font.Bold = True
    ws.Range(kpiCol & "1:" & valCol & "1").Interior.Color = RGB(241, 245, 249)
    
    ws.Range(kpiCol & "2").Value = "Critical"
    ws.Range(valCol & "2").Value = critCount
    ws.Range(kpiCol & "3").Value = "High"
    ws.Range(valCol & "3").Value = highCount
    ws.Range(kpiCol & "4").Value = "Medium"
    ws.Range(valCol & "4").Value = medCount
    ws.Range(kpiCol & "5").Value = "Low"
    ws.Range(valCol & "5").Value = lowCount
    
    ' Table 2: Mitigation Status
    ws.Range(kpiCol & "7").Value = "Remediation Status"
    ws.Range(valCol & "7").Value = "Count"
    ws.Range(kpiCol & "7:" & valCol & "7").Font.Bold = True
    ws.Range(kpiCol & "7:" & valCol & "7").Interior.Color = RGB(241, 245, 249)
    
    ws.Range(kpiCol & "8").Value = "Mitigated Code Patches"
    ws.Range(valCol & "8").Value = mitCount
    ws.Range(kpiCol & "9").Value = "Pending Fixes"
    ws.Range(valCol & "9").Value = pendCount
    
    ws.Columns(kpiCol).ColumnWidth = 24
    ws.Columns(valCol).ColumnWidth = 10
    
    ' Insert Excel Native Clustered Column Chart for Severity
    Set chartObj = ws.ChartObjects.Add(Left:=ws.Range(kpiCol & "11").Left, Top:=ws.Range(kpiCol & "11").Top, Width:=360, Height:=200)
    chartObj.Name = "VulnChart_Severity"
    With chartObj.Chart
        .SetSourceData Source:=ws.Range(kpiCol & "1:" & valCol & "5")
        .ChartType = xlColumnClustered
        .HasTitle = True
        .ChartTitle.Text = "Vulnerability Severity Matrix"
        .Legend.Delete
    End With
    
    ' Insert Excel Native Doughnut / Pie Chart for Remediation Status
    Set chartObj = ws.ChartObjects.Add(Left:=ws.Range(kpiCol & "25").Left, Top:=ws.Range(kpiCol & "25").Top, Width:=360, Height:=200)
    chartObj.Name = "VulnChart_Status"
    With chartObj.Chart
        .SetSourceData Source:=ws.Range(kpiCol & "7:" & valCol & "9")
        .ChartType = xlDoughnut
        .HasTitle = True
        .ChartTitle.Text = "Remediation Progress Rate"
    End With
    
    On Error GoTo 0
End Sub

${
  useAiApi
    ? `' ------------------------------------------------------------------------------
' API CONNECTOR: Connects to VulnRemediate AI service via HTTP POST
' ------------------------------------------------------------------------------
Private Function CallMitigationApi(ByVal vTitle As String, ByVal vSeverity As String, _
                                   ByVal vDesc As String, ByVal vImpact As String, _
                                   ByVal vTech As String, ByRef outMitigation As String, _
                                   ByRef outPatch As String, ByRef outVerify As String, _
                                   ByRef outEffort As String) As Boolean
    Dim http As Object
    Dim payload As String
    Dim responseJson As String
    Dim apiUrl As String
    
    On Error GoTo ApiError
    
    apiUrl = "${apiUrl}"
    
    ' Build JSON payload safely
    payload = "{" & _
              """title"": """ & EscapeJson(vTitle) & """," & _
              """severity"": """ & EscapeJson(vSeverity) & """," & _
              """description"": """ & EscapeJson(vDesc) & """," & _
              """impact"": """ & EscapeJson(vImpact) & """," & _
              """techStack"": """ & EscapeJson(vTech) & """" & _
              "}"
    
    ' Create HTTP request object
    Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
    http.Open "POST", apiUrl, False
    http.setRequestHeader "Content-Type", "application/json"
    http.setRequestHeader "Accept", "application/json"
    http.setTimeouts 5000, 5000, 15000, 15000 ' 15s timeout
    http.Send payload
    
    If http.Status = 200 Then
        responseJson = http.responseText
        
        ' Parse JSON fields using lightweight regex/string extractor
        outMitigation = ExtractJsonValue(responseJson, "optimized_mitigation")
        outPatch = ExtractJsonValue(responseJson, "patched_code")
        outVerify = ExtractJsonValue(responseJson, "verification_test")
        outEffort = ExtractJsonValue(responseJson, "remediation_effort")
        
        ' Decode escape sequences
        outMitigation = UnescapeJson(outMitigation)
        outPatch = UnescapeJson(outPatch)
        outVerify = UnescapeJson(outVerify)
        outEffort = UnescapeJson(outEffort)
        
        CallMitigationApi = True
        Exit Function
    End If

ApiError:
    CallMitigationApi = False
End Function

Private Function EscapeJson(ByVal txt As String) As String
    txt = Replace(txt, "\\", "\\\\")
    txt = Replace(txt, """", "\\""")
    txt = Replace(txt, vbCrLf, "\\n")
    txt = Replace(txt, vbCr, "\\n")
    txt = Replace(txt, vbLf, "\\n")
    txt = Replace(txt, vbTab, "\\t")
    EscapeJson = txt
End Function

Private Function UnescapeJson(ByVal txt As String) As String
    txt = Replace(txt, "\\n", vbCrLf)
    txt = Replace(txt, "\\t", vbTab)
    txt = Replace(txt, "\\""", """")
    txt = Replace(txt, "\\\\", "\\")
    UnescapeJson = txt
End Function

Private Function ExtractJsonValue(ByVal json As String, ByVal key As String) As String
    Dim pattern As String
    Dim reg As Object
    Dim matches As Object
    
    Set reg = CreateObject("VBScript.RegExp")
    reg.Global = False
    reg.IgnoreCase = True
    reg.Pattern = """" & key & """\s*:\s*""((?:\\.|[^""\\])*)"""
    
    If reg.Test(json) Then
        Set matches = reg.Execute(json)
        ExtractJsonValue = matches(0).SubMatches(0)
    Else
        ExtractJsonValue = ""
    End If
End Function`
    : ''
}

' ------------------------------------------------------------------------------
' STANDALONE OFFLINE SECURITY ENGINE:
' Instant remediation rules covering OWASP Top 10, CWE patterns, and secure coding
' ------------------------------------------------------------------------------
Private Sub StandaloneRuleEngine(ByVal vTitle As String, ByVal vDesc As String, _
                                 ByVal vImpact As String, ByVal vTech As String, _
                                 ByRef outMitigation As String, ByRef outPatch As String, _
                                 ByRef outVerify As String, ByRef outEffort As String)
    Dim fullText As String
    fullText = LCase(vTitle & " " & vDesc & " " & vImpact)
    
    ' 1. SQL Injection / CWE-89
    If InStr(fullText, "sql") > 0 Or InStr(fullText, "injection") > 0 Or InStr(fullText, "query") > 0 Then
        outMitigation = "Replace string concatenation with parameterized prepared statements. Disallow raw queries and separate query structure from user-supplied parameters."
        outPatch = "// [PATCH - Parameterized Query]" & vbCrLf & _
                   "const text = 'SELECT id, email, role FROM users WHERE email = $1';" & vbCrLf & _
                   "const values = [req.body.email];" & vbCrLf & _
                   "const result = await db.query(text, values);"
        outVerify = "curl -X POST /api/login -d ""email=' OR '1'='1"" - Expect 400 or auth failure, not 200 bypass"
        outEffort = "Low (< 1 hr)"
        Exit Sub
    End If
    
    ' 2. Cross-Site Scripting (XSS) / CWE-79
    If InStr(fullText, "xss") > 0 Or InStr(fullText, "cross-site script") > 0 Or InStr(fullText, "html") > 0 Then
        outMitigation = "Sanitize untrusted user input before rendering into HTML/DOM. Use DOMPurify and ensure context-aware output encoding. Enforce Content-Security-Policy (CSP)."
        outPatch = "// [PATCH - DOMPurify Sanitization]" & vbCrLf & _
                   "import DOMPurify from 'dompurify';" & vbCrLf & _
                   "const safeHtml = DOMPurify.sanitize(userContent, { ALLOWED_TAGS: ['b', 'i', 'p'] });" & vbCrLf & _
                   "element.innerHTML = safeHtml;"
        outVerify = "Inject <img src=x onerror=alert(1)> and confirm script tag is stripped with no alert dialog"
        outEffort = "Low (< 1 hr)"
        Exit Sub
    End If
    
    ' 3. Server-Side Request Forgery (SSRF) / CWE-918
    If InStr(fullText, "ssrf") > 0 Or InStr(fullText, "request forgery") > 0 Or InStr(fullText, "webhook") > 0 Then
        outMitigation = "Validate user-provided URLs against a strict whitelist of hostnames. Disallow private IP addresses (RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, and cloud metadata 169.254.169.254)."
        outPatch = "// [PATCH - SSRF URL Validation & Private IP Block]" & vbCrLf & _
                   "const parsed = new URL(targetUrl);" & vbCrLf & _
                   "const ALLOWED_HOSTS = new Set(['api.partner.com', 'cdn.safe.org']);" & vbCrLf & _
                   "if (!ALLOWED_HOSTS.has(parsed.hostname) || parsed.protocol !== 'https:') {" & vbCrLf & _
                   "    throw new SecurityException('Disallowed outbound destination');" & vbCrLf & _
                   "}"
        outVerify = "curl /fetch?url=http://169.254.169.254/latest/meta-data/ - Expect 403 Forbidden"
        outEffort = "Medium (1-3 hrs)"
        Exit Sub
    End If
    
    ' 4. Broken Object Level Authorization (BOLA/IDOR) / CWE-639
    If InStr(fullText, "idor") > 0 Or InStr(fullText, "bola") > 0 Or InStr(fullText, "authorization") > 0 Or InStr(fullText, "privilege") > 0 Then
        outMitigation = "Enforce tenant and user-ownership authorization check on every resource access. Never trust client-supplied ID parameters alone without verifying session ownership."
        outPatch = "// [PATCH - Ownership Authorization Check]" & vbCrLf & _
                   "const document = await Document.findById(req.params.id);" & vbCrLf & _
                   "if (!document || document.ownerId.toString() !== req.user.id) {" & vbCrLf & _
                   "    return res.status(403).json({ error: 'Access denied to this resource' });" & vbCrLf & _
                   "}"
        outVerify = "Authenticate as User A, request /api/documents/{User_B_DocID} - Expect 403 Forbidden"
        outEffort = "Medium (1-2 hrs)"
        Exit Sub
    End If
    
    ' 5. Path Traversal / Arbitrary File Read / CWE-22
    If InStr(fullText, "traversal") > 0 Or InStr(fullText, "path") > 0 Or InStr(fullText, "file read") > 0 Then
        outMitigation = "Normalize and canonicalize file paths using path.resolve. Verify the canonical path strictly starts within the designated base upload directory."
        outPatch = "// [PATCH - Path Traversal Prevention]" & vbCrLf & _
                   "const safeBase = path.resolve('/var/www/uploads');" & vbCrLf & _
                   "const targetPath = path.resolve(safeBase, path.basename(req.query.file));" & vbCrLf & _
                   "if (!targetPath.startsWith(safeBase)) {" & vbCrLf & _
                   "    throw new Error('Access Denied: Path Traversal Attempt');" & vbCrLf & _
                   "}"
        outVerify = "curl /download?file=../../../../etc/passwd - Expect 400/403 with path validation error"
        outEffort = "Low (< 1 hr)"
        Exit Sub
    End If
    
    ' 6. Insecure Deserialization / CWE-502
    If InStr(fullText, "deserial") > 0 Or InStr(fullText, "pickle") > 0 Or InStr(fullText, "unserialize") > 0 Then
        outMitigation = "Avoid native language deserializers (pickle, Java ObjectInputStream, PHP unserialize) on untrusted inputs. Use standard JSON with strict schema validation."
        outPatch = "// [PATCH - Safe JSON Deserialization with Schema]" & vbCrLf & _
                   "import { z } from 'zod';" & vbCrLf & _
                   "const PayloadSchema = z.object({ id: z.string(), role: z.enum(['user']) });" & vbCrLf & _
                   "const parsedData = PayloadSchema.parse(JSON.parse(untrustedPayload));"
        outVerify = "Send malformed or gadget serialized payload - Expect parse rejection with no code execution"
        outEffort = "Medium (2-4 hrs)"
        Exit Sub
    End If
    
    ' Default Robust Security Remediation
    outMitigation = "Implement strict input validation against a strict allowlist schema. Apply principle of least privilege, enable defensive security headers, and log anomalous requests."
    outPatch = "// [PATCH - Input Validation & Defensive Handling]" & vbCrLf & _
               "if (!isValidInput(req.body.param)) {" & vbCrLf & _
               "    logger.warn('Rejected invalid input from ip=' + req.ip);" & vbCrLf & _
               "    return res.status(400).json({ error: 'Invalid input format' });" & vbCrLf & _
               "}"
    outVerify = "Run security regression test suite with invalid boundary inputs and fuzz payloads"
    outEffort = "Low-Medium (1-2 hrs)"
End Sub
`;
}

/**
 * Generates Microsoft Office Scripts (TypeScript) for modern Excel Online / Office 365
 */
export function generateOfficeScriptCode(config: MacroConfig): string {
  return `/**
 * Office Script: VulnRemediate Excel Automated Security Mitigation
 * Compatible with Excel for the Web and Microsoft 365 desktop.
 * To use:
 * 1. Open Excel -> Automate tab -> New Script.
 * 2. Paste this code and click Save & Run.
 */
async function main(workbook: ExcelScript.Workbook) {
  const sheet = workbook.getActiveWorksheet();
  
  // Set up headers
  const headerRow = ${config.startRow - 1};
  sheet.getRange("${config.mitigationCol}" + headerRow).setValue("Optimized Mitigation (Developer Fix)");
  sheet.getRange("${config.codePatchCol}" + headerRow).setValue("Immediate Code Patch / Snippet");
  sheet.getRange("${config.verificationCol}" + headerRow).setValue("Verification Step / Test Assertion");
  sheet.getRange("${config.effortCol}" + headerRow).setValue("Remediation Effort");
  
  // Find range of vulnerabilities
  const usedRange = sheet.getUsedRange();
  const rowCount = usedRange ? usedRange.getRowCount() : 10;
  
  for (let r = ${config.startRow}; r <= rowCount; r++) {
    const title = sheet.getRange("${config.titleCol}" + r).getText();
    const severity = sheet.getRange("${config.severityCol}" + r).getText();
    const desc = sheet.getRange("${config.descCol}" + r).getText();
    const impact = sheet.getRange("${config.impactCol}" + r).getText();
    
    if (desc.trim() || impact.trim()) {
      try {
        const response = await fetch("${config.apiUrl}", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title,
            severity: severity,
            description: desc,
            impact: impact,
            techStack: "${config.techStack}"
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          const mit = data.mitigation || {};
          sheet.getRange("${config.mitigationCol}" + r).setValue(mit.optimized_mitigation || mit.mitigation_title || "Remediate root cause.");
          sheet.getRange("${config.codePatchCol}" + r).setValue(mit.patched_code || "// See patch instructions");
          sheet.getRange("${config.verificationCol}" + r).setValue(mit.verification_test || "Run security unit test.");
          sheet.getRange("${config.effortCol}" + r).setValue(mit.remediation_effort || "Medium");
        }
      } catch (err) {
        console.warn("Row " + r + " remediation error:", err);
      }
    }
  }
}
`;
}
